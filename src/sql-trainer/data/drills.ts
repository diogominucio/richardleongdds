export interface Drill {
  id: string;
  tier: 1 | 2 | 3 | 4;
  title: string;
  prompt: string;
  hint: string;
  explain: string;
  solution: string;
  orderMatters?: boolean;
  starter?: string;
}

export const TIERS: Record<number, { name: string; blurb: string }> = {
  1: { name: "Fundamentos", blurb: "SELECT, WHERE, GROUP BY, ORDER BY, HAVING" },
  2: { name: "Joins e taxas", blurb: "JOIN sem fan-out, anti-join, agregação condicional" },
  3: { name: "Window e CTE", blurb: "LAG, média móvel, ROW_NUMBER, NTILE, running total" },
  4: { name: "Diagnóstico", blurb: "Exatamente o formato do case da Meta" },
};

export const DRILLS: Drill[] = [
  // ---------------------------------------------------------------- tier 1
  {
    id: "d101",
    tier: 1,
    title: "Volume total",
    prompt:
      "Quantas linhas existem em notifications_sent? Retorne uma única coluna com a contagem.",
    hint: "COUNT(*) conta linhas, inclusive as duplicadas.",
    explain:
      "Esse é o número BRUTO. Guarde-o: no drill d201 você vai descobrir que uma parte dessas linhas é duplicata de pipeline.",
    solution: "SELECT COUNT(*) AS total_rows FROM notifications_sent;",
  },
  {
    id: "d102",
    tier: 1,
    title: "Volume por canal",
    prompt:
      "Envios por canal (channel), do maior para o menor. Colunas: channel, sends.",
    hint: "GROUP BY channel + ORDER BY COUNT(*) DESC.",
    explain:
      "Push domina o volume — por isso qualquer coisa que quebre push aparece no total agregado. Sempre saiba qual dimensao carrega o volume ANTES de investigar uma queda.",
    solution:
      "SELECT channel, COUNT(*) AS sends FROM notifications_sent GROUP BY channel ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d103",
    tier: 1,
    title: "Alcance em junho",
    prompt:
      "Quantos usuários ÚNICOS receberam pelo menos uma notificação em junho de 2025 (2025-06-01 a 2025-06-30)?",
    hint: "COUNT(DISTINCT user_id) é um filtro de faixa em sent_at.",
    explain:
      "Volume é alcance são métricas diferentes. Uma queda de volume com alcance estável = frequência caiu. Alcance caindo = usuários sumiram do funil.",
    solution:
      "SELECT COUNT(DISTINCT user_id) AS reached_users FROM notifications_sent WHERE sent_at >= '2025-06-01' AND sent_at < '2025-07-01';",
  },
  {
    id: "d104",
    tier: 1,
    title: "Países, com o dado sujo",
    prompt:
      "Top 5 países por número de usuários. Normalize o casing (a base tem 'us' e 'US') e ignore usuários sem país. Colunas: country, users.",
    hint: "UPPER(country) no SELECT e no GROUP BY, e WHERE country IS NOT NULL.",
    explain:
      "Sem UPPER() você reporta 'us' e 'US' como dois mercados diferentes e o número do maior mercado fica errado. Esse é o tipo de erro que o entrevistador está esperando ver se você pega.",
    solution:
      "SELECT UPPER(country) AS country, COUNT(*) AS users FROM users WHERE country IS NOT NULL GROUP BY UPPER(country) ORDER BY users DESC, country LIMIT 5;",
    orderMatters: true,
  },
  {
    id: "d105",
    tier: 1,
    title: "Status de entrega em %",
    prompt:
      "Para cada delivery_status: contagem e percentual do total, arredondado em 2 casas. Colunas: delivery_status, sends, pct.",
    hint: "100.0 * COUNT(*) / (SELECT COUNT(*) FROM notifications_sent).",
    explain:
      "Use 100.0 (com ponto). Com 100 inteiro vários engines truncam a divisão é você apresenta 0%.",
    solution:
      "SELECT delivery_status, COUNT(*) AS sends, ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM notifications_sent), 2) AS pct FROM notifications_sent GROUP BY delivery_status ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d106",
    tier: 1,
    title: "Sessões com dado inválido",
    prompt:
      "Duração média de sessão por plataforma, considerando SOMENTE sessões válidas (duration_sec > 0). Colunas: platform, sessions, avg_duration (2 casas).",
    hint: "O filtro tem que estar no WHERE, antes do GROUP BY.",
    explain:
      "A base tem ~1% de sessões com duração negativa (clock skew). Sem o filtro a média vem puxada para baixo. Narre isso: 'excluir 1% de linhas inválidas, e reportar que existem'.",
    solution:
      "SELECT platform, COUNT(*) AS sessions, ROUND(AVG(duration_sec), 2) AS avg_duration FROM sessions WHERE duration_sec > 0 GROUP BY platform ORDER BY sessions DESC;",
    orderMatters: true,
  },
  {
    id: "d107",
    tier: 1,
    title: "HAVING na prática",
    prompt:
      "Tipos de notificação (notif_type) com mais de 3000 envios. Colunas: notif_type, sends, ordenado por sends desc.",
    hint: "HAVING COUNT(*) > 3000 — WHERE não funciona aqui.",
    explain:
      "WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois. Errar isso é o erro de sintaxe número 1 sob pressão.",
    solution:
      "SELECT notif_type, COUNT(*) AS sends FROM notifications_sent GROUP BY notif_type HAVING COUNT(*) > 3000 ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d108",
    tier: 1,
    title: "Range de datas e o impossível",
    prompt:
      "Em uma única linha: a menor data de envio, a maior data de envio, e quantos envios tem sent_at depois de 2025-08-01. Colunas: first_sent, last_sent, future_rows.",
    hint: "MIN(), MAX() e SUM(CASE WHEN ... THEN 1 ELSE 0 END).",
    explain:
      "A base deveria terminar em 2025-07-31. O MAX vai muito além disso: existem timestamps no futuro. Achar isso em 30 segundos é um sinal forte de senioridade.",
    solution:
      "SELECT MIN(sent_at) AS first_sent, MAX(sent_at) AS last_sent, SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END) AS future_rows FROM notifications_sent;",
  },

  // ---------------------------------------------------------------- tier 2
  {
    id: "d201",
    tier: 2,
    title: "Caçar duplicatas",
    prompt:
      "Em uma linha: total de linhas, quantidade de notification_id distintos, é a diferença entre os dois. Colunas: total_rows, distinct_ids, dupe_rows.",
    hint: "COUNT(*) vs COUNT(DISTINCT notification_id).",
    explain:
      "~1,5% das linhas são duplicatas idênticas do pipeline. Toda taxa calculada sobre a tabela crua fica inflada no denominador. Este é o defeito #1 do dataset.",
    solution:
      "SELECT COUNT(*) AS total_rows, COUNT(DISTINCT notification_id) AS distinct_ids, COUNT(*) - COUNT(DISTINCT notification_id) AS dupe_rows FROM notifications_sent;",
  },
  {
    id: "d202",
    tier: 2,
    title: "Integridade referencial",
    prompt:
      "Quantos eventos em notification_events apontam para um notification_id que NÃO existe em notifications_sent? Coluna: orphan_events.",
    hint: "LEFT JOIN + WHERE do lado direito IS NULL.",
    explain:
      "Anti-join. Se você colocar a condição no WHERE em vez do ON, o LEFT JOIN vira INNER é o resultado da 0. Esse é o defeito #5.",
    solution:
      "SELECT COUNT(*) AS orphan_events FROM notification_events e LEFT JOIN notifications_sent n ON n.notification_id = e.notification_id WHERE n.notification_id IS NULL;",
  },
  {
    id: "d203",
    tier: 2,
    title: "Taxa de abertura por canal",
    prompt:
      "Por canal: entregues e taxa de abertura SOBRE ENTREGUES (2 casas). Considere apenas notificações com delivery_status = 'delivered'. Colunas: channel, delivered, open_rate.",
    hint: "Colapse os eventos por notification_id com MAX(CASE WHEN event_type='opened' THEN 1 ELSE 0 END) numa CTE antes de juntar.",
    explain:
      "Denominador certo importa: abertura sobre ENVIADAS mistura problema de entrega com problema de conteúdo. Sobre ENTREGUES você isola o comportamento do usuário.",
    solution:
      "WITH ev AS (SELECT notification_id, MAX(CASE WHEN event_type = 'opened' THEN 1 ELSE 0 END) AS opened FROM notification_events GROUP BY notification_id) SELECT n.channel, COUNT(*) AS delivered, ROUND(100.0 * SUM(COALESCE(e.opened, 0)) / COUNT(*), 2) AS open_rate FROM notifications_sent n LEFT JOIN ev e ON e.notification_id = n.notification_id WHERE n.delivery_status = 'delivered' GROUP BY n.channel ORDER BY delivered DESC;",
    orderMatters: true,
  },
  {
    id: "d204",
    tier: 2,
    title: "Quem nunca abriu nada",
    prompt:
      "Quantos usuários receberam ao menos uma notificação em junho/2025 mas NÃO abriram nenhuma naquele mês? Coluna: never_opened_users.",
    hint: "Monte o conjunto de quem recebeu em junho e use NOT EXISTS para os eventos 'opened' na mesma janela.",
    explain:
      "Esse grupo é o alvo natural de uma ação de growth: ou o canal está errado, ou o conteúdo não é relevante, ou eles nem viram a notificação chegar. Repare que a janela precisa ser a MESMA nos dois lados - comparar 'recebeu em junho' com 'abriu em qualquer momento' inventa engajamento que não existe.",
    solution:
      "SELECT COUNT(*) AS never_opened_users FROM (SELECT DISTINCT user_id FROM notifications_sent WHERE sent_at >= '2025-06-01' AND sent_at < '2025-07-01') r WHERE NOT EXISTS (SELECT 1 FROM notification_events e WHERE e.user_id = r.user_id AND e.event_type = 'opened' AND e.event_ts >= '2025-06-01' AND e.event_ts < '2025-07-01');",
  },
  {
    id: "d205",
    tier: 2,
    title: "Volume por segmento",
    prompt:
      "Envios e usuários alcançados por segmento do usuário (SMB, Mid-Market, Enterprise). Colunas: segment, sends, reached_users. Ordene por sends desc.",
    hint: "JOIN users pelo user_id. O grão continua sendo a notificação.",
    explain:
      "Aqui o JOIN é seguro: users é 1-para-1 por user_id, então não há fan-out. O perigo aparece quando você junta duas tabelas de fato (ver d206).",
    solution:
      "SELECT u.segment, COUNT(*) AS sends, COUNT(DISTINCT n.user_id) AS reached_users FROM notifications_sent n JOIN users u ON u.user_id = n.user_id GROUP BY u.segment ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d206",
    tier: 2,
    title: "Evitar o fan-out",
    prompt:
      "Por segmento: gasto total em ads e total de envios — SEM inflar o gasto. Colunas: segment, spend_usd (2 casas), sends. Ordene por spend_usd desc.",
    hint: "Agregue ad_spend por user_id em uma CTE e notifications_sent por user_id em outra, e só então junte a users.",
    explain:
      "Se você juntar users + ad_spend + notifications_sent direto, cada linha de gasto se repete uma vez por notificação e o spend explode. Agregar no grão certo ANTES do join é o reflexo que separa junior de senior.",
    solution:
      "WITH sp AS (SELECT user_id, SUM(spend_usd) AS spend_usd FROM ad_spend GROUP BY user_id), nf AS (SELECT user_id, COUNT(*) AS sends FROM notifications_sent GROUP BY user_id) SELECT u.segment, ROUND(SUM(COALESCE(sp.spend_usd, 0)), 2) AS spend_usd, SUM(COALESCE(nf.sends, 0)) AS sends FROM users u LEFT JOIN sp ON sp.user_id = u.user_id LEFT JOIN nf ON nf.user_id = u.user_id GROUP BY u.segment ORDER BY spend_usd DESC;",
    orderMatters: true,
  },
  {
    id: "d207",
    tier: 2,
    title: "Opt-out por canal",
    prompt:
      "Quantos usuários estão com is_enabled = 0 em cada canal? Colunas: channel, opted_out. Ordene por opted_out desc.",
    hint: "notification_settings guarda o estado atual; updated_at é quando mudou.",
    explain:
      "Opt-out é a métrica de Saúde do canal. Volume pode subir enquanto o opt-out sobe junto — isso é queimar o canal para entregar meta trimestral.",
    solution:
      "SELECT channel, SUM(CASE WHEN is_enabled = 0 THEN 1 ELSE 0 END) AS opted_out FROM notification_settings GROUP BY channel ORDER BY opted_out DESC;",
    orderMatters: true,
  },
  {
    id: "d208",
    tier: 2,
    title: "Top campanhas com contexto",
    prompt:
      "Top 3 campanhas por volume de envio, mostrando o nome é o objetivo. Colunas: campaign_name, objective, sends.",
    hint: "JOIN campaigns e LIMIT 3.",
    explain:
      "Sempre traga o rótulo humano junto do id. Ninguém numa reunião de leadership sabe o que é 'CMP-105'.",
    solution:
      "SELECT c.campaign_name, c.objective, COUNT(*) AS sends FROM notifications_sent n JOIN campaigns c ON c.campaign_id = n.campaign_id GROUP BY c.campaign_name, c.objective ORDER BY sends DESC LIMIT 3;",
    orderMatters: true,
  },

  // ---------------------------------------------------------------- tier 3
  {
    id: "d301",
    tier: 3,
    title: "Série diária com LAG",
    prompt:
      "Série diária de envios entre 2025-06-05 e 2025-06-15, com o volume do dia anterior e a variação percentual (1 casa). Colunas: d, sends, prev_day, dod_pct. Ordenado por data.",
    hint: "CTE com GROUP BY DATE(sent_at), depois LAG(sends) OVER (ORDER BY d).",
    explain:
      "O degrau aparece no dia 2025-06-10. Um degrau limpo de um dia para o outro quase nunca é comportamento humano — é deploy, pipeline ou mudança de definição.",
    solution:
      "WITH daily AS (SELECT DATE(sent_at) AS d, COUNT(*) AS sends FROM notifications_sent WHERE sent_at >= '2025-06-05' AND sent_at < '2025-06-16' GROUP BY DATE(sent_at)) SELECT d, sends, LAG(sends) OVER (ORDER BY d) AS prev_day, ROUND(100.0 * (sends - LAG(sends) OVER (ORDER BY d)) / LAG(sends) OVER (ORDER BY d), 1) AS dod_pct FROM daily ORDER BY d;",
    orderMatters: true,
  },
  {
    id: "d302",
    tier: 3,
    title: "Média móvel de 7 dias",
    prompt:
      "Série diária de envios em junho/2025 com média móvel de 7 dias (1 casa). Colunas: d, sends, ma7. Ordenado por data.",
    hint: "AVG(sends) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).",
    explain:
      "Notificação tem sazonalidade semanal forte. Sem média móvel você confunde 'domingo' com 'queda'. Levar isso para a entrevista sem ser perguntado marca ponto.",
    solution:
      "WITH daily AS (SELECT DATE(sent_at) AS d, COUNT(*) AS sends FROM notifications_sent WHERE sent_at >= '2025-06-01' AND sent_at < '2025-07-01' GROUP BY DATE(sent_at)) SELECT d, sends, ROUND(AVG(sends) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ma7 FROM daily ORDER BY d;",
    orderMatters: true,
  },
  {
    id: "d303",
    tier: 3,
    title: "Deduplicar de verdade",
    prompt:
      "Usando ROW_NUMBER, conte quantas linhas sobram em notifications_sent depois de manter apenas uma linha por notification_id. Coluna: clean_rows.",
    hint: "PARTITION BY notification_id ORDER BY sent_at, filtre rn = 1.",
    explain:
      "COUNT(DISTINCT id) te da o número; ROW_NUMBER te da as LINHAS limpas para continuar analisando. Na entrevista, materialize a CTE 'clean' no começo e use ela o resto do tempo.",
    solution:
      "WITH ranked AS (SELECT notification_id, ROW_NUMBER() OVER (PARTITION BY notification_id ORDER BY sent_at) AS rn FROM notifications_sent) SELECT COUNT(*) AS clean_rows FROM ranked WHERE rn = 1;",
  },
  {
    id: "d304",
    tier: 3,
    title: "Top 1 por grupo",
    prompt:
      "Para cada canal, qual o notif_type com mais envios? Colunas: channel, notif_type, sends. Uma linha por canal.",
    hint: "CTE agregando por channel+notif_type, depois ROW_NUMBER() OVER (PARTITION BY channel ORDER BY sends DESC) e filtre = 1.",
    explain:
      "Top-N-por-grupo é o padrão de window function mais pedido em entrevista de dados. Decore a forma: agrega -> numera dentro da partição -> filtra.",
    solution:
      "WITH agg AS (SELECT channel, notif_type, COUNT(*) AS sends FROM notifications_sent GROUP BY channel, notif_type), r AS (SELECT channel, notif_type, sends, ROW_NUMBER() OVER (PARTITION BY channel ORDER BY sends DESC) AS rn FROM agg) SELECT channel, notif_type, sends FROM r WHERE rn = 1 ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d305",
    tier: 3,
    title: "Share sem subquery",
    prompt:
      "Envios por canal e o percentual que cada canal representa do total (1 casa), usando window function em vez de subquery. Colunas: channel, sends, pct_of_total.",
    hint: "SUM(COUNT(*)) OVER () — agregada dentro de window, roda depois do GROUP BY.",
    explain:
      "Esse padrão evita ler a tabela duas vezes. Em tabela de bilhões de linhas isso é a diferença entre 20 segundos e 3 minutos.",
    solution:
      "SELECT channel, COUNT(*) AS sends, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_total FROM notifications_sent GROUP BY channel ORDER BY sends DESC;",
    orderMatters: true,
  },
  {
    id: "d306",
    tier: 3,
    title: "Opt-out acumulado",
    prompt:
      "Por semana (STRFTIME('%Y-%W', updated_at)), quantos opt-outs aconteceram e qual o acumulado até aquela semana. Considere apenas is_enabled = 0. Colunas: wk, optouts, cumulative. Ordenado por semana.",
    hint: "SUM(optouts) OVER (ORDER BY wk) sobre uma CTE já agregada por semana.",
    explain:
      "A curva explode nas semanas 16-18 (o burst da CMP-105, que rodou de 2025-04-20 a 2025-05-08) e NUNCA volta ao patamar anterior: sai de ~5/semana para ~15/semana. Esse é o sinal COMPORTAMENTAL real - ele não explica a queda de junho, mas é o problema de negócio mais grave dos dois.",
    solution:
      "WITH w AS (SELECT STRFTIME('%Y-%W', updated_at) AS wk, COUNT(*) AS optouts FROM notification_settings WHERE is_enabled = 0 GROUP BY STRFTIME('%Y-%W', updated_at)) SELECT wk, optouts, SUM(optouts) OVER (ORDER BY wk) AS cumulative FROM w ORDER BY wk;",
    orderMatters: true,
  },
  {
    id: "d307",
    tier: 3,
    title: "Quartis de gasto",
    prompt:
      "Divida os anunciantes em 4 quartis por gasto total e mostre, por quartil: número de usuários e gasto médio (2 casas). Colunas: quartile, users, avg_spend. Ordenado por quartil.",
    hint: "NTILE(4) OVER (ORDER BY spend) sobre uma CTE que soma o gasto por usuário.",
    explain:
      "Quartilizar antes de comparar comportamento evita que 10 Enterprise dominem a média. Em growth você quase sempre quer olhar por decil/quartil de valor.",
    solution:
      "WITH s AS (SELECT user_id, SUM(spend_usd) AS spend FROM ad_spend GROUP BY user_id), q AS (SELECT user_id, spend, NTILE(4) OVER (ORDER BY spend) AS quartile FROM s) SELECT quartile, COUNT(*) AS users, ROUND(AVG(spend), 2) AS avg_spend FROM q GROUP BY quartile ORDER BY quartile;",
    orderMatters: true,
  },

  // ---------------------------------------------------------------- tier 4
  {
    id: "d401",
    tier: 4,
    title: "A queda: alcance ou frequência?",
    prompt:
      "Compare a janela de 30 dias ANTES (2025-05-11 a 2025-06-09) com os 30 dias DEPOIS (2025-06-10 a 2025-07-09). Para cada período: envios, usuários alcançados e envios por usuário (2 casas). Colunas: período, sends, reached_users, sends_per_user.",
    hint: "CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END como dimensao, com o WHERE limitando as duas janelas.",
    explain:
      "Alcance cai pouco, envios por usuário cai muito. Leitura: não perdemos usuários, paramos de MANDAR. Isso empurra a hipótese para o lado de artefato/pipeline, não de comportamento.",
    solution:
      "SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo, COUNT(*) AS sends, COUNT(DISTINCT user_id) AS reached_users, ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT user_id), 2) AS sends_per_user FROM notifications_sent WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10' GROUP BY periodo ORDER BY periodo;",
    orderMatters: true,
  },
  {
    id: "d402",
    tier: 4,
    title: "Isolar o culpado",
    prompt:
      "Nas mesmas duas janelas de 30 dias, quebre por channel e platform: envios antes, envios depois, delta absoluto e variação %. Colunas: channel, platform, before_sends, after_sends, delta, pct_change. Ordene pelo delta (mais negativo primeiro).",
    hint: "SUM(CASE WHEN ... ) para pivotar os dois períodos em colunas. NULLIF no denominador.",
    explain:
      "A primeira linha entrega o caso: push no Android vai a praticamente zero. Uma única combinação canal x plataforma explica a maior parte do delta — assinatura clássica de bug de instrumentação, não de comportamento humano.",
    solution:
      "WITH d AS (SELECT channel, platform, SUM(CASE WHEN DATE(sent_at) < '2025-06-10' THEN 1 ELSE 0 END) AS before_sends, SUM(CASE WHEN DATE(sent_at) >= '2025-06-10' THEN 1 ELSE 0 END) AS after_sends FROM notifications_sent WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10' GROUP BY channel, platform) SELECT channel, platform, before_sends, after_sends, after_sends - before_sends AS delta, ROUND(100.0 * (after_sends - before_sends) / NULLIF(before_sends, 0), 1) AS pct_change FROM d ORDER BY delta;",
    orderMatters: true,
  },
  {
    id: "d403",
    tier: 4,
    title: "Provar o degrau",
    prompt:
      "Série diária de envios de push no Android entre 2025-06-05 e 2025-06-14. Colunas: d, sends. Ordenado por data.",
    hint: "Filtre channel = 'push' AND platform = 'android' e agrupe por DATE(sent_at).",
    explain:
      "Note que os dias posteriores simplesmente NÃO APARECEM — não há linha com zero, há ausência de linha. Ausência de dado não é o mesmo que valor zero, é essa distinção é um ponto de discussão forte na entrevista (o calendário com LEFT JOIN resolve).",
    solution:
      "SELECT DATE(sent_at) AS d, COUNT(*) AS sends FROM notifications_sent WHERE channel = 'push' AND platform = 'android' AND sent_at >= '2025-06-05' AND sent_at < '2025-06-15' GROUP BY DATE(sent_at) ORDER BY d;",
    orderMatters: true,
  },
  {
    id: "d404",
    tier: 4,
    title: "O sinal comportamental real",
    prompt:
      "Opt-outs por semana (STRFTIME('%Y-%W', updated_at)) em toda a base, somente is_enabled = 0. Colunas: wk, optouts. Ordenado por semana.",
    hint: "Agrupe por STRFTIME('%Y-%W', updated_at) e filtre is_enabled = 0.",
    explain:
      "Mesmo com o bug de logging, existe um segundo efeito verdadeiro: a curva de opt-out acelera durante o burst da CMP-105. A resposta completa é 'duas causas, quantificadas separadamente' — não uma só.",
    solution:
      "SELECT STRFTIME('%Y-%W', updated_at) AS wk, COUNT(*) AS optouts FROM notification_settings WHERE is_enabled = 0 GROUP BY STRFTIME('%Y-%W', updated_at) ORDER BY wk;",
    orderMatters: true,
  },
  {
    id: "d405",
    tier: 4,
    title: "Fadiga na taxa de abertura",
    prompt:
      "Taxa de abertura semanal sobre ENTREGUES, de 2025-04-01 a 2025-07-31. Colunas: wk, delivered, open_rate (2 casas). Ordenado por semana.",
    hint: "Junte a CTE de eventos colapsados (MAX CASE) e filtre delivery_status = 'delivered'.",
    explain:
      "Baseline de ~31% nas semanas 13-15, desaba para ~23% durante o burst (semanas 16-17) e estabiliza em ~27% - nunca recupera os 4 pontos perdidos. Tradução de negócio: a campanha de reativação pegou volume emprestado do futuro e degradou o canal de forma permanente. Cuidado com a última semana: ela é parcial, então a taxa dela não é comparável.",
    solution:
      "WITH ev AS (SELECT notification_id, MAX(CASE WHEN event_type = 'opened' THEN 1 ELSE 0 END) AS opened FROM notification_events GROUP BY notification_id) SELECT STRFTIME('%Y-%W', n.sent_at) AS wk, COUNT(*) AS delivered, ROUND(100.0 * SUM(COALESCE(e.opened, 0)) / COUNT(*), 2) AS open_rate FROM notifications_sent n LEFT JOIN ev e ON e.notification_id = n.notification_id WHERE n.delivery_status = 'delivered' AND n.sent_at < '2025-08-01' GROUP BY STRFTIME('%Y-%W', n.sent_at) ORDER BY wk;",
    orderMatters: true,
  },
  {
    id: "d406",
    tier: 4,
    title: "Sanity check de uma tela",
    prompt:
      "Monte um relatório de qualidade com UNION ALL, uma linha por checagem, com as colunas check_name e value: 'linhas' (total de notifications_sent), 'ids duplicados', 'datas no futuro' (sent_at > '2025-08-01'), 'usuários sem país', 'sessões negativas'.",
    hint: "SELECT 'rótulo' AS check_name, <expressão> AS value FROM ... UNION ALL SELECT ...",
    explain:
      "Tenha esse bloco na cabeça. Rodar ele nos primeiros 3 minutos da entrevista te da material de conversa para os 40 seguintes e já sinaliza rigor.",
    solution:
      "SELECT 'linhas' AS check_name, COUNT(*) AS value FROM notifications_sent UNION ALL SELECT 'ids duplicados', COUNT(*) - COUNT(DISTINCT notification_id) FROM notifications_sent UNION ALL SELECT 'datas no futuro', SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END) FROM notifications_sent UNION ALL SELECT 'usuarios sem pais', SUM(CASE WHEN country IS NULL THEN 1 ELSE 0 END) FROM users UNION ALL SELECT 'sessoes negativas', SUM(CASE WHEN duration_sec < 0 THEN 1 ELSE 0 END) FROM sessions;",
    orderMatters: true,
  },
  {
    id: "d407",
    tier: 4,
    title: "Traduzir para dinheiro",
    prompt:
      "Quantos anunciantes (is_advertiser = 1) recebiam push no Android antes de 2025-06-10 (janela 2025-05-11 a 2025-06-09) e quanto eles gastaram nos 30 dias seguintes (2025-06-10 a 2025-07-09)? Colunas: affected_advertisers, spend_next_30d (2 casas).",
    hint: "CTE com os user_id afetados (DISTINCT), JOIN em users para o filtro de anunciante, LEFT JOIN em ad_spend com a janela no ON.",
    explain:
      "Essa é a query que transforma a análise em prioridade. 'N mil anunciantes que movimentam US$ X ficaram sem o digest de performance' faz um PM abrir bug P1 na mesma reunião.",
    solution:
      "WITH affected AS (SELECT DISTINCT n.user_id FROM notifications_sent n JOIN users u ON u.user_id = n.user_id WHERE n.channel = 'push' AND n.platform = 'android' AND u.is_advertiser = 1 AND n.sent_at >= '2025-05-11' AND n.sent_at < '2025-06-10') SELECT COUNT(DISTINCT a.user_id) AS affected_advertisers, ROUND(SUM(COALESCE(s.spend_usd, 0)), 2) AS spend_next_30d FROM affected a LEFT JOIN ad_spend s ON s.user_id = a.user_id AND s.spend_date >= '2025-06-10' AND s.spend_date < '2025-07-10';",
  },
];
