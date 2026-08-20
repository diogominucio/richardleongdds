-- =====================================================================
-- Notification Engagement — dataset de prática (DuckDB)
-- Reproduz o cenário citado no prep guide da Meta:
--   "The team observed a drop in notifications sent."
--   "Users are overwhelmed and turning notifications off."
--
-- Como rodar:
--   pip install duckdb
--   python3 practice/run.py            # cria o banco e abre um REPL
-- ou:
--   duckdb prep.db -c ".read practice/setup_dataset.sql"
--
-- O dataset é DETERMINÍSTICO (usa hash(), não random()), então suas
-- respostas batem com practice/solucoes.sql.
--
-- ATENÇÃO: existem problemas de qualidade de dados PLANTADOS de
-- propósito. Achá-los faz parte do exercício (ver exercicios.md).
-- =====================================================================

-- ---------- dimensões ----------
CREATE OR REPLACE TABLE users AS
SELECT
    u                                                                   AS user_id,
    list_element(['US','BR','IN','MX','DE','ID'], 1 + (u * 7)  % 6)     AS country,
    list_element(['advertiser','non_advertiser','developer'],
                 1 + (u * 3) % 3)                                       AS account_type,
    DATE '2026-01-01' + INTERVAL ((u * 13) % 150) DAY                   AS signup_date,
    list_element(['ios','android','web'], 1 + (u * 11) % 3)             AS primary_surface
FROM generate_series(1, 8000) AS t(u);

-- DQ #1: ~1% dos usuários sem país preenchido
UPDATE users SET country = NULL WHERE user_id % 97 = 0;

CREATE OR REPLACE TABLE calendar AS
SELECT CAST(d AS DATE) AS ds
FROM generate_series(DATE '2026-06-01', DATE '2026-07-31', INTERVAL 1 DAY) AS t(d);

CREATE OR REPLACE TABLE notif_catalog(notif_type VARCHAR, channel VARCHAR, base_rate DOUBLE);
INSERT INTO notif_catalog VALUES
    ('product_tips',        'push',   0.115),
    ('product_tips',        'email',  0.055),
    ('performance_summary', 'push',   0.075),
    ('performance_summary', 'email',  0.090),
    ('new_feature',         'in_app', 0.060),
    ('billing_alert',       'email',  0.020);

-- ---------- envios (antes do efeito de opt-out) ----------
CREATE OR REPLACE TABLE sends_raw AS
WITH grid AS (
    SELECT
        u.user_id, u.country, c.ds, n.notif_type, n.channel,
        n.base_rate
            -- sazonalidade: fim de semana manda menos
            * CASE WHEN dayofweek(c.ds) IN (0, 6) THEN 0.72 ELSE 1.0 END
            -- BUG PLANTADO: a partir de 15/jul, push cai ~65% em BR e IN
            * CASE WHEN c.ds >= DATE '2026-07-15'
                    AND n.channel = 'push'
                    AND u.country IN ('BR','IN') THEN 0.35 ELSE 1.0 END
            -- advertisers recebem mais
            * CASE WHEN u.account_type = 'advertiser' THEN 1.35 ELSE 1.0 END
                                                                        AS p,
        (hash(u.user_id * 1000003 + epoch_ms(c.ds::TIMESTAMP) / 86400000
              + hash(n.notif_type || n.channel)) % 100000) / 100000.0    AS r
    FROM users u
    CROSS JOIN calendar c
    CROSS JOIN notif_catalog n
)
SELECT
    row_number() OVER (ORDER BY ds, user_id, notif_type) AS send_id,
    user_id, ds, notif_type, channel,
    ds::TIMESTAMP + INTERVAL ((hash(user_id || ds::VARCHAR || notif_type) % 15 + 8) * 3600) SECOND
        AS sent_at
FROM grid
WHERE r < p;

-- ---------- opt-outs: hazard cresce com o volume dos últimos 7 dias ----------
CREATE OR REPLACE TABLE user_daily_volume AS
WITH grid AS (
    SELECT u.user_id, c.ds FROM users u CROSS JOIN calendar c
),
daily AS (
    SELECT g.user_id, g.ds, COALESCE(s.n, 0) AS sends
    FROM grid g
    LEFT JOIN (
        SELECT user_id, ds, COUNT(*) AS n FROM sends_raw GROUP BY 1, 2
    ) s USING (user_id, ds)
)
SELECT
    user_id, ds, sends,
    SUM(sends) OVER (PARTITION BY user_id ORDER BY ds
                     ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS sends_7d
FROM daily;

CREATE OR REPLACE TABLE optout AS
WITH hazard AS (
    SELECT
        user_id, ds, sends_7d,
        -- ~0.15% ao dia na base, subindo forte acima de ~4 notifs/semana
        0.0015 + 0.0022 * GREATEST(sends_7d - 4, 0)                      AS h,
        (hash(user_id * 7919 + epoch_ms(ds::TIMESTAMP) / 86400000) % 100000) / 100000.0 AS r
    FROM user_daily_volume
)
SELECT user_id, MIN(ds) AS optout_ds
FROM hazard
WHERE r < h
GROUP BY 1;

-- snapshot diário de preferências (é assim que a tabela existe na vida real)
CREATE OR REPLACE TABLE notif_settings AS
SELECT
    c.ds,
    u.user_id,
    'push'                                                        AS channel,
    CASE WHEN o.optout_ds IS NOT NULL AND c.ds >= o.optout_ds
         THEN FALSE ELSE TRUE END                                 AS is_enabled
FROM users u
CROSS JOIN calendar c
LEFT JOIN optout o USING (user_id);

-- ---------- envios finais: push para de sair depois do opt-out ----------
CREATE OR REPLACE TABLE notif_sends AS
SELECT s.send_id, s.user_id, s.ds, s.notif_type, s.channel, s.sent_at
FROM sends_raw s
LEFT JOIN optout o USING (user_id)
WHERE NOT (s.channel = 'push' AND o.optout_ds IS NOT NULL AND s.ds >= o.optout_ds);

-- DQ #2: duplicatas de send_id (~0,3% das linhas foram gravadas duas vezes)
INSERT INTO notif_sends
SELECT * FROM notif_sends WHERE send_id % 331 = 0;

-- DQ #3: pipeline de email quebrou em 04/jul — partição existe, mas vazia
DELETE FROM notif_sends WHERE ds = DATE '2026-07-04' AND channel = 'email';

-- DQ #4: linhas órfãs — user_id que não existe na dim users
INSERT INTO notif_sends
SELECT send_id + 9000000, 99000 + (send_id % 50), ds, notif_type, channel, sent_at
FROM notif_sends WHERE send_id % 2777 = 0;

-- ---------- eventos de engajamento ----------
CREATE OR REPLACE TABLE notif_events AS
WITH base AS (
    SELECT
        s.send_id, s.user_id, s.ds, s.notif_type, s.channel, s.sent_at,
        (hash(s.send_id * 31 + 17) % 100000) / 100000.0 AS r1,
        (hash(s.send_id * 71 + 13) % 100000) / 100000.0 AS r2,
        (hash(s.send_id * 97 + 11) % 100000) / 100000.0 AS r3,
        (hash(s.send_id * 53 +  7) % 100000) / 100000.0 AS r4
    FROM notif_sends s
),
flags AS (
    SELECT *,
        r1 < CASE WHEN channel = 'push' THEN 0.94 ELSE 0.985 END AS delivered,
        -- view rate por canal/tipo
        r2 < CASE
                WHEN channel = 'in_app' THEN 0.62
                WHEN channel = 'push'   THEN 0.41
                ELSE 0.28
             END
             * CASE WHEN notif_type = 'billing_alert' THEN 1.5 ELSE 1.0 END AS viewed,
        r3 < CASE WHEN notif_type IN ('billing_alert','performance_summary')
                  THEN 0.22 ELSE 0.11 END                                   AS clicked,
        r4 < 0.09                                                           AS dismissed
    FROM base
)
SELECT send_id, user_id, ds, 'delivered' AS event_type,
       sent_at + INTERVAL 4 SECOND AS event_ts
FROM flags WHERE delivered
UNION ALL
SELECT send_id, user_id, ds, 'viewed',
       sent_at + INTERVAL ((hash(send_id) % 7200) + 30) SECOND
FROM flags WHERE delivered AND viewed
UNION ALL
SELECT send_id, user_id, ds, 'clicked',
       sent_at + INTERVAL ((hash(send_id) % 7200) + 95) SECOND
FROM flags WHERE delivered AND viewed AND clicked
UNION ALL
SELECT send_id, user_id, ds, 'dismissed',
       sent_at + INTERVAL ((hash(send_id) % 3600) + 20) SECOND
FROM flags WHERE delivered AND NOT viewed AND dismissed;

-- DQ #5: ~0,1% dos eventos com timestamp ANTES do envio (clock skew)
UPDATE notif_events
SET event_ts = event_ts - INTERVAL 3 HOUR
WHERE send_id % 911 = 0;

-- ---------- resumo ----------
SELECT 'users' AS tabela, COUNT(*) AS linhas FROM users
UNION ALL SELECT 'notif_sends',    COUNT(*) FROM notif_sends
UNION ALL SELECT 'notif_events',   COUNT(*) FROM notif_events
UNION ALL SELECT 'notif_settings', COUNT(*) FROM notif_settings
ORDER BY 1;
