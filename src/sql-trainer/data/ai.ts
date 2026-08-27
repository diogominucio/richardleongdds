export interface PromptRecipe {
  id: string;
  title: string;
  when: string;
  prompt: string;
  why: string;
}

/**
 * Prompts written to be pasted into the CoderPad AI Assistant tab.
 * They are deliberately explicit about schema, grain and constraints, because
 * a vague prompt is what produces the hallucinations in HALLUCINATION_DRILLS.
 */
export const PROMPT_RECIPES: PromptRecipe[] = [
  {
    id: "pr1",
    title: "Abertura: ancore o schema",
    when: "Primeira mensagem para a IA, sempre.",
    prompt: `Você está me ajudando numa análise em SQLite. Use SOMENTE estas tabelas e colunas, não invente nenhuma outra:

notifications_sent(notification_id, user_id, campaign_id, channel, notif_type, platform, sent_at, delivery_status)
notification_events(event_id, notification_id, user_id, event_type, event_ts)
notification_settings(user_id, channel, is_enabled, updated_at)
users(user_id, signup_date, country, segment, primary_platform, is_advertiser)
sessions(session_id, user_id, session_date, platform, duration_sec)
ad_spend(user_id, spend_date, spend_usd)
campaigns(campaign_id, campaign_name, objective, start_date, owner_team)

Avisos importantes: notification_id NÃO é único (existem duplicatas), sent_at é texto 'YYYY-MM-DD HH:MM:SS', e ad_spend só tem linha em dias com gasto.

Confirme que entendeu antes de escrever qualquer query.`,
    why: "A causa número 1 de alucinação é a IA não saber o schema. Colar o schema com os avisos de armadilha reduz drasticamente o retrabalho — e mostra ao entrevistador que você sabe conduzir a ferramenta.",
  },
  {
    id: "pr2",
    title: "Pedir a query com o grão explícito",
    when: "Sempre que você já sabe o que quer e quer velocidade.",
    prompt: `Escreva uma query SQLite que retorne, para cada combinação de channel e platform, o volume de envios em duas janelas de 30 dias: 2025-05-11 a 2025-06-09 e 2025-06-10 a 2025-07-09, mais o delta absoluto e a variação percentual.

Requisitos:
- uma linha por channel + platform
- deduplique notification_id antes de contar
- proteja a divisão contra zero
- ordene pelo delta absoluto, mais negativo primeiro
- não use nenhuma coluna fora do schema que eu te passei`,
    why: "Grão + janelas + requisitos de borda. Sem isso a IA escolhe um grão qualquer é você só descobre quando o número sai errado.",
  },
  {
    id: "pr3",
    title: "Auditar a query da IA",
    when: "Depois de receber qualquer query. Nunca pule.",
    prompt: `Antes de eu rodar isso, faça uma auto-crítica da sua própria query respondendo:
1. Qual é o grão do resultado (uma linha representa o que)?
2. Existe risco de fan-out em algum JOIN?
3. Qual é o denominador de cada taxa e ele está correto?
4. Que linhas essa query silenciosamente exclui?
5. O que acontece se alguma coluna tiver NULL?`,
    why: "Forçar a auto-crítica pega uma parte dos erros antes de gastar tempo rodando. E, na entrevista, isso demonstra exatamente o comportamento que o guia chama de 'validar e integrar insights gerados por IA'.",
  },
  {
    id: "pr4",
    title: "Debug com contexto, não só o erro",
    when: "Quando a query falha ou o número parece errado.",
    prompt: `Essa query retornou <resultado que você viu>, mas eu esperava <resultado esperado> porque <seu raciocínio>.

Não reescreva a query inteira. Me diga qual linha específica causa a divergência e por que.`,
    why: "Pedir reescrita completa faz a IA trocar um bug por outro é você perde o fio. Pedir a LINHA mantém você no controle do código — é você continua sendo capaz de explicar o que roda.",
  },
  {
    id: "pr5",
    title: "Brainstorm de hipóteses",
    when: "Nos primeiros minutos, enquanto você ainda está clarificando.",
    prompt: `Contexto: o volume de notificações enviadas caiu ~20% a partir de 2025-06-10, para contas de negócio.

Liste 8 hipóteses para essa queda, classificadas em: artefato de dados, mudança de mix, mudança de comportamento, ou fator externo. Para cada uma, diga qual query de UMA linha eu rodaria primeiro para confirmar ou descartar rápido.`,
    why: "Aqui a IA é ótima: amplitude. Você mantém o julgamento sobre ordem de investigação e sobre o que é plausível neste produto.",
  },
  {
    id: "pr6",
    title: "Traduzir resultado em recomendação",
    when: "Últimos 5 minutos, se você estiver com pouco tempo.",
    prompt: `Esses são meus achados: <cole os números>.

Escreva um resumo de 4 linhas para um PM: headline com número, causa, impacto de negócio é uma recomendação acionável. Sem jargão técnico.`,
    why: "Usar a IA para polir a comunicação é legítimo e rápido. Mas leia antes de falar: se a IA inventar um número que você não mediu e você repetir, o dano é maior que o ganho.",
  },
];

export const AI_RULES: { rule: string; detail: string }[] = [
  {
    rule: "Você é responsável pelo output da IA",
    detail:
      "O guia é explícito: 'you must understand the underlying code'. Se você não consegue explicar uma linha da query, apague essa linha. Nunca rode algo que você não saberia defender.",
  },
  {
    rule: "Rode, não acredite",
    detail:
      "Query da IA que 'parece certa' é o jeito mais rápido de apresentar um número errado com confiança. Rode e confira contra uma contagem simples que você mesmo escreveu.",
  },
  {
    rule: "Sanity check independente",
    detail:
      "Depois de qualquer agregação complexa, valide o total contra um COUNT(*) simples. Se a soma das partes não bate com o todo, tem fan-out ou filtro escondido.",
  },
  {
    rule: "Cuidado com coluna inventada",
    detail:
      "A alucinação mais comum é a IA inventar uma coluna plausível (opened_at, is_deleted, event_date). Se o erro for 'no such column', foi isso. Cole o schema de novo em vez de brigar.",
  },
  {
    rule: "Narre o uso da IA",
    detail:
      "'Vou pedir para a IA gerar o esqueleto disso porque é mecânico, e vou revisar o grão antes de rodar.' Isso pontua no eixo AI Fluency. Usar a IA em silêncio não pontua.",
  },
  {
    rule: "Saiba onde NÃO usar",
    detail:
      "Escolha da métrica primária, validade do desenho experimental, leitura de causalidade e a recomendação final são suas. Delegar julgamento é o único jeito de reprovar usando IA corretamente.",
  },
];

export interface HallucinationDrill {
  id: string;
  title: string;
  scenario: string;
  aiSql: string;
  bug: string;
  fix: string;
  goodSql: string;
}

/** Every buggy query here runs. The point is that it runs and lies. */
export const HALLUCINATION_DRILLS: HallucinationDrill[] = [
  {
    id: "h1",
    title: "O LEFT JOIN que virou INNER",
    scenario:
      "Você pediu: 'quantos eventos apontam para uma notificação que não existe?'. A IA devolveu isto é afirmou que a integridade referencial está perfeita.",
    aiSql: `SELECT COUNT(*) AS orphan_events
FROM notification_events e
LEFT JOIN notifications_sent n
  ON n.notification_id = e.notification_id
 AND n.notification_id IS NULL;`,
    bug: "A condição 'n.notification_id IS NULL' foi parar no ON. No ON ela é uma condição de CASAMENTO, então nada casa e todas as linhas da esquerda são devolvidas: a query conta TODOS os eventos, não os órfãos.",
    fix: "Filtro sobre o resultado do LEFT JOIN vai no WHERE. Condição que restringe o lado direito ANTES do casamento vai no ON. Aqui queremos o WHERE.",
    goodSql: `SELECT COUNT(*) AS orphan_events
FROM notification_events e
LEFT JOIN notifications_sent n
  ON n.notification_id = e.notification_id
WHERE n.notification_id IS NULL;`,
  },
  {
    id: "h2",
    title: "A taxa que deu zero",
    scenario:
      "Você pediu a taxa de entrega por canal. A IA devolveu 0 para todos os canais e sugeriu que 'talvez o pipeline esteja quebrado'.",
    aiSql: `SELECT channel,
       SUM(CASE WHEN delivery_status = 'delivered' THEN 1 ELSE 0 END) / COUNT(*) AS delivery_rate
FROM notifications_sent
GROUP BY channel;`,
    bug: "Divisão entre inteiros. Como o numerador é sempre menor que o denominador, o resultado trunca para 0. A IA então inventou uma explicação de negócio para um bug de tipagem.",
    fix: "Multiplique por 100.0 (ou faça CAST para real) antes de dividir. E desconfie sempre que um número der exatamente 0 ou exatamente 1.",
    goodSql: `SELECT channel,
       ROUND(100.0 * SUM(CASE WHEN delivery_status = 'delivered' THEN 1 ELSE 0 END) / COUNT(*), 2) AS delivery_rate_pct
FROM notifications_sent
GROUP BY channel;`,
  },
  {
    id: "h3",
    title: "O gasto que multiplicou",
    scenario:
      "Você pediu gasto total e número de envios por segmento. A IA entregou uma query elegante em uma passada só — é um gasto absurdamente alto.",
    aiSql: `SELECT u.segment,
       ROUND(SUM(s.spend_usd), 2) AS spend_usd,
       COUNT(*) AS sends
FROM users u
JOIN ad_spend s           ON s.user_id = u.user_id
JOIN notifications_sent n ON n.user_id = u.user_id
GROUP BY u.segment;`,
    bug: "Fan-out. Cada linha de ad_spend é repetida uma vez para cada notificação daquele usuário, então o SUM conta o mesmo gasto centenas de vezes. A query roda, é o número é ficção.",
    fix: "Agregue cada tabela de fato no seu próprio grão (por user_id) em CTEs separadas é só então junte a users.",
    goodSql: `WITH sp AS (
  SELECT user_id, SUM(spend_usd) AS spend_usd FROM ad_spend GROUP BY user_id
),
nf AS (
  SELECT user_id, COUNT(*) AS sends FROM notifications_sent GROUP BY user_id
)
SELECT u.segment,
       ROUND(SUM(COALESCE(sp.spend_usd, 0)), 2) AS spend_usd,
       SUM(COALESCE(nf.sends, 0)) AS sends
FROM users u
LEFT JOIN sp ON sp.user_id = u.user_id
LEFT JOIN nf ON nf.user_id = u.user_id
GROUP BY u.segment;`,
  },
  {
    id: "h4",
    title: "A janela desigual",
    scenario:
      "Você pediu para comparar o período antes e depois de 2025-06-10. A IA comparou 'tudo que veio antes' com 'tudo que veio depois' e concluiu que a queda foi de mais de 50%.",
    aiSql: `SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo,
       COUNT(*) AS sends
FROM notifications_sent
GROUP BY periodo;`,
    bug: "O 'antes' cobre 70 dias e o 'depois' cobre 51 (mais os registros com data no futuro, que caem no 'depois'). Comparar totais de janelas de tamanhos diferentes não mede nada.",
    fix: "Fixe duas janelas do mesmo tamanho, e normalize por dia. Se as janelas tiverem número diferente de fins de semana, mencione isso.",
    goodSql: `SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo,
       COUNT(*) AS sends,
       COUNT(DISTINCT DATE(sent_at)) AS days,
       ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT DATE(sent_at)), 1) AS sends_per_day
FROM notifications_sent
WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
GROUP BY periodo;`,
  },
  {
    id: "h5",
    title: "Usuários que na verdade eram linhas",
    scenario:
      "Você pediu 'quantos usuários receberam notificação por canal'. A IA respondeu com números na casa dos milhares — mas a base tem menos de mil usuários.",
    aiSql: `SELECT channel, COUNT(user_id) AS users
FROM notifications_sent
GROUP BY channel;`,
    bug: "COUNT(user_id) conta LINHAS onde user_id não é nulo, não usuários distintos. O alias 'users' mente é o número passa despercebido numa apresentação.",
    fix: "COUNT(DISTINCT user_id). E use o sanity check óbvio: nenhuma contagem de usuários pode passar do total de usuários da base.",
    goodSql: `SELECT channel,
       COUNT(*)                AS sends,
       COUNT(DISTINCT user_id) AS users
FROM notifications_sent
GROUP BY channel;`,
  },
  {
    id: "h6",
    title: "A taxa inflada pela duplicata",
    scenario:
      "Você pediu a taxa de abertura por canal. A query está correta em estrutura — mas o número está sistematicamente baixo e a IA não avisou nada.",
    aiSql: `WITH ev AS (
  SELECT notification_id, MAX(CASE WHEN event_type = 'opened' THEN 1 ELSE 0 END) AS opened
  FROM notification_events GROUP BY notification_id
)
SELECT n.channel,
       COUNT(*) AS delivered,
       ROUND(100.0 * SUM(COALESCE(e.opened, 0)) / COUNT(*), 2) AS open_rate
FROM notifications_sent n
LEFT JOIN ev e ON e.notification_id = n.notification_id
WHERE n.delivery_status = 'delivered'
GROUP BY n.channel;`,
    bug: "notifications_sent tem ~1,5% de linhas duplicadas. Elas entram no denominador (COUNT(*)) mas o evento de abertura é o mesmo, então a taxa cai artificialmente. Nenhum erro aparece: só um número levemente errado, que é o pior tipo.",
    fix: "Deduplique com ROW_NUMBER antes de calcular qualquer taxa. Faça isso uma vez, no começo, e use a CTE limpa o resto da análise.",
    goodSql: `WITH clean AS (
  SELECT * FROM (
    SELECT n.*, ROW_NUMBER() OVER (PARTITION BY notification_id ORDER BY sent_at) AS rn
    FROM notifications_sent n
  ) WHERE rn = 1
),
ev AS (
  SELECT notification_id, MAX(CASE WHEN event_type = 'opened' THEN 1 ELSE 0 END) AS opened
  FROM notification_events GROUP BY notification_id
)
SELECT c.channel,
       COUNT(*) AS delivered,
       ROUND(100.0 * SUM(COALESCE(e.opened, 0)) / COUNT(*), 2) AS open_rate
FROM clean c
LEFT JOIN ev e ON e.notification_id = c.notification_id
WHERE c.delivery_status = 'delivered'
GROUP BY c.channel;`,
  },
];
