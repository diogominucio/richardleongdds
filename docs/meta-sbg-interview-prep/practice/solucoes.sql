-- =====================================================================
-- SOLUÇÕES — Notification Engagement
-- NÃO abra antes de tentar. O valor está em errar aqui, não lá.
-- Cada bloco tem: a query + o "so what?" que você diria em voz alta.
-- =====================================================================

-- @@ E1 — A queda é real? Quanto e desde quando?
-- Narração: "Antes de explicar a queda eu quero dimensioná-la e ver se
-- é gradual ou uma quebra. Semana cheia só, para não confundir com
-- período parcial."
WITH semanal AS (
    SELECT date_trunc('week', ds)                            AS semana,
           COUNT(DISTINCT ds)                                AS dias,
           COUNT(*)                                          AS sends
    FROM notif_sends
    GROUP BY 1
)
SELECT semana, dias, sends,
       ROUND(100.0 * (sends - LAG(sends) OVER (ORDER BY semana))
             / LAG(sends) OVER (ORDER BY semana), 1)         AS wow_pct
FROM semanal
WHERE dias = 7          -- descarta a semana parcial do fim da janela
ORDER BY semana;
-- So what: cai ~3-5% por semana desde junho (declínio estrutural) e
-- acelera na semana de 13/jul. São DOIS fenômenos, não um.

-- @@ E2 — Onde está a quebra? Segmentar até isolar.
-- Narração: "Corto por canal e país. Procuro o segmento que muda de
-- NÍVEL num dia específico, não o que decai devagar."
WITH por_segmento AS (
    SELECT s.channel,
           u.country,
           COUNT(*) FILTER (WHERE s.ds <  DATE '2026-07-15') / 44.0 AS dia_pre,
           COUNT(*) FILTER (WHERE s.ds >= DATE '2026-07-15') / 17.0 AS dia_pos
    FROM notif_sends s
    JOIN users u USING (user_id)
    GROUP BY 1, 2
)
SELECT channel, country,
       ROUND(dia_pre, 1)                                        AS sends_dia_pre,
       ROUND(dia_pos, 1)                                        AS sends_dia_pos,
       ROUND(100.0 * (dia_pos - dia_pre) / NULLIF(dia_pre, 0), 1) AS delta_pct
FROM por_segmento
ORDER BY delta_pct;
-- So what: push em BR e IN cai ~70%, enquanto todo o resto cai 15-30%
-- (esse resto é o efeito opt-out). Um degrau isolado em dois mercados e
-- um canal cheira a bug de entrega ou de logging, não a comportamento
-- de usuário. Primeira pergunta ao time antes de qualquer análise mais
-- profunda: houve release de app, mudança de provedor de push ou
-- alteração de consentimento regulatório nesses mercados em 14-15/jul?

-- @@ E2b — Confirmar a data exata da quebra
SELECT ds, COUNT(*) AS push_br_in
FROM notif_sends s JOIN users u USING (user_id)
WHERE s.channel = 'push' AND u.country IN ('BR','IN')
  AND ds BETWEEN DATE '2026-07-08' AND DATE '2026-07-22'
GROUP BY 1 ORDER BY 1;

-- @@ E3 — Decompor: menos usuários elegíveis OU menos envios por usuário?
-- sends = usuários_com_push_ligado × sends_por_usuário
-- Narração: "Toda queda de volume é uma dessas duas coisas. Separar
-- muda completamente a recomendação."
WITH elegiveis AS (
    SELECT ds, COUNT(*) FILTER (WHERE is_enabled) AS usuarios_on
    FROM notif_settings WHERE channel = 'push' GROUP BY 1
),
envios AS (
    SELECT ds, COUNT(*) AS push_sends FROM notif_sends
    WHERE channel = 'push' GROUP BY 1
)
SELECT date_trunc('week', ds) AS semana,
       ROUND(AVG(usuarios_on))                                   AS usuarios_on,
       ROUND(AVG(push_sends))                                    AS sends_dia,
       ROUND(AVG(push_sends) / AVG(usuarios_on), 3)              AS sends_por_usuario
FROM elegiveis JOIN envios USING (ds)
GROUP BY 1 ORDER BY 1;
-- So what: usuarios_on cai de forma contínua (opt-out) E sends_por_usuario
-- quebra em julho (bug). Duas causas, dois donos, duas ações.

-- @@ E4 — Funil de engajamento por canal
SELECT s.channel,
       COUNT(DISTINCT s.send_id)                                          AS sends,
       COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='delivered')  AS delivered,
       COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='viewed')     AS viewed,
       COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='clicked')    AS clicked,
       ROUND(100.0 * COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='viewed')
             / NULLIF(COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='delivered'),0), 1) AS view_rate,
       ROUND(100.0 * COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='clicked')
             / NULLIF(COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type='viewed'),0), 1)    AS ctr_do_view
FROM notif_sends s
LEFT JOIN notif_events e USING (send_id)
GROUP BY 1 ORDER BY 1;
-- Use COUNT(DISTINCT send_id): a tabela tem duplicatas (ver E6).

-- @@ E5 — A hipótese: "usuários sobrecarregados desligam notificações"
-- Hazard de opt-out por volume dos últimos 7 dias.
WITH volume AS (
    SELECT g.user_id, g.ds,
           SUM(COALESCE(d.n, 0)) OVER (PARTITION BY g.user_id ORDER BY g.ds
                                       ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING) AS sends_7d_ant
    FROM (SELECT user_id, ds FROM notif_settings WHERE channel = 'push') g
    LEFT JOIN (SELECT user_id, ds, COUNT(*) AS n FROM notif_sends GROUP BY 1,2) d
           USING (user_id, ds)
),
transicao AS (
    SELECT user_id, ds,
           is_enabled,
           LAG(is_enabled) OVER (PARTITION BY user_id ORDER BY ds) AS estava_on
    FROM notif_settings WHERE channel = 'push'
)
SELECT CASE WHEN v.sends_7d_ant = 0 THEN '0'
            WHEN v.sends_7d_ant <= 3 THEN '1-3'
            WHEN v.sends_7d_ant <= 6 THEN '4-6'
            WHEN v.sends_7d_ant <= 9 THEN '7-9'
            ELSE '10+' END                                        AS notifs_semana,
       COUNT(*)                                                   AS user_dias_em_risco,
       SUM(CASE WHEN t.estava_on AND NOT t.is_enabled THEN 1 ELSE 0 END) AS optouts,
       ROUND(100.0 * SUM(CASE WHEN t.estava_on AND NOT t.is_enabled THEN 1 ELSE 0 END)
             / COUNT(*), 3)                                       AS hazard_diario_pct
FROM transicao t
JOIN volume v USING (user_id, ds)
WHERE t.estava_on                       -- só quem ainda podia sair
GROUP BY 1 ORDER BY 1;
-- So what: o hazard sobe monotonicamente com o volume — de ~0,14%/dia
-- em quem recebe pouco para ~0,9%/dia em quem recebe 10+ por semana.
-- É correlacional (quem recebe mais é diferente de quem recebe menos),
-- então a recomendação é um holdout de frequência, não um rollout.

-- @@ E6 — Qualidade de dados (fale ANTES de tirar conclusões)
-- 6.1 duplicatas de send_id
SELECT COUNT(*) AS send_ids_duplicados
FROM (SELECT send_id FROM notif_sends GROUP BY 1 HAVING COUNT(*) > 1);

-- 6.2 órfãos: envio para user_id inexistente
SELECT COUNT(*) AS sends_orfaos
FROM notif_sends s LEFT JOIN users u USING (user_id) WHERE u.user_id IS NULL;

-- 6.3 dias com canal faltando (partição vazia = falso "drop")
SELECT ds, COUNT(*) FILTER (WHERE channel='email') AS email_sends
FROM notif_sends WHERE ds BETWEEN DATE '2026-07-01' AND DATE '2026-07-08'
GROUP BY 1 ORDER BY 1;

-- 6.4 eventos antes do envio
SELECT COUNT(*) AS eventos_com_ts_invalido
FROM notif_events e JOIN notif_sends s USING (send_id)
WHERE e.event_ts < s.sent_at;

-- 6.5 janela incompleta no fim
SELECT MAX(ds) AS ultimo_ds, COUNT(DISTINCT ds) AS dias FROM notif_sends;

-- @@ E7 — Quanto custa um opt-out? (traduz o problema para valor)
WITH clicks_por_user_dia AS (
    SELECT s.user_id, s.ds,
           COUNT(*) FILTER (WHERE e.event_type = 'clicked') AS clicks
    FROM notif_sends s LEFT JOIN notif_events e USING (send_id)
    WHERE s.channel = 'push'
    GROUP BY 1, 2
),
baseline AS (
    SELECT AVG(clicks) AS clicks_dia_por_usuario_ativo FROM clicks_por_user_dia
)
SELECT ROUND(clicks_dia_por_usuario_ativo, 4)               AS clicks_dia,
       ROUND(clicks_dia_por_usuario_ativo * 365, 1)         AS clicks_perdidos_por_optout_ano
FROM baseline;
-- So what: um opt-out não custa um clique, custa o fluxo inteiro de
-- cliques futuros daquele usuário. É por isso que "mandar mais" tem
-- retorno negativo depois de um certo ponto — e é assim que você
-- defende um frequency cap para o PM.

-- @@ E8 — A recomendação, com número: qual é o custo do envio marginal?
-- Narração: "Cada envio extra tem um retorno (cliques) e um custo (risco
-- de perder o usuário para sempre). Vou colocar os dois na MESMA unidade:
-- cliques esperados ao longo da vida do usuário."
--   vida esperada (dias) ≈ 1 / hazard_diário
--   cliques na vida      ≈ cliques_por_dia × vida_esperada
WITH vol AS (
    SELECT user_id, ds,
           SUM(sends) OVER (PARTITION BY user_id ORDER BY ds
                            ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING) AS sends_7d_ant
    FROM user_daily_volume
),
transicao AS (
    SELECT user_id, ds, is_enabled,
           LAG(is_enabled) OVER (PARTITION BY user_id ORDER BY ds) AS estava_on
    FROM notif_settings WHERE channel = 'push'
),
bucketizado AS (
    SELECT CASE WHEN v.sends_7d_ant = 0 THEN '0'
                WHEN v.sends_7d_ant <= 3 THEN '1-3'
                WHEN v.sends_7d_ant <= 6 THEN '4-6'
                WHEN v.sends_7d_ant <= 9 THEN '7-9'
                ELSE '10+' END          AS bucket,
           v.user_id, v.ds, v.sends_7d_ant, t.estava_on, t.is_enabled
    FROM vol v JOIN transicao t USING (user_id, ds)
    WHERE t.estava_on AND v.sends_7d_ant > 0
),
risco AS (
    SELECT bucket,
           AVG(sends_7d_ant) / 7.0                                        AS sends_dia,
           AVG(CASE WHEN NOT is_enabled THEN 1.0 ELSE 0 END)              AS hazard_dia
    FROM bucketizado GROUP BY 1
),
engajamento AS (
    SELECT b.bucket,
           COUNT(DISTINCT e.send_id) FILTER (WHERE e.event_type = 'clicked')
               / NULLIF(COUNT(DISTINCT s.send_id), 0)                     AS click_rate
    FROM bucketizado b
    JOIN notif_sends s ON s.user_id = b.user_id AND s.ds = b.ds
    LEFT JOIN notif_events e USING (send_id)
    GROUP BY 1
)
SELECT r.bucket,
       ROUND(r.sends_dia, 2)                                     AS sends_por_dia,
       ROUND(100 * g.click_rate, 2)                              AS click_rate_pct,
       ROUND(100 * r.hazard_dia, 3)                              AS optout_hazard_dia_pct,
       ROUND(1 / NULLIF(r.hazard_dia, 0))                        AS vida_esperada_dias,
       ROUND(r.sends_dia * g.click_rate / NULLIF(r.hazard_dia, 0), 1)
                                                                 AS cliques_na_vida
FROM risco r JOIN engajamento g USING (bucket)
ORDER BY r.sends_dia;
-- So what (o insight que fecha a entrevista):
--   o click rate é praticamente PLANO (~5,5-5,9%) em todos os níveis de
--   frequência — o envio marginal não engaja pior. Mas o hazard de
--   opt-out sobe de ~0,1%/dia para ~2,3%/dia. Resultado: quem recebe
--   1-3/semana entrega ~17 cliques ao longo da vida, 4-6 entrega ~9,
--   7-9 entrega ~7 e 10+ entrega ~5. Mandar mais gera mais cliques HOJE
--   e menos cliques no TOTAL.
-- Ressalva que você DEVE dizer: isso é observacional. Quem recebe muito
-- é diferente de quem recebe pouco (seleção). Por isso a recomendação
-- não é "corte a frequência já", e sim: holdout de frequency cap em
-- 7/semana, métrica de decisão = cliques acumulados em 8 semanas,
-- guardrail = opt-out rate e receita de billing_alert (que é
-- transacional e não pode ser suprimido).
