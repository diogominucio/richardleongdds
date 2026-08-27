export type Block =
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "sql"; code: string; caption?: string }
  | { t: "warn"; text: string }
  | { t: "tip"; text: string }
  | { t: "table"; head: string[]; rows: string[][] };

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  blocks: Block[];
}

export const MODULES: Module[] = [
  {
    id: "m00-playbook",
    title: "O playbook dos 45 minutos",
    subtitle: "Como conduzir a entrevista do primeiro ao último minuto",
    minutes: 6,
    blocks: [
      {
        t: "p",
        text: "A entrevista de AI-Native SQL não avalia se você decorou sintaxe. O guia da Meta lista 4 eixos: SQL Fluency, AI Fluency, Analytical Thinking e Communication. Você ganha ou perde nos três últimos. O roteiro abaixo força você a tocar em todos.",
      },
      {
        t: "ol",
        items: [
          "Min 0-3 — Reformule o problema. Repita o pedido com suas palavras e confirme o objetivo de negócio: 'então o objetivo é entender se a queda em notificações enviadas é real ou um artefato de logging, certo?'",
          "Min 3-6 — Clarifique. Qual o período? A queda é em enviadas, entregues ou abertas? E global ou de um canal/país/plataforma? Há lançamento ou mudança de pipeline na janela?",
          "Min 6-10 — Defina a métrica é o plano. Escreva em voz alta: métrica primária, grão da tabela, dimensões de corte, e a ordem em que você vai investigar.",
          "Min 10-15 — Sanity check ANTES da análise. Contagem de linhas por dia, duplicatas, NULLs, range de datas. Isso é o item que mais candidato esquece e que mais impressiona.",
          "Min 15-32 — Execute. Uma query por hipótese, sempre narrando: 'essa query responde X; espero ver Y; se eu ver Z, minha hipótese cai'.",
          "Min 32-40 — Corte por dimensao até isolar a causa. Total -> canal -> plataforma -> país/segmento. Pare quando o corte explicar a maior parte do delta.",
          "Min 40-45 — Feche como PM. 'O que achei, quanto vale, o que eu faria amanhã, e o que eu ainda não sei.'",
        ],
      },
      {
        t: "tip",
        text: "Frase que vale ouro no fim: 'Se eu tivesse mais 30 minutos, eu olharia A, B e C — e o risco da minha conclusão é D.' Isso sinaliza maturidade analítica.",
      },
      {
        t: "warn",
        text: "Nunca entregue um número sem entregar a decisão. 'Envios caíram 21%' é um fato. 'Envios caíram 21%; 83% desse delta é push no Android, que parou de logar em 10/jun - é um bug, não comportamento. Em paralelo achei um problema separado: o opt-out triplicou desde a campanha de reativação de abril e nunca voltou' é uma resposta contratável.",
      },
    ],
  },
  {
    id: "m01-ordem",
    title: "A ordem lógica de execução",
    subtitle: "Por que HAVING existe e por que o alias não funciona no WHERE",
    minutes: 5,
    blocks: [
      {
        t: "p",
        text: "Você escreve na ordem SELECT ... FROM ... WHERE, mas o banco executa em outra ordem. Saber isso resolve 80% dos erros bobos que te fazem perder tempo na entrevista.",
      },
      {
        t: "table",
        head: ["#", "Etapa", "O que acontece"],
        rows: [
          ["1", "FROM / JOIN", "Monta o conjunto de linhas. Aqui o grão pode explodir (fan-out)."],
          ["2", "WHERE", "Filtra LINHAS. Ainda não existe agregação nem alias do SELECT."],
          ["3", "GROUP BY", "Colapsa linhas em grupos."],
          ["4", "HAVING", "Filtra GRUPOS. Aqui sim você pode usar COUNT/SUM."],
          ["5", "SELECT", "Calcula as expressões e cria os aliases."],
          ["6", "DISTINCT", "Remove duplicatas do resultado já projetado."],
          ["7", "ORDER BY", "Ordena. Aqui o alias do SELECT já existe."],
          ["8", "LIMIT", "Corta o resultado final."],
        ],
      },
      {
        t: "sql",
        caption: "WHERE filtra linhas, HAVING filtra grupos",
        code: `SELECT channel,
       COUNT(*) AS sends
FROM notifications_sent
WHERE sent_at >= '2025-06-01'          -- filtra ANTES de agrupar
GROUP BY channel
HAVING COUNT(*) > 1000                 -- filtra DEPOIS de agrupar
ORDER BY sends DESC;                   -- alias funciona aqui`,
      },
      {
        t: "warn",
        text: "WHERE sends > 1000 da erro: o alias 'sends' só nasce na etapa 5. Em ORDER BY funciona porque ele roda na etapa 7.",
      },
    ],
  },
  {
    id: "m02-agregação",
    title: "Agregação e agregação condicional",
    subtitle: "COUNT(*) vs COUNT(col) vs COUNT(DISTINCT) e o truque do CASE dentro do SUM",
    minutes: 6,
    blocks: [
      {
        t: "ul",
        items: [
          "COUNT(*) conta linhas, inclusive as com NULL.",
          "COUNT(coluna) ignora NULL — essa diferença já foi pergunta de eliminação.",
          "COUNT(DISTINCT user_id) conta usuários únicos, não eventos. Volume != alcance.",
          "AVG ignora NULL no denominador; se você quer que NULL conte como 0, use SUM(...)/COUNT(*) ou COALESCE.",
        ],
      },
      {
        t: "p",
        text: "A técnica mais rentável da entrevista inteira é a agregação condicional: transformar linhas em colunas sem precisar de JOIN nenhum.",
      },
      {
        t: "sql",
        caption: "Pivot de métricas em uma passada só",
        code: `SELECT channel,
       COUNT(*)                                                   AS sends,
       COUNT(DISTINCT user_id)                                    AS reached_users,
       SUM(CASE WHEN delivery_status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       ROUND(100.0 * SUM(CASE WHEN delivery_status = 'delivered' THEN 1 ELSE 0 END)
             / COUNT(*), 2)                                       AS delivery_rate_pct
FROM notifications_sent
GROUP BY channel
ORDER BY sends DESC;`,
      },
      {
        t: "tip",
        text: "Sempre multiplique por 100.0 (com ponto) antes de dividir. Em vários engines a divisão de inteiros trunca é você apresenta 0% de taxa de abertura para o entrevistador.",
      },
    ],
  },
  {
    id: "m03-joins",
    title: "JOINs e a armadilha do fan-out",
    subtitle: "O erro que mais reprova gente senior",
    minutes: 7,
    blocks: [
      {
        t: "table",
        head: ["Tipo", "Quando usar"],
        rows: [
          ["INNER", "Só quero linhas com correspondência dos dois lados."],
          ["LEFT", "Quero tudo da esquerda; o que não casar vira NULL. Padrão para 'quem NÃO fez X'."],
          ["FULL OUTER", "Reconciliação entre duas fontes (SQLite não suporta em versões antigas)."],
          ["CROSS", "Gerar combinações — ex.: calendário x segmentos para preencher dias vazios."],
        ],
      },
      {
        t: "p",
        text: "Fan-out: quando você faz JOIN de uma tabela 1-para-N, as linhas da esquerda se multiplicam. Se depois disso você der SUM em uma métrica da esquerda, o número infla. Isso é silencioso — a query roda, o número é simplesmente errado.",
      },
      {
        t: "sql",
        caption: "ERRADO: spend inflado pelo número de notificações",
        code: `SELECT u.segment, SUM(s.spend_usd) AS spend
FROM users u
JOIN ad_spend s          ON s.user_id = u.user_id
JOIN notifications_sent n ON n.user_id = u.user_id   -- multiplica cada linha de spend
GROUP BY u.segment;`,
      },
      {
        t: "sql",
        caption: "CERTO: agregue cada fonte no seu grão ANTES de juntar",
        code: `WITH spend AS (
  SELECT user_id, SUM(spend_usd) AS spend_usd
  FROM ad_spend
  GROUP BY user_id
),
notifs AS (
  SELECT user_id, COUNT(*) AS sends
  FROM notifications_sent
  GROUP BY user_id
)
SELECT u.segment,
       SUM(COALESCE(s.spend_usd, 0)) AS spend_usd,
       SUM(COALESCE(n.sends, 0))     AS sends
FROM users u
LEFT JOIN spend  s ON s.user_id = u.user_id
LEFT JOIN notifs n ON n.user_id = u.user_id
GROUP BY u.segment;`,
      },
      {
        t: "sql",
        caption: "Anti-join: usuários que receberam mas nunca abriram",
        code: `SELECT COUNT(DISTINCT n.user_id) AS never_opened_users
FROM notifications_sent n
LEFT JOIN notification_events e
       ON e.notification_id = n.notification_id
      AND e.event_type = 'opened'
WHERE e.event_id IS NULL;`,
      },
      {
        t: "warn",
        text: "Condição do lado direito de um LEFT JOIN vai no ON, nunca no WHERE. Se for para o WHERE, o LEFT JOIN vira INNER JOIN na prática é você perde exatamente as linhas que queria contar.",
      },
    ],
  },
  {
    id: "m04-window",
    title: "Window functions",
    subtitle: "Ranking, variação dia-a-dia, média móvel e share do total",
    minutes: 8,
    blocks: [
      {
        t: "p",
        text: "Window function calcula sobre um conjunto de linhas SEM colapsar as linhas. E o que separa um SQL de analista de um SQL de estagiário. Anatomia: FUNÇÃO() OVER (PARTITION BY ... ORDER BY ... frame).",
      },
      {
        t: "table",
        head: ["Função", "Uso típico"],
        rows: [
          ["ROW_NUMBER()", "Deduplicar: pegar 1 linha por chave."],
          ["RANK() / DENSE_RANK()", "Top N com empates."],
          ["LAG() / LEAD()", "Variação vs dia anterior, gap entre eventos."],
          ["SUM() OVER (ORDER BY ...)", "Acumulado (running total)."],
          ["AVG() OVER (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)", "Média móvel de 7 dias — mata a sazonalidade semanal."],
          ["SUM() OVER (PARTITION BY x)", "Share do total sem subquery."],
          ["NTILE(4)", "Quartis de gasto/engajamento."],
        ],
      },
      {
        t: "sql",
        caption: "Série diária com variação % e média móvel de 7 dias",
        code: `WITH daily AS (
  SELECT DATE(sent_at) AS d, COUNT(*) AS sends
  FROM notifications_sent
  WHERE sent_at < '2025-08-01'
  GROUP BY DATE(sent_at)
)
SELECT d,
       sends,
       LAG(sends) OVER (ORDER BY d) AS prev_day,
       ROUND(100.0 * (sends - LAG(sends) OVER (ORDER BY d))
             / LAG(sends) OVER (ORDER BY d), 1) AS dod_pct,
       ROUND(AVG(sends) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ma7
FROM daily
ORDER BY d;`,
      },
      {
        t: "sql",
        caption: "Share do total por canal, sem subquery",
        code: `SELECT channel,
       COUNT(*) AS sends,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_total
FROM notifications_sent
GROUP BY channel
ORDER BY sends DESC;`,
      },
      {
        t: "tip",
        text: "SUM(COUNT(*)) OVER () funciona porque a window roda DEPOIS do GROUP BY. Esse padrão rende elogio na hora.",
      },
    ],
  },
  {
    id: "m05-dedup",
    title: "Deduplicação",
    subtitle: "O primeiro reflexo quando a tabela é de log",
    minutes: 5,
    blocks: [
      {
        t: "p",
        text: "Tabela de log com pipeline de streaming quase sempre tem duplicata. Neste dataset, notifications_sent tem ~1,5% de linhas duplicadas idênticas. Se você não tratar, toda taxa que você calcular fica errada.",
      },
      {
        t: "sql",
        caption: "1) Confirme que existe duplicata",
        code: `SELECT COUNT(*)                          AS total_rows,
       COUNT(DISTINCT notification_id)   AS distinct_ids,
       COUNT(*) - COUNT(DISTINCT notification_id) AS dupe_rows
FROM notifications_sent;`,
      },
      {
        t: "sql",
        caption: "2) Deduplique com ROW_NUMBER (o padrão universal)",
        code: `WITH ranked AS (
  SELECT n.*,
         ROW_NUMBER() OVER (PARTITION BY notification_id ORDER BY sent_at) AS rn
  FROM notifications_sent n
)
SELECT COUNT(*) AS clean_rows
FROM ranked
WHERE rn = 1;`,
      },
      {
        t: "tip",
        text: "Quando a duplicata não é idêntica (ex.: status mudou), o ORDER BY dentro do OVER define qual versão vence: ORDER BY updated_at DESC pega a mais recente.",
      },
    ],
  },
  {
    id: "m06-datas",
    title: "Datas e séries temporais",
    subtitle: "Truncar, comparar períodos e não perder dias vazios",
    minutes: 6,
    blocks: [
      {
        t: "p",
        text: "O ambiente de prática aqui é SQLite. Na CoderPad da Meta pode ser Postgres/Presto. Guarde o par de equivalências — você pode e deve perguntar ao entrevistador qual o dialeto.",
      },
      {
        t: "table",
        head: ["Objetivo", "SQLite (aqui)", "Postgres / Presto"],
        rows: [
          ["Data do timestamp", "DATE(sent_at)", "DATE_TRUNC('day', sent_at)"],
          ["Semana", "STRFTIME('%Y-%W', sent_at)", "DATE_TRUNC('week', sent_at)"],
          ["Mês", "STRFTIME('%Y-%m', sent_at)", "DATE_TRUNC('month', sent_at)"],
          ["Dias entre datas", "JULIANDAY(a) - JULIANDAY(b)", "DATE_DIFF('day', b, a)"],
          ["Somar 7 dias", "DATE(d, '+7 day')", "d + INTERVAL '7 day'"],
          ["Dia da semana", "STRFTIME('%w', d)", "EXTRACT(DOW FROM d)"],
        ],
      },
      {
        t: "sql",
        caption: "Comparação antes vs depois de uma data de corte",
        code: `SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo,
       channel,
       COUNT(*)                                    AS sends,
       ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT DATE(sent_at)), 1) AS sends_per_day
FROM notifications_sent
WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
GROUP BY periodo, channel
ORDER BY channel, periodo;`,
      },
      {
        t: "warn",
        text: "Compare janelas do MESMO tamanho e com o mesmo número de fins de semana. Comparar 30 dias contra 12 dias é o erro clássico. E sempre normalize por dia (sends_per_day), não pelo total bruto.",
      },
      {
        t: "sql",
        caption: "Não perca dias com zero: gere o calendário",
        code: `WITH RECURSIVE cal(d) AS (
  SELECT '2025-06-01'
  UNION ALL
  SELECT DATE(d, '+1 day') FROM cal WHERE d < '2025-06-30'
)
SELECT cal.d,
       COALESCE(COUNT(n.notification_id), 0) AS sends
FROM cal
LEFT JOIN notifications_sent n ON DATE(n.sent_at) = cal.d
GROUP BY cal.d
ORDER BY cal.d;`,
      },
    ],
  },
  {
    id: "m07-funil",
    title: "Funil e taxas",
    subtitle: "Sent -> delivered -> opened -> clicked",
    minutes: 6,
    blocks: [
      {
        t: "p",
        text: "Funil é o formato mental do time de Scaled Business Growth. A regra é: cada etapa tem seu denominador correto. Taxa de abertura sobre ENVIADAS esconde problema de entrega; sobre ENTREGUES isola comportamento.",
      },
      {
        t: "sql",
        caption: "Funil completo por canal",
        code: `WITH clean AS (
  SELECT * FROM (
    SELECT n.*, ROW_NUMBER() OVER (PARTITION BY notification_id ORDER BY sent_at) AS rn
    FROM notifications_sent n
  ) WHERE rn = 1
),
ev AS (
  SELECT notification_id,
         MAX(CASE WHEN event_type = 'opened'  THEN 1 ELSE 0 END) AS opened,
         MAX(CASE WHEN event_type = 'clicked' THEN 1 ELSE 0 END) AS clicked
  FROM notification_events
  GROUP BY notification_id
)
SELECT c.channel,
       COUNT(*)                                                        AS sent,
       SUM(CASE WHEN c.delivery_status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(COALESCE(e.opened, 0))                                      AS opened,
       SUM(COALESCE(e.clicked, 0))                                     AS clicked,
       ROUND(100.0 * SUM(COALESCE(e.opened, 0))
             / NULLIF(SUM(CASE WHEN c.delivery_status = 'delivered' THEN 1 ELSE 0 END), 0), 2)
                                                                       AS open_rate_on_delivered
FROM clean c
LEFT JOIN ev e ON e.notification_id = c.notification_id
GROUP BY c.channel
ORDER BY sent DESC;`,
      },
      {
        t: "tip",
        text: "Use MAX(CASE...) para colapsar eventos por notificação antes de juntar. Se juntar direto na tabela de eventos, o fan-out multiplica os envios.",
      },
      {
        t: "warn",
        text: "NULLIF(x, 0) no denominador evita divisão por zero. Em entrevista, mostrar isso sinaliza cuidado com edge case sem você precisar falar nada.",
      },
    ],
  },
  {
    id: "m08-retenção",
    title: "Cohort e retenção",
    subtitle: "O padrão que aparece em qualquer case de growth",
    minutes: 7,
    blocks: [
      {
        t: "p",
        text: "Cohort = agrupar usuários pelo momento de entrada e medir comportamento em janelas relativas (D1, D7, D28). Sempre 3 passos: 1) definir a cohort, 2) definir a atividade, 3) medir a distância em dias.",
      },
      {
        t: "sql",
        caption: "Retenção semanal por cohort de signup",
        code: `WITH cohort AS (
  SELECT user_id,
         STRFTIME('%Y-%m', signup_date) AS cohort_month
  FROM users
),
act AS (
  SELECT DISTINCT user_id, session_date
  FROM sessions
  WHERE duration_sec > 0                     -- limpa o clock skew
)
SELECT c.cohort_month,
       CAST((JULIANDAY(a.session_date) - JULIANDAY('2025-04-01')) / 7 AS INT) AS week_index,
       COUNT(DISTINCT a.user_id) AS active_users
FROM cohort c
JOIN act a ON a.user_id = c.user_id
GROUP BY c.cohort_month, week_index
ORDER BY c.cohort_month, week_index;`,
      },
      {
        t: "sql",
        caption: "Usuários que receberam notificação e voltaram em até 7 dias",
        code: `WITH first_notif AS (
  SELECT user_id, MIN(DATE(sent_at)) AS first_sent
  FROM notifications_sent
  WHERE campaign_id = 'CMP-105'
  GROUP BY user_id
)
SELECT COUNT(DISTINCT f.user_id) AS notified,
       COUNT(DISTINCT CASE WHEN s.session_date IS NOT NULL THEN f.user_id END) AS returned_7d,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN s.session_date IS NOT NULL THEN f.user_id END)
             / COUNT(DISTINCT f.user_id), 1) AS return_rate_pct
FROM first_notif f
LEFT JOIN sessions s
       ON s.user_id = f.user_id
      AND s.session_date >  f.first_sent
      AND s.session_date <= DATE(f.first_sent, '+7 day');`,
      },
      {
        t: "warn",
        text: "Isso é correlação, não causalidade. Diga isso em voz alta e proponha o teste: holdout aleatório de quem NÃO recebe a campanha. Esse comentário é exatamente o que o eixo 'Analytical Thinking' procura.",
      },
    ],
  },
  {
    id: "m09-qualidade",
    title: "Checklist de qualidade de dados",
    subtitle: "Rode isso ANTES de qualquer análise — sempre",
    minutes: 6,
    blocks: [
      {
        t: "p",
        text: "O guia da Meta diz literalmente: 'surfaces data quality issues'. Este dataset tem 7 defeitos plantados de propósito. Achar e narrar cada um vale mais do que uma query bonita.",
      },
      {
        t: "ol",
        items: [
          "Volume por dia: existe buraco, degrau ou pico?",
          "Duplicatas: COUNT(*) vs COUNT(DISTINCT chave).",
          "NULLs por coluna crítica.",
          "Cardinalidade e valores estranhos: casing, espaços, categorias inesperadas.",
          "Range de datas: mínimo, máximo, datas no futuro.",
          "Integridade referencial: FK órfã.",
          "Valores impossíveis: negativos, zeros, outliers absurdos.",
        ],
      },
      {
        t: "sql",
        caption: "Sanity check de 1 tela que cobre quase tudo",
        code: `SELECT 'linhas'              AS check_name, COUNT(*)                                   AS value FROM notifications_sent
UNION ALL SELECT 'ids duplicados',   COUNT(*) - COUNT(DISTINCT notification_id)             FROM notifications_sent
UNION ALL SELECT 'datas no futuro',  SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END) FROM notifications_sent
UNION ALL SELECT 'usuarios sem pais', SUM(CASE WHEN country IS NULL THEN 1 ELSE 0 END)      FROM users
UNION ALL SELECT 'paises minusculo', SUM(CASE WHEN country <> UPPER(country) THEN 1 ELSE 0 END) FROM users
UNION ALL SELECT 'sessoes negativas', SUM(CASE WHEN duration_sec < 0 THEN 1 ELSE 0 END)     FROM sessions;`,
      },
      {
        t: "sql",
        caption: "Eventos órfãos (FK quebrada)",
        code: `SELECT COUNT(*) AS orphan_events
FROM notification_events e
LEFT JOIN notifications_sent n ON n.notification_id = e.notification_id
WHERE n.notification_id IS NULL;`,
      },
      {
        t: "tip",
        text: "Como narrar: 'Antes de tirar conclusão, gastei 2 minutos validando a base. Achei X duplicatas e Y registros órfãos. Vou deduplicar e sigo com a análise, mas isso já indica um problema de pipeline que vale reportar ao time de dados.'",
      },
    ],
  },
  {
    id: "m10-diagnóstico",
    title: "Diagnosticar uma queda de métrica",
    subtitle: "O framework que resolve o case da Meta",
    minutes: 7,
    blocks: [
      {
        t: "p",
        text: "Toda queda cai em uma de quatro caixas. Passe pelas quatro em voz alta, nessa ordem — é barato e mostra estrutura.",
      },
      {
        t: "ol",
        items: [
          "ARTEFATO — o dado quebrou? Pipeline, logging, deploy, mudança de definição. SEMPRE checar primeiro.",
          "MIX — o total caiu porque a composição mudou? Um canal/país/plataforma com peso grande encolheu.",
          "COMPORTAMENTO — usuários de fato mudaram? Opt-out, fadiga, sazonalidade, concorrência.",
          "EXTERNO — feriado, mudança regulatória, iOS/Android policy, evento de mercado.",
        ],
      },
      {
        t: "p",
        text: "Depois de classificar, decomponha o total. Volume = usuários ativos x notificações por usuário. A queda está no alcance ou na frequência? São ações completamente diferentes.",
      },
      {
        t: "sql",
        caption: "Decompor a queda: alcance vs frequência",
        code: `SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo,
       COUNT(*)                                          AS sends,
       COUNT(DISTINCT user_id)                           AS reached_users,
       ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT user_id), 2) AS sends_per_user
FROM notifications_sent
WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
GROUP BY periodo;`,
      },
      {
        t: "sql",
        caption: "Isolar a dimensao culpada: contribuição de cada canal x plataforma",
        code: `WITH d AS (
  SELECT channel, platform,
         SUM(CASE WHEN DATE(sent_at) <  '2025-06-10' THEN 1 ELSE 0 END) AS before_sends,
         SUM(CASE WHEN DATE(sent_at) >= '2025-06-10' THEN 1 ELSE 0 END) AS after_sends
  FROM notifications_sent
  WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
  GROUP BY channel, platform
)
SELECT channel, platform, before_sends, after_sends,
       after_sends - before_sends AS delta,
       ROUND(100.0 * (after_sends - before_sends) / NULLIF(before_sends, 0), 1) AS pct_change
FROM d
ORDER BY delta;`,
      },
      {
        t: "tip",
        text: "Ordene por delta absoluto, não por variação percentual. Um segmento que caiu 90% mas tem 200 envios não explica uma queda de 40 mil.",
      },
    ],
  },
  {
    id: "m11-performance",
    title: "Eficiência de query",
    subtitle: "O guia lista 'be mindful of code efficiency'",
    minutes: 4,
    blocks: [
      {
        t: "ul",
        items: [
          "Filtre cedo: WHERE dentro da CTE, não depois do JOIN.",
          "Agregue antes de juntar quando o grão for diferente — evita fan-out é reduz linhas.",
          "Evite SELECT * em tabela larga; nomeie colunas.",
          "COUNT(DISTINCT) é caro. Se já deduplicou, COUNT(*) resolve.",
          "Não aplique função na coluna do filtro: DATE(sent_at) = '2025-06-10' mata o índice. Prefira sent_at >= '2025-06-10' AND sent_at < '2025-06-11'.",
          "Em Presto/Spark, cuidado com JOIN sem chave de partição — mencione particionamento por data se o entrevistador puxar o assunto.",
        ],
      },
      {
        t: "tip",
        text: "Você não precisa otimizar de verdade na entrevista. Precisa COMENTAR: 'em produção eu filtraria por partição de data e materializaria essa CTE'. Uma frase, ponto ganho.",
      },
    ],
  },
  {
    id: "m12-comunicação",
    title: "Fechar como um analista sênior",
    subtitle: "A estrutura de resposta que vira decisão",
    minutes: 5,
    blocks: [
      {
        t: "p",
        text: "Os últimos 5 minutos valem tanto quanto os 40 anteriores. Use está estrutura de 5 blocos, sempre nessa ordem:",
      },
      {
        t: "ol",
        items: [
          "HEADLINE — uma frase com o número. 'Envios caíram 38% desde 10/jun.'",
          "CAUSA — decomposta e quantificada. '83% do delta é uma única combinação: push x Android, que vai a zero de um dia para o outro. O resto é ruído. Separadamente, o opt-out está 3x acima do baseline desde abril.'",
          "IMPACTO — traduza para negócio. 'Isso representa X mil anunciantes SMB sem o digest de performance, e a curva de opt-out ainda está subindo.'",
          "RECOMENDAÇÃO — 2 ou 3 ações com dono e prazo. 'Bug P1 com o time de Notifications hoje; cap de frequência na CMP-105 antes do próximo burst; holdout aleatório para medir o incremental real da campanha.'",
          "RISCOS E PRÓXIMOS PASSOS — 'Não consigo separar entrega de logging só com esta tabela; preciso do log do serviço de push.'",
        ],
      },
      {
        t: "warn",
        text: "Não termine com 'é isso'. Termine com a pergunta que você faria ao PM: 'Você prefere que eu priorize o bug de instrumentação ou a otimização de frequência? O primeiro é maior em volume, o segundo é maior em risco de longo prazo.'",
      },
    ],
  },
];
