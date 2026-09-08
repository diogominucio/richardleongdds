/** Which class of model a task deserves. The CoderPad menu changes; the tiers do not. */
export type ModelTier = "rapido" | "raciocinio";

export const MODEL_TIERS: Record<ModelTier, { label: string; tone: "blue" | "violet" }> = {
  rapido: { label: "Modelo rápido", tone: "blue" },
  raciocinio: { label: "Modelo de raciocínio", tone: "violet" },
};

export const MODEL_INTRO =
  "O CoderPad deixa você escolher o modelo por tarefa. Os nomes do menu mudam de época para época, então confira a lista no primeiro minuto — o que não muda é o critério: modelo rápido para trabalho mecânico, modelo de raciocínio para decisão. E narre a escolha em voz alta: dizer 'vou trocar para um modelo mais forte porque aqui a decisão é de desenho, não de sintaxe' pontua direto no eixo AI Fluency.";

export interface ModelPick {
  task: string;
  tier: ModelTier;
  why: string;
}

export const MODEL_PICKS: ModelPick[] = [
  {
    task: "Escrever SQL que você já sabe descrever",
    tier: "rapido",
    why: "Você já tem o grão, as janelas e os filtros na cabeça. Isso é digitação, não raciocínio — e o modelo rápido responde antes de você perder o fio.",
  },
  {
    task: "Corrigir erro de sintaxe ou de dialeto",
    tier: "rapido",
    why: "'no such column', vírgula faltando, DATE_TRUNC que não existe em SQLite. Resposta em segundos, custo zero de contexto.",
  },
  {
    task: "Converter query entre dialetos",
    tier: "rapido",
    why: "Tradução mecânica de funções de data e string. Só confira os limites de janela, que é onde a tradução costuma escorregar.",
  },
  {
    task: "Reescrever um achado para o PM",
    tier: "rapido",
    why: "Polimento de texto. Mas leia antes de falar: se o modelo inventar um número que você não mediu e você repetir, o estrago é maior que o ganho de tempo.",
  },
  {
    task: "Estruturar o plano de análise de um problema ambíguo",
    tier: "raciocinio",
    why: "Aqui a qualidade da decomposição vira a sua nota. Um modelo fraco devolve uma lista genérica; um modelo forte separa artefato de comportamento e ordena por custo de investigação.",
  },
  {
    task: "Auditar uma query complexa antes de rodar",
    tier: "raciocinio",
    why: "Achar fan-out, grão errado e denominador trocado exige seguir o dado por várias CTEs. É exatamente o tipo de erro que o modelo rápido não enxerga.",
  },
  {
    task: "Escrever query com múltiplas CTEs, window functions e dedup",
    tier: "raciocinio",
    why: "Muitas restrições simultâneas. Vale os segundos a mais para não gastar três rodadas de correção na frente do entrevistador.",
  },
  {
    task: "Atacar a sua própria conclusão",
    tier: "raciocinio",
    why: "Pedir contra-argumento só funciona se o modelo conseguir raciocinar sobre causalidade e viés. Com modelo fraco você recebe elogio, não crítica.",
  },
];

export const MODEL_RULES: string[] = [
  "Comece no rápido. Escale para o de raciocínio quando o rápido errar duas vezes seguidas ou quando a pergunta for de desenho, não de sintaxe.",
  "O arquivo é o contexto, o chat não é: o assistente lê o pad, então schema e queries viajam com você quando troca de modelo. O que não viaja é a saída das queries — cole as linhas-chave no arquivo como comentário.",
  "Modelo forte não conserta prompt ruim. Se a resposta veio errada, releia o seu pedido antes de culpar o modelo.",
  "Não fique trocando de modelo no meio de um raciocínio só por ansiedade: cada troca custa contexto e tempo de relógio.",
];

export interface PromptRecipe {
  id: string;
  title: string;
  when: string;
  tier: ModelTier;
  promptPt: string;
  promptEn: string;
  why: string;
}

/**
 * Prompts written to be pasted into the CoderPad AI Assistant tab, in both
 * languages: the interview runs in English, but reading the Portuguese first
 * is what makes the English version stick.
 *
 * They are deliberately explicit about schema, grain and constraints, because
 * a vague prompt is what produces the hallucinations in HALLUCINATION_DRILLS.
 */
export const PROMPT_RECIPES: PromptRecipe[] = [
  {
    id: "pr1",
    title: "Abertura: ancore o schema",
    when: "Primeira mensagem para a IA, sempre. E de novo a cada troca de modelo.",
    tier: "rapido",
    promptPt: `Você está me ajudando numa análise em SQLite. Use SOMENTE estas tabelas e colunas, não invente nenhuma outra:

notifications_sent(notification_id, user_id, campaign_id, channel, notif_type, platform, sent_at, delivery_status)
notification_events(event_id, notification_id, user_id, event_type, event_ts)
notification_settings(user_id, channel, is_enabled, updated_at)
users(user_id, signup_date, country, segment, primary_platform, is_advertiser)
sessions(session_id, user_id, session_date, platform, duration_sec)
ad_spend(user_id, spend_date, spend_usd)
campaigns(campaign_id, campaign_name, objective, start_date, owner_team)

Avisos importantes: notification_id NÃO é único (existem duplicatas), sent_at é texto 'YYYY-MM-DD HH:MM:SS', e ad_spend só tem linha em dias com gasto.

Confirme que entendeu antes de escrever qualquer query.`,
    promptEn: `You're helping me with an analysis in SQLite. Use ONLY these tables and columns — do not invent any others:

notifications_sent(notification_id, user_id, campaign_id, channel, notif_type, platform, sent_at, delivery_status)
notification_events(event_id, notification_id, user_id, event_type, event_ts)
notification_settings(user_id, channel, is_enabled, updated_at)
users(user_id, signup_date, country, segment, primary_platform, is_advertiser)
sessions(session_id, user_id, session_date, platform, duration_sec)
ad_spend(user_id, spend_date, spend_usd)
campaigns(campaign_id, campaign_name, objective, start_date, owner_team)

Important caveats: notification_id is NOT unique (there are duplicate rows), sent_at is text in 'YYYY-MM-DD HH:MM:SS' format, and ad_spend only has a row on days with spend.

Confirm you've got this before writing any query.`,
    why: "A causa número 1 de alucinação é a IA não saber o schema. Colar o schema com os avisos de armadilha reduz drasticamente o retrabalho — e mostra ao entrevistador que você sabe conduzir a ferramenta.",
  },
  {
    id: "pr2",
    title: "Plano de análise antes de qualquer SQL",
    when: "Minuto 5, depois de clarificar e antes de escrever a primeira query.",
    tier: "raciocinio",
    promptPt: `Antes de escrever qualquer SQL, me ajude a montar o plano de análise.

Problema: o volume de notificações enviadas para contas de negócio caiu a partir de 2025-06-10.

Me devolva:
1. A métrica primária e por que ela, não outra.
2. As checagens de qualidade de dados que eu deveria rodar ANTES de concluir qualquer coisa.
3. As dimensões de corte em ordem de prioridade, com o motivo de cada ordem.
4. Para cada hipótese, o resultado que a confirmaria e o que a derrubaria.

Sem SQL ainda. Só o plano.`,
    promptEn: `Before writing any SQL, help me put together the analysis plan.

Problem: the volume of notifications sent to business accounts dropped starting 2025-06-10.

Give me back:
1. The primary metric, and why that one rather than another.
2. The data quality checks I should run BEFORE concluding anything.
3. The dimensions to slice by, in priority order, with the reasoning behind that order.
4. For each hypothesis, what result would confirm it and what would rule it out.

No SQL yet. Just the plan.`,
    why: "Pedir o plano antes do código é o comportamento que o eixo Analytical Thinking procura. E te dá um roteiro para narrar em voz alta durante os 30 minutos seguintes.",
  },
  {
    id: "pr3",
    title: "Pedir a query com o grão explícito",
    when: "Sempre que você já sabe o que quer e quer velocidade.",
    tier: "rapido",
    promptPt: `Escreva uma query SQLite que retorne, para cada combinação de channel e platform, o volume de envios em duas janelas de 30 dias: 2025-05-11 a 2025-06-09 e 2025-06-10 a 2025-07-09, mais o delta absoluto e a variação percentual.

Requisitos:
- uma linha por channel + platform
- deduplique notification_id antes de contar
- proteja a divisão contra zero
- ordene pelo delta absoluto, mais negativo primeiro
- não use nenhuma coluna fora do schema que eu te passei`,
    promptEn: `Write a SQLite query that returns, for each channel and platform combination, the send volume across two 30-day windows — 2025-05-11 to 2025-06-09 and 2025-06-10 to 2025-07-09 — plus the absolute delta and the percent change.

Requirements:
- one row per channel + platform
- dedupe notification_id before counting
- guard the division against zero
- order by the absolute delta, most negative first
- don't use any column outside the schema I gave you`,
    why: "Grão + janelas + requisitos de borda. Sem isso a IA escolhe um grão qualquer e você só descobre quando o número sai errado.",
  },
  {
    id: "pr4",
    title: "Auditar a query da IA",
    when: "Depois de receber qualquer query não trivial. Nunca pule.",
    tier: "raciocinio",
    promptPt: `Antes de eu rodar isso, faça uma auto-crítica da sua própria query respondendo:
1. Qual é o grão do resultado (uma linha representa o que)?
2. Existe risco de fan-out em algum JOIN?
3. Qual é o denominador de cada taxa e ele está correto?
4. Que linhas essa query silenciosamente exclui?
5. O que acontece se alguma coluna tiver NULL?`,
    promptEn: `Before I run this, critique your own query by answering:
1. What's the grain of the result — what does one row represent?
2. Is there any fan-out risk in the joins?
3. What's the denominator of each rate, and is it the right one?
4. What rows does this query silently drop?
5. What happens if any of these columns is NULL?`,
    why: "Forçar a auto-crítica pega uma parte dos erros antes de gastar tempo rodando. E, na entrevista, isso demonstra exatamente o comportamento que o guia chama de 'validar e integrar insights gerados por IA'.",
  },
  {
    id: "pr5",
    title: "Explicar código que você não escreveu",
    when: "Quando o pad já vem com query pronta, ou quando você aceitou algo rápido demais.",
    tier: "rapido",
    promptPt: `Explique essa query em português simples, bloco por bloco:
- o que cada CTE produz e qual o grão dela
- o que o resultado final representa, em uma frase
- duas suposições que essa query faz sobre os dados e que podem não ser verdade

Não reescreva nada. Só explique.`,
    promptEn: `Walk me through this query block by block, in plain English:
- what each CTE produces and what its grain is
- what the final result represents, in one sentence
- two assumptions this query makes about the data that might not hold

Don't rewrite anything. Just explain.`,
    why: "O guia é explícito: 'you must understand the underlying code'. Este prompt existe para você conseguir defender em voz alta uma query que não digitou.",
  },
  {
    id: "pr6",
    title: "Debug cirúrgico, sem perder o controle",
    when: "Quando a query roda mas o número parece errado.",
    tier: "raciocinio",
    promptPt: `Essa query retornou <o que você viu>, mas eu esperava <o que você esperava> porque <seu raciocínio>.

Não reescreva a query inteira. Me diga qual linha específica causa a divergência e por quê.`,
    promptEn: `This query returned <what you saw>, but I expected <what you expected> because <your reasoning>.

Don't rewrite the whole query. Tell me which specific line causes the discrepancy, and why.`,
    why: "Pedir reescrita completa faz a IA trocar um bug por outro e você perde o fio. Pedir a LINHA mantém você no controle do código — e você continua capaz de explicar o que roda.",
  },
  {
    id: "pr7",
    title: "Brainstorm de hipóteses",
    when: "Nos primeiros minutos, enquanto você ainda está clarificando.",
    tier: "raciocinio",
    promptPt: `Contexto: o volume de notificações enviadas caiu ~20% a partir de 2025-06-10, para contas de negócio.

Liste 8 hipóteses para essa queda, classificadas em: artefato de dados, mudança de mix, mudança de comportamento, ou fator externo. Para cada uma, diga qual query de UMA linha eu rodaria primeiro para confirmar ou descartar rápido.`,
    promptEn: `Context: the volume of notifications sent to business accounts dropped ~20% starting 2025-06-10.

List 8 hypotheses for this drop, grouped into: data artifact, mix shift, behavior change, or external factor. For each one, tell me the ONE-LINE query I'd run first to confirm or rule it out quickly.`,
    why: "Aqui a IA é ótima: amplitude. Você mantém o julgamento sobre ordem de investigação e sobre o que é plausível neste produto.",
  },
  {
    id: "pr8",
    title: "Checklist de qualidade sob medida",
    when: "Minuto 5, junto com o sanity check.",
    tier: "rapido",
    promptPt: `Dado o schema que te passei, liste as checagens de qualidade de dados que fazem sentido para ESTAS tabelas especificamente — não uma lista genérica.

Para cada checagem: o que ela detecta, a query, e o que eu faço se ela vier positiva. Comece pelas que são mais prováveis de estragar uma taxa.`,
    promptEn: `Given the schema I gave you, list the data quality checks that make sense for THESE tables specifically — not a generic checklist.

For each check: what it catches, the query, and what I should do if it comes back positive. Start with the ones most likely to break a rate calculation.`,
    why: "'Surfaces data quality issues' está escrito no guia como critério de avaliação. Este prompt transforma isso em dois minutos de trabalho concreto no começo da entrevista.",
  },
  {
    id: "pr9",
    title: "Onde cortar em seguida",
    when: "Quando você achou a queda mas ainda não isolou a causa.",
    tier: "raciocinio",
    promptPt: `Já sei que o total caiu 21% e que a queda é um degrau em 2025-06-10, não uma rampa.

Com base no schema, em que ordem eu deveria cortar os dados para isolar a causa com o menor número de queries? Justifique a ordem pelo que cada corte elimina de hipótese, não pelo que ele mostra.`,
    promptEn: `I already know the total dropped 21%, and that it's a step change on 2025-06-10, not a gradual decline.

Given the schema, in what order should I slice the data to isolate the cause in the fewest queries? Justify the order by what each slice rules out, not by what it shows.`,
    why: "Ordenar cortes por poder de eliminação é raciocínio de diagnóstico, não de SQL. Vale escalar para o modelo forte e vale narrar a lógica em voz alta.",
  },
  {
    id: "pr10",
    title: "Converter de dialeto",
    when: "Quando o pad é SQLite mas você pensa em Presto, ou vice-versa.",
    tier: "rapido",
    promptPt: `Converta esta query de SQLite para Presto. Traduza as funções de data e de string, e me avise em uma linha sobre qualquer diferença de comportamento — especialmente em limites de janela de data e em divisão de inteiros.`,
    promptEn: `Convert this query from SQLite to Presto. Translate the date and string functions, and flag in one line any behavioral difference — especially around date window boundaries and integer division.`,
    why: "Pergunte ao entrevistador qual é o dialeto logo no começo. Se ele disser um que você conhece menos, esse prompt tira o atrito de sintaxe do caminho e te deixa focar na análise.",
  },
  {
    id: "pr11",
    title: "Casos de borda que quebram a query",
    when: "Antes de apresentar um número como definitivo.",
    tier: "raciocinio",
    promptPt: `Considerando esta query e o schema, liste os casos de borda que fariam o resultado ficar errado sem gerar nenhum erro.

Para cada um: como eu detecto que ele existe nos dados, e o que muda no número se ele existir.`,
    promptEn: `Given this query and the schema, list the edge cases that would make the result wrong without throwing any error.

For each one: how I'd detect whether it exists in the data, and how much the number would change if it does.`,
    why: "Erro silencioso é o pior tipo: o número sai, parece plausível e vai para o slide. 'Identify and address edge cases' é item literal do guia de preparação.",
  },
  {
    id: "pr12",
    title: "Simplificar sem mudar o resultado",
    when: "Quando a query cresceu demais e você precisa explicá-la em voz alta.",
    tier: "rapido",
    promptPt: `Simplifique esta query mantendo o resultado idêntico. Prefira menos CTEs e nomes de coluna mais claros a esperteza.

Depois me diga, em duas frases, o que mudou e por que o resultado continua o mesmo.`,
    promptEn: `Simplify this query while keeping the result identical. Prefer fewer CTEs and clearer column names over cleverness.

Then tell me in two sentences what changed and why the result is still the same.`,
    why: "Query que você não consegue explicar em 30 segundos é query que você não deveria apresentar. Simplificar é preparação para a comunicação, não vaidade de código.",
  },
  {
    id: "pr13",
    title: "Eficiência para produção",
    when: "Quando o entrevistador pergunta sobre escala.",
    tier: "raciocinio",
    promptPt: `Assuma que notifications_sent tem 50 bilhões de linhas, particionada por data.

O que muda nesta query? Aponte especificamente: filtros que não usam partição, JOINs que provocariam shuffle, e COUNT(DISTINCT) que eu poderia evitar. Não reescreva ainda — só aponte.`,
    promptEn: `Assume notifications_sent has 50 billion rows, partitioned by date.

What changes in this query? Point out specifically: filters that don't hit the partition, joins that would cause a shuffle, and any COUNT(DISTINCT) I could avoid. Don't rewrite it yet — just point them out.`,
    why: "'Be mindful of code efficiency' está no guia. Você não precisa otimizar de verdade — precisa demonstrar que sabe o que mudaria em escala.",
  },
  {
    id: "pr14",
    title: "Ataque a sua própria conclusão",
    when: "Minuto 38, antes de fechar.",
    tier: "raciocinio",
    promptPt: `Minha conclusão é: <sua conclusão, com os números>.

Aja como um Data Scientist cético revisando isso. Me dê os três argumentos mais fortes contra essa conclusão, e para cada um a query que eu rodaria para me defender ou para mudar de ideia.`,
    promptEn: `My conclusion is: <your conclusion, with the numbers>.

Act as a skeptical Data Scientist reviewing this. Give me the three strongest arguments against the conclusion, and for each one the query I'd run to either defend it or change my mind.`,
    why: "O guia avisa que suas ideias vão ser desafiadas. Antecipar o contra-argumento é a diferença entre travar e responder 'boa pergunta, eu já testei isso'.",
  },
  {
    id: "pr15",
    title: "Traduzir resultado em recomendação",
    when: "Últimos 5 minutos, se você estiver com pouco tempo.",
    tier: "rapido",
    promptPt: `Estes são meus achados: <cole os números>.

Escreva um resumo de 4 linhas para um PM: headline com número, causa, impacto de negócio e uma recomendação acionável. Sem jargão técnico. Não invente nenhum número que não esteja acima.`,
    promptEn: `These are my findings: <paste the numbers>.

Write a 4-line summary for a PM: headline with a number, the cause, the business impact, and one actionable recommendation. No technical jargon. Don't invent any number that isn't listed above.`,
    why: "Usar a IA para polir a comunicação é legítimo e rápido. A última frase do prompt não é opcional: sem ela o modelo arredonda e inventa.",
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
