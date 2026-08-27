export interface CasePhase {
  id: string;
  window: string;
  title: string;
  ask: string;
  coach: string[];
  sql?: string;
}

export interface InterviewCase {
  id: string;
  title: string;
  tagline: string;
  level: "Aquecimento" | "Padrão Meta" | "Difícil";
  minutes: number;
  opener: string;
  context: string[];
  phases: CasePhase[];
  modelAnswer: string[];
  curveballs: string[];
}

/** The four axes the Meta guide lists for the AI-Native SQL interview. */
export const RUBRIC: { id: string; label: string; anchor: string }[] = [
  {
    id: "sql",
    label: "SQL Fluency",
    anchor:
      "Traduziu a pergunta em SQL correto, no grão certo, e conseguiu EXPLICAR a intenção de cada bloco.",
  },
  {
    id: "ai",
    label: "AI Fluency",
    anchor:
      "Usou a IA como acelerador com prompts específicos, checou o output em vez de confiar, e soube dizer o que a IA errou.",
  },
  {
    id: "analysis",
    label: "Analytical Thinking",
    anchor:
      "Levantou hipóteses, achou problema de qualidade de dado, decompôs a métrica e tirou insight com implicação de produto.",
  },
  {
    id: "comms",
    label: "Communication",
    anchor:
      "Narrou o raciocínio em voz alta e fechou com uma recomendação que um PM/liderança conseguiria acionar.",
  },
];

export const CASES: InterviewCase[] = [
  {
    id: "c1",
    title: "Queda em notificações enviadas",
    tagline: "O exemplo que está escrito no guia oficial da Meta",
    level: "Padrão Meta",
    minutes: 45,
    opener:
      "O time observou uma queda no volume de notificações enviadas para contas de negócio. Que passos você tomaria para investigar?",
    context: [
      "Você é analista do time de Scaled Business Growth. As notificações são o principal canal para levar SMBs a adotar produtos de anúncio.",
      "O PM te chamou hoje de manhã: 'os envios caíram, precisamos saber até a tarde se é problema nosso'.",
      "Você tem acesso as tabelas: notifications_sent, notification_events, notification_settings, users, sessions, ad_spend, campaigns.",
    ],
    phases: [
      {
        id: "p1",
        window: "0-5 min",
        title: "Clarificar antes de digitar",
        ask: "Que perguntas você faz ao PM antes de escrever a primeira query?",
        coach: [
          "Qual período exatamente? Desde quando ele viu a queda?",
          "Queda em ENVIADAS, ENTREGUES ou ABERTAS? São problemas totalmente diferentes.",
          "E o volume absoluto ou a métrica por usuário?",
          "Teve deploy, migração de pipeline ou mudança de definição de métrica na janela?",
          "Qual o impacto que ele teme? Isso define o que vale priorizar.",
          "Diga em voz alta: 'vou tratar como enviadas até você me corrigir, porque é a métrica mais a montante do funil'.",
        ],
      },
      {
        id: "p2",
        window: "5-10 min",
        title: "Sanity check da base",
        ask: "Rode as checagens de qualidade ANTES de qualquer conclusão. O que você encontra?",
        coach: [
          "Duplicatas: COUNT(*) vs COUNT(DISTINCT notification_id).",
          "Range de datas e registros no futuro.",
          "NULLs em dimensões de corte (country).",
          "Eventos órfãos entre notification_events e notifications_sent.",
          "Verbalize: 'achei X e Y; vou deduplicar e sigo, mas isso já é um achado para reportar ao time de dados'.",
        ],
        sql: `SELECT 'linhas' AS check_name, COUNT(*) AS value FROM notifications_sent
UNION ALL SELECT 'ids duplicados', COUNT(*) - COUNT(DISTINCT notification_id) FROM notifications_sent
UNION ALL SELECT 'datas no futuro', SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END) FROM notifications_sent
UNION ALL SELECT 'usuarios sem pais', SUM(CASE WHEN country IS NULL THEN 1 ELSE 0 END) FROM users
UNION ALL SELECT 'sessoes negativas', SUM(CASE WHEN duration_sec < 0 THEN 1 ELSE 0 END) FROM sessions;`,
      },
      {
        id: "p3",
        window: "10-18 min",
        title: "Dimensionar e datar a queda",
        ask: "Quanto caiu e a partir de que dia exatamente? Degrau ou rampa?",
        coach: [
          "Série diária + média móvel de 7 dias para eliminar sazonalidade semanal.",
          "Degrau limpo de um dia para o outro = pipeline/deploy. Rampa = comportamento.",
          "Ancore a data do degrau. Ela é a pergunta que você vai levar para engenharia.",
        ],
        sql: `WITH daily AS (
  SELECT DATE(sent_at) AS d, COUNT(*) AS sends
  FROM notifications_sent
  WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
  GROUP BY DATE(sent_at)
)
SELECT d, sends,
       ROUND(AVG(sends) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS ma7,
       ROUND(100.0 * (sends - LAG(sends) OVER (ORDER BY d)) / LAG(sends) OVER (ORDER BY d), 1) AS dod_pct
FROM daily
ORDER BY d;`,
      },
      {
        id: "p4",
        window: "18-24 min",
        title: "Alcance ou frequência?",
        ask: "Decomponha: volume = usuários alcançados x envios por usuário. Qual dos dois caiu?",
        coach: [
          "Alcance estável + frequência caindo = paramos de mandar (oferta).",
          "Alcance caindo = perdemos usuários do funil (demanda/elegibilidade).",
          "Essa decomposição sozinha já elimina metade das hipóteses. Faça cedo.",
        ],
        sql: `SELECT CASE WHEN DATE(sent_at) < '2025-06-10' THEN 'antes' ELSE 'depois' END AS periodo,
       COUNT(*) AS sends,
       COUNT(DISTINCT user_id) AS reached_users,
       ROUND(COUNT(*) * 1.0 / COUNT(DISTINCT user_id), 2) AS sends_per_user
FROM notifications_sent
WHERE sent_at >= '2025-05-11' AND sent_at < '2025-07-10'
GROUP BY periodo;`,
      },
      {
        id: "p5",
        window: "24-34 min",
        title: "Isolar a dimensao culpada",
        ask: "Corte por canal x plataforma. Uma combinação explica a maior parte do delta?",
        coach: [
          "Ordene por delta ABSOLUTO, não por variação percentual.",
          "Se uma célula concentra a queda e vai a exatamente zero, é instrumentação — comportamento humano não zera do dia para a noite.",
          "Repare que os dias seguintes não tem linha com zero: eles simplesmente não existem. Ausência de dado != valor zero. Diga isso.",
        ],
        sql: `WITH d AS (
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
        id: "p6",
        window: "34-40 min",
        title: "Quanto isso vale",
        ask: "Traduza o achado em impacto de negócio. Quem foi afetado e quanto eles valem?",
        coach: [
          "Conte anunciantes afetados, não notificações.",
          "Junte gasto para dar magnitude em dólar.",
          "Uma frase: 'N anunciantes que movimentam US$ X pararam de receber o digest de performance'.",
        ],
        sql: `WITH affected AS (
  SELECT DISTINCT n.user_id
  FROM notifications_sent n
  JOIN users u ON u.user_id = n.user_id
  WHERE n.channel = 'push' AND n.platform = 'android' AND u.is_advertiser = 1
    AND n.sent_at >= '2025-05-11' AND n.sent_at < '2025-06-10'
)
SELECT COUNT(DISTINCT a.user_id) AS affected_advertisers,
       ROUND(SUM(COALESCE(s.spend_usd, 0)), 2) AS spend_next_30d
FROM affected a
LEFT JOIN ad_spend s
       ON s.user_id = a.user_id
      AND s.spend_date >= '2025-06-10' AND s.spend_date < '2025-07-10';`,
      },
      {
        id: "p7",
        window: "40-45 min",
        title: "Fechar",
        ask: "Entregue headline, causa, impacto, recomendação e riscos. Fale em voz alta, cronometrado.",
        coach: [
          "Headline com número. Causa decomposta. Impacto em negócio. 2-3 ações com dono. O que você ainda não sabe.",
          "Não termine com 'é isso'. Termine com a pergunta de priorização para o PM.",
        ],
      },
    ],
    modelAnswer: [
      "HEADLINE — Os envios caíram cerca de 21% nos 30 dias após 10/jun (7.227 -> 5.689 na comparação de janelas de 30 dias).",
      "CAUSA 1 (artefato, dominante) — Push no Android vai de ~1.277 envios para ZERO exatamente em 10/jun. Isso é ~83% de todo o delta. Não há linha com zero: os registros simplesmente deixaram de existir, assinatura de bug de instrumentação, não de comportamento. Todas as outras combinações canal x plataforma variam entre -11% e +9%, ou seja, ruído.",
      "CAUSA 2 (comportamental, separada) — Investigando opt-out, encontrei um problema DIFERENTE é mais grave: a taxa de opt-out saltou de ~5/semana para 73 e 46/semana nas semanas 16-17 (o burst da campanha CMP-105, 20/abr a 08/mai) e nunca voltou ao baseline — estabilizou em ~15/semana, 3x o patamar anterior. A taxa de abertura seguiu o mesmo padrão: 31% antes, 23% durante o burst, ~27% depois. Não recuperou.",
      "IMPACTO — Cerca de 167 anunciantes que movimentaram ~US$ 268 mil nos 30 dias seguintes pararam de receber o digest de performance no Android. E o canal como um todo perdeu ~4 pontos permanentes de taxa de abertura por causa da campanha de abril.",
      "RECOMENDAÇÃO — (1) Bug P1 hoje com o time de Notifications: confirmar se é só logging ou se as notificações também pararam de ser ENTREGUES — são severidades completamente diferentes e eu não consigo distinguir só com esta tabela. (2) Cap de frequência antes do próximo burst de reativação; a CMP-105 pegou volume emprestado do futuro. (3) Holdout aleatório na próxima campanha para medir o incremental de verdade em vez de olhar só o volume.",
      "RISCOS — A base tem ~1,5% de linhas duplicadas e 220 eventos órfãos; deduplicei antes de calcular taxas. Não consigo separar 'não enviado' de 'não logado' sem o log do serviço de push. E toda a leitura de opt-out é observacional: correlaciona com a campanha, mas só um holdout prova causalidade.",
    ],
    curveballs: [
      "'E se a queda fosse só no Brasil?' — mostre que você sabe cortar por país normalizando o casing.",
      "'Como você saberia se as notificações pararam de ser ENTREGUES ou só pararam de ser LOGADAS?' — resposta: cruzar com engajamento. Se há eventos de abertura sem linha em notifications_sent, é logging. Se não há nem evento nem sessão, provavelmente a entrega parou de verdade.",
      "'Você tem 5 minutos e o VP quer um número. Qual?' — o delta absoluto de envios é o número de anunciantes afetados. Só isso.",
      "'A IA te deu uma query que retorna um número diferente do seu. O que você faz?' — não aceita nem descarta: roda as duas, compara grão e filtros, e acha a linha que diverge.",
    ],
  },

  {
    id: "c2",
    title: "Os usuários estão desligando as notificações?",
    tagline: "A segunda pergunta do guia — hipótese dada, prove ou refute",
    level: "Padrão Meta",
    minutes: 45,
    opener:
      "A hipótese do time é que os usuários estão sobrecarregados e desligando as notificações. Determine se isso está acontecendo e por que.",
    context: [
      "Repare na armadilha: te deram a resposta pronta. Seu trabalho NÃO é confirmar a hipótese, e testá-la.",
      "notification_settings guarda o estado atual (is_enabled) e updated_at guarda quando mudou.",
      "Você tem 45 minutos e o interlocutor já acredita na hipótese.",
    ],
    phases: [
      {
        id: "p1",
        window: "0-5 min",
        title: "Definir 'sobrecarregado'",
        ask: "Como você operacionaliza 'sobrecarga' e 'desligar'? Defina antes de medir.",
        coach: [
          "Desligar = is_enabled passou a 0. Data = updated_at.",
          "Sobrecarga = notificações por usuário por semana acima de algum limiar — mas qual? Deixe o dado dizer: compare a curva de opt-out por faixa de frequência.",
          "Diga em voz alta que são duas afirmações: (a) opt-out está subindo, (b) a causa é frequência. Você vai testar as duas separadamente.",
        ],
      },
      {
        id: "p2",
        window: "5-15 min",
        title: "A curva existe?",
        ask: "O opt-out está realmente subindo? Mostre a série e o baseline.",
        coach: [
          "Sem baseline não há 'subindo'. Pegue a série inteira, não só o período recente.",
          "Repare que o pico está nas semanas 16-18 e o patamar posterior não volta ao original.",
        ],
        sql: `SELECT STRFTIME('%Y-%W', updated_at) AS wk,
       COUNT(*) AS optouts,
       SUM(COUNT(*)) OVER (ORDER BY STRFTIME('%Y-%W', updated_at)) AS cumulative
FROM notification_settings
WHERE is_enabled = 0
GROUP BY STRFTIME('%Y-%W', updated_at)
ORDER BY wk;`,
      },
      {
        id: "p3",
        window: "15-25 min",
        title: "Frequência causa opt-out?",
        ask: "Quem recebeu mais notificações desligou mais? Quantifique a relação.",
        coach: [
          "Bucketize a frequência (ex.: NTILE ou faixas fixas de envios no período) e calcule a taxa de opt-out por bucket.",
          "Cuidado com causalidade reversa: quem desligou passou a receber MENOS. Meça a frequência na janela ANTES do opt-out, nunca na janela inteira.",
          "Essa ressalva, dita em voz alta, vale mais que a query.",
        ],
        sql: `WITH freq AS (
  SELECT user_id, COUNT(*) AS sends
  FROM notifications_sent
  WHERE sent_at >= '2025-04-20' AND sent_at < '2025-05-09'   -- janela do burst, ANTES do opt-out
  GROUP BY user_id
),
bucket AS (
  SELECT user_id,
         CASE WHEN sends <= 5 THEN '1. ate 5'
              WHEN sends <= 12 THEN '2. 6-12'
              WHEN sends <= 25 THEN '3. 13-25'
              ELSE '4. 26+' END AS freq_bucket
  FROM freq
),
opt AS (
  SELECT DISTINCT user_id
  FROM notification_settings
  WHERE is_enabled = 0 AND updated_at >= '2025-05-09'
)
SELECT b.freq_bucket,
       COUNT(*) AS users,
       SUM(CASE WHEN o.user_id IS NOT NULL THEN 1 ELSE 0 END) AS opted_out,
       ROUND(100.0 * SUM(CASE WHEN o.user_id IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS optout_rate
FROM bucket b
LEFT JOIN opt o ON o.user_id = b.user_id
GROUP BY b.freq_bucket
ORDER BY b.freq_bucket;`,
      },
      {
        id: "p4",
        window: "25-33 min",
        title: "Que tipo de notificação machuca",
        ask: "Nem toda notificação é igual. Qual tipo tem pior engajamento e provável maior custo?",
        coach: [
          "Compare taxa de abertura por notif_type. Billing e policy_alert costumam ter abertura alta (são úteis); growth_offer costuma ser o que queima o canal.",
          "Implicação de produto: cortar frequência do tipo errado destrói um canal operacional. Priorize cortar o tipo promocional.",
        ],
        sql: `WITH ev AS (
  SELECT notification_id, MAX(CASE WHEN event_type = 'opened' THEN 1 ELSE 0 END) AS opened
  FROM notification_events GROUP BY notification_id
)
SELECT n.notif_type,
       COUNT(*) AS delivered,
       ROUND(100.0 * SUM(COALESCE(e.opened, 0)) / COUNT(*), 2) AS open_rate
FROM notifications_sent n
LEFT JOIN ev e ON e.notification_id = n.notification_id
WHERE n.delivery_status = 'delivered'
GROUP BY n.notif_type
ORDER BY open_rate;`,
      },
      {
        id: "p5",
        window: "33-45 min",
        title: "Veredito e desenho do teste",
        ask: "A hipótese se sustenta? E como você provaria de verdade?",
        coach: [
          "Seja explícito sobre o que é correlação. Você tem evidência forte, não prova.",
          "Proponha o teste: holdout aleatório com cap de frequência, métrica primária = opt-out em 28 dias, secundárias = abertura, sessões, spend. Guard-rail = receita.",
          "Diga o tradeoff que o guia da Meta pede explicitamente: teste rápido e sujo (pré/pós com grupo de comparação) vs A/B limpo que demora 4 semanas.",
        ],
      },
    ],
    modelAnswer: [
      "VEREDITO — Sim, mas não pela razão que o time imagina. O opt-out não está 'subindo agora': ele deu um salto pontual de ~5 para 73 opt-outs/semana durante o burst da CMP-105 (20/abr a 08/mai) e depois estabilizou em ~15/semana. O dano foi feito em abril e é permanente, não progressivo.",
      "EVIDÊNCIA — A taxa de abertura confirma: 31-32% nas semanas anteriores ao burst, 23% durante, ~27% depois. O canal perdeu ~4 pontos e não recuperou. Usuários em faixas de frequência mais alta durante o burst desligaram em taxa maior.",
      "RESSALVA QUE EU Faço SEM SER PERGUNTADO — Isso é correlacional e tem causalidade reversa embutida: quem desliga passa a receber menos, então medir frequência na janela inteira inverte o sinal. Por isso medi a frequência SÓ na janela do burst e o opt-out SÓ depois dela.",
      "IMPLICAÇÃO DE PRODUTO — Não é 'mandar menos'. Growth_offer tem a pior abertura; billing e policy_alert tem a melhor. Um cap global de frequência corta o canal operacional junto e piora a experiência. O cap tem que ser por tipo, protegendo o transacional.",
      "TESTE — Holdout aleatório de 10% na próxima campanha com cap por tipo. Primária: opt-out acumulado em 28 dias. Secundárias: taxa de abertura, sessões, spend. Guard-rail: receita do segmento. Se leadership não puder esperar 4 semanas, começo com um pré/pós com grupo de comparação geográfico — mais rápido, menos limpo, e eu declaro essa limitação no report.",
    ],
    curveballs: [
      "'Mas o opt-out é só 1% da base, isso importa?' — opt-out é irreversível. Modele o custo acumulado: 15/semana x 52 semanas de canal perdido para sempre.",
      "'Não da para só mandar mais para compensar?' — mostre a curva de abertura caindo: mais volume no mesmo canal degradado tem retorno decrescente e acelera o opt-out.",
      "'Como você escolheria o cap de frequência?' — pela curva de opt-out por bucket de frequência: o ponto onde a taxa começa a acelerar.",
    ],
  },

  {
    id: "c3",
    title: "A educação por notificação gera adoção?",
    tagline: "Measurement e design de experimento — o eixo que a Meta mais cobra",
    level: "Difícil",
    minutes: 45,
    opener:
      "A campanha CMP-103 (Advantage+ Education Séries) manda notificações educativas. O time quer saber se ela realmente aumenta adoção ou se estamos só falando com quem já ia adotar. Como você mediria?",
    context: [
      "Não existe grupo de controle nos dados históricos. Isso é proposital.",
      "A pergunta tem duas partes: medir o que já aconteceu (imperfeito) e desenhar o que deveria acontecer (limpo).",
    ],
    phases: [
      {
        id: "p1",
        window: "0-6 min",
        title: "Definir a métrica de sucesso",
        ask: "Qual é a métrica primária? E as secundárias e o guard-rail?",
        coach: [
          "Primária tem que ser comportamento de negócio, não engajamento com a notificação. Abertura não é adoção.",
          "Proponha: usuários que passam a gastar (ou aumentam gasto) em até 28 dias após a exposição.",
          "Guard-rail: opt-out é receita total. Uma campanha que aumenta adoção e queima o canal não é um sucesso.",
        ],
      },
      {
        id: "p2",
        window: "6-16 min",
        title: "A leitura observacional (e por que ela mente)",
        ask: "Faça a comparação ingênua: expostos vs não expostos. Depois explique por que ela está errada.",
        coach: [
          "Viés de seleção: quem recebe educação provavelmente já era mais ativo, ou foi escolhido por um modelo de propensão.",
          "Rode a query, apresente o número é IMEDIATAMENTE diga por que você não confia nele. Isso é o que o eixo Analytical Thinking premia.",
        ],
        sql: `WITH exposed AS (
  SELECT DISTINCT user_id, MIN(DATE(sent_at)) AS first_exposure
  FROM notifications_sent
  WHERE campaign_id = 'CMP-103'
  GROUP BY user_id
),
spend_after AS (
  SELECT e.user_id, SUM(COALESCE(s.spend_usd, 0)) AS spend_28d
  FROM exposed e
  LEFT JOIN ad_spend s
         ON s.user_id = e.user_id
        AND s.spend_date >  e.first_exposure
        AND s.spend_date <= DATE(e.first_exposure, '+28 day')
  GROUP BY e.user_id
)
SELECT u.segment,
       COUNT(*) AS exposed_users,
       ROUND(AVG(sa.spend_28d), 2) AS avg_spend_28d
FROM spend_after sa
JOIN users u ON u.user_id = sa.user_id
GROUP BY u.segment
ORDER BY avg_spend_28d DESC;`,
      },
      {
        id: "p3",
        window: "16-26 min",
        title: "Reduzir o viés com o que você tem",
        ask: "Sem A/B, como você chega mais perto da verdade?",
        coach: [
          "Matching: compare expostos com não expostos semelhantes em segmento, país, gasto pré-período e nível de atividade.",
          "Diff-in-diff: compare a VARIAÇÃO de gasto (pre vs pos) entre os dois grupos, não o nível.",
          "Placebo test: rode a mesma análise numa janela em que a campanha não rodou. Se aparecer 'efeito', seu método está medindo viés.",
          "Diga qual você escolheria e por que — o guia pede tradeoff explícito entre velocidade e fidelidade.",
        ],
      },
      {
        id: "p4",
        window: "26-38 min",
        title: "Desenhar o teste limpo",
        ask: "Especifique o A/B: unidade, alocação, tamanho, duração, critério de decisão.",
        coach: [
          "Unidade de randomização = usuário (não notificação — senão o mesmo usuário cai nos dois braços).",
          "Holdout de 5-10%, estratificado por segmento e país para não desbalancear Enterprise.",
          "Duração: pelo menos um ciclo completo de compra + a janela de 28 dias da métrica. Fale de MDE: 'com N usuários e taxa base de X%, detecto um lift de Y pontos'.",
          "Critério de parada definido ANTES. Sem peeking.",
        ],
      },
      {
        id: "p5",
        window: "38-45 min",
        title: "AI-native: onde a IA entra",
        ask: "O guia pede que você mostre onde a IA acelera. Onde, especificamente?",
        coach: [
          "Gerar as variantes de copy e traduzi-las para 20 mercados — escala que você não teria manualmente.",
          "Segmentação: clusterizar contas por comportamento para personalizar o conteúdo educativo.",
          "Análise: pedir a IA para gerar o esqueleto da query de diff-in-diff é você revisar o grão e os filtros.",
          "E o limite: a decisão de qual métrica é primária, e se o resultado é confiável, é sua. Diga isso explicitamente.",
        ],
      },
    ],
    modelAnswer: [
      "MÉTRICA — Primária: proporção de contas expostas que adotam (primeiro gasto ou aumento de gasto) em 28 dias. Secundárias: abertura, sessões. Guard-rails: opt-out é receita total do segmento.",
      "LEITURA OBSERVACIONAL — Os expostos gastam mais, mas isso não prova nada: a campanha provavelmente foi direcionada a contas já mais engajadas. Apresento o número rotulado como 'correlacional, provavelmente enviesado para cima'.",
      "SEGUNDA MELHOR OPÇÃO — Diff-in-diff com matching por segmento, país e gasto pré-período, mais um placebo test numa janela sem campanha para estimar o tamanho do viés residual. Entrego isso em dias, não semanas.",
      "TESTE LIMPO — A/B randomizado por USUÁRIO, holdout de 10% estratificado por segmento e país, duração de um ciclo de compra + 28 dias, MDE e critério de parada definidos antes de começar.",
      "AI-NATIVE — IA para escalar copy e personalização por cluster e para acelerar o SQL; o julgamento sobre métrica primária, validade do desenho e leitura do resultado continua sendo meu. Eu válido todo output de IA rodando a query e conferindo o grão antes de usar o número.",
    ],
    curveballs: [
      "'O teste deu positivo mas não significante. O que você faz?' — não declare vitória. Verifique poder, tamanho de efeito observado, e decida se vale rodar mais tempo ou matar.",
      "'Leadership quer lançar para todos amanhã.' — proponha rollout escalonado mantendo um holdout de 5%: aprende e lança ao mesmo tempo.",
      "'Como você evita canibalização com a CMP-101?' — usuário pode estar exposto as duas; controle isso no desenho ou no modelo.",
    ],
  },

  {
    id: "c4",
    title: "Priorizar reativação de anunciantes",
    tagline: "Segmentação, priorização e tradeoff de recursos",
    level: "Padrão Meta",
    minutes: 45,
    opener:
      "Temos orçamento para reativar apenas uma fatia dos anunciantes que reduziram gasto. Como você escolhe quem, com que mensagem e por qual canal?",
    context: [
      "Recurso limitado é uma restrição real: você não pode recomendar 'fazer tudo'.",
      "A resposta boa combina tamanho da oportunidade, probabilidade de sucesso e custo de alcance.",
    ],
    phases: [
      {
        id: "p1",
        window: "0-8 min",
        title: "Definir 'dormente'",
        ask: "Quem conta como anunciante que precisa de reativação? Justifique o corte.",
        coach: [
          "Cuidado: ad_spend só tem linha em dias com gasto. Ausência de linha não é zero — é ausência. Diga isso.",
          "Proponha uma definição operacional: gastou nos 60 dias anteriores e não gastou nos últimos 30.",
          "Reconheça a arbitrariedade do corte e diga que testaria a sensibilidade a ele.",
        ],
        sql: `WITH prev AS (
  SELECT user_id, SUM(spend_usd) AS spend_prev
  FROM ad_spend
  WHERE spend_date >= '2025-05-01' AND spend_date < '2025-07-01'
  GROUP BY user_id
),
recent AS (
  SELECT user_id, SUM(spend_usd) AS spend_recent
  FROM ad_spend
  WHERE spend_date >= '2025-07-01'
  GROUP BY user_id
)
SELECT u.segment,
       COUNT(*) AS dormant_advertisers,
       ROUND(SUM(p.spend_prev), 2) AS spend_at_risk
FROM prev p
JOIN users u ON u.user_id = p.user_id
LEFT JOIN recent r ON r.user_id = p.user_id
WHERE r.user_id IS NULL AND u.is_advertiser = 1
GROUP BY u.segment
ORDER BY spend_at_risk DESC;`,
      },
      {
        id: "p2",
        window: "8-20 min",
        title: "Dimensionar a oportunidade",
        ask: "Quanto vale cada segmento e quantas contas tem? Onde está a receita em risco?",
        coach: [
          "Sempre traga as duas colunas: número de contas E valor. SMB tem volume, Enterprise tem valor.",
          "A recomendação muda completamente dependendo de qual você otimiza — explicite essa escolha.",
        ],
      },
      {
        id: "p3",
        window: "20-30 min",
        title: "Alcançabilidade",
        ask: "De nada adianta escolher um segmento que você não consegue alcançar. Quem ainda está opt-in?",
        coach: [
          "Cruze com notification_settings: quem desligou não é alcançável por aquele canal.",
          "Esse cruzamento é o insight não óbvio do case. Priorizar quem você não consegue falar e queimar orçamento.",
        ],
        sql: `SELECT u.segment,
       s.channel,
       SUM(CASE WHEN s.is_enabled = 1 THEN 1 ELSE 0 END) AS reachable,
       SUM(CASE WHEN s.is_enabled = 0 THEN 1 ELSE 0 END) AS unreachable,
       ROUND(100.0 * SUM(CASE WHEN s.is_enabled = 1 THEN 1 ELSE 0 END) / COUNT(*), 1) AS reachable_pct
FROM notification_settings s
JOIN users u ON u.user_id = s.user_id
WHERE u.is_advertiser = 1
GROUP BY u.segment, s.channel
ORDER BY u.segment, s.channel;`,
      },
      {
        id: "p4",
        window: "30-45 min",
        title: "Recomendar e defender",
        ask: "Escolha UM segmento e defenda. Qual mensagem, qual canal, como você mede.",
        coach: [
          "Estruture: oportunidade (valor) x probabilidade (alcançabilidade + histórico) / custo.",
          "Diga o que você NÃO vai fazer e por que. Priorizar é escolher o que fica de fora.",
          "Feche com o plano de medição e o holdout.",
        ],
      },
    ],
    modelAnswer: [
      "FRAMEWORK — Priorizo por valor em risco x alcançabilidade x custo de contato. Não pelo maior número de contas, e não pelo maior ticket isolado.",
      "ESCOLHA — Mid-Market alcançável por email. SMB tem mais contas mas ticket baixo é o custo por contato não se paga no volume disponível; Enterprise tem valor alto mas poucas contas e já tem gerente dedicado — notificação em massa é o canal errado para eles.",
      "MENSAGEM — Diagnóstica, não promocional. 'Sua performance caiu X% — veja o que mudou' converte melhor que oferta genérica, e growth_offer é justamente o tipo com pior taxa de abertura na base.",
      "CANAL — Email para o corpo da mensagem (não depende de app instalado e não sofre com o problema de push no Android), in_app como reforço para quem ainda abre o app.",
      "Medição — Holdout de 10%, primária = retomada de gasto em 28 dias, guard-rail = opt-out. Se o opt-out do braço tratado subir acima do controle, eu paro mesmo com lift positivo em receita.",
      "O QUE FICA DE FORA — Não vou mexer no SMB de cauda longa nesse ciclo; documento a decisão é o número que me faria mudar de ideia.",
    ],
    curveballs: [
      "'E se o CFO disser que Enterprise é a prioridade?' — mostre o número de contas alcançáveis é o custo marginal; proponha um plano de vendas em vez de campanha.",
      "'Como a IA muda esse plano?' — personalização de copy por conta em escala e priorização por modelo de propensão, com você validando a lista antes de disparar.",
      "'Quanto tempo até o resultado?' — 28 dias mais o ciclo de compra; ofereça um sinal antecipado (abertura e sessão em 7 dias) sabendo que é proxy.",
    ],
  },

  {
    id: "c5",
    title: "O número do dashboard não bate",
    tagline: "Forense de qualidade de dados sob pressão",
    level: "Aquecimento",
    minutes: 30,
    opener:
      "O dashboard de leadership mostra 32.395 notificações enviadas no trimestre. O time de Notifications diz que o número deles é menor. Quem está certo?",
    context: [
      "Case curto e cirúrgico. O objetivo é testar rigor, não criatividade.",
      "Toda diferença entre duas fontes cai em: grão diferente, filtro diferente, janela diferente, ou dado sujo.",
    ],
    phases: [
      {
        id: "p1",
        window: "0-5 min",
        title: "Enumerar as causas possiveis",
        ask: "Antes de rodar qualquer coisa, liste as hipóteses de divergência.",
        coach: [
          "Duplicatas na origem.",
          "Filtro diferente (eles contam só 'delivered'? só produção? excluem teste interno?).",
          "Janela de datas diferente ou fuso horário diferente.",
          "Definição diferente de 'enviada' (tentativa vs sucesso).",
          "Linhas inválidas (datas no futuro) inflando o total.",
        ],
      },
      {
        id: "p2",
        window: "5-20 min",
        title: "Reconciliar com números",
        ask: "Quantifique cada hipótese até a diferença fechar.",
        coach: [
          "Monte uma 'ponte': parte do número bruto e vai subtraindo cada ajuste até chegar no número limpo.",
          "Uma ponte de reconciliação é o artefato que encerra a discussão numa reunião.",
        ],
        sql: `SELECT 'A. total bruto'                       AS step, COUNT(*)                                        AS value FROM notifications_sent
UNION ALL SELECT 'B. (-) duplicatas',   -(COUNT(*) - COUNT(DISTINCT notification_id))                            FROM notifications_sent
UNION ALL SELECT 'C. (-) datas invalidas', -SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END)              FROM notifications_sent
UNION ALL SELECT 'D. (-) nao entregues',   -SUM(CASE WHEN delivery_status <> 'delivered' THEN 1 ELSE 0 END)      FROM notifications_sent
UNION ALL SELECT 'E. = base conciliada', (SELECT COUNT(DISTINCT notification_id) FROM notifications_sent WHERE sent_at <= '2025-08-01' AND delivery_status = 'delivered');`,
      },
      {
        id: "p3",
        window: "20-30 min",
        title: "Recomendar a definição",
        ask: "Qual número deveria ir para o dashboard, e o que você muda no processo?",
        coach: [
          "Recomende UMA definição canônica e escreva ela: 'notificações únicas, entregues, com timestamp válido, no fuso UTC'.",
          "Proponha o teste de qualidade automatizado no pipeline: contagem de duplicatas e de datas futuras como alerta diário.",
          "Feche com o lado humano: alinhe a definição com o time de Notifications antes de mudar o dashboard, senão você ganha a discussão e perde o parceiro.",
        ],
      },
    ],
    modelAnswer: [
      "Diagnóstico — As duas fontes estão 'certas' para definições diferentes. O dashboard conta linhas brutas; o time de Notifications conta entregas únicas. A ponte fecha a diferença em três ajustes: ~500 linhas duplicadas pelo pipeline, ~25 registros com timestamp no futuro, e ~2.300 não entregues (failed/bounced).",
      "RECOMENDAÇÃO DE DEFINIÇÃO — O dashboard de leadership deve mostrar notificações ÚNICAS e ENTREGUES, com timestamp válido, em UTC. Volume bruto é uma métrica de engenharia, não de negócio — se leadership vê volume bruto, ela toma decisão sobre um número que inclui falha de entrega.",
      "PROCESSO — Teste automático no pipeline: alerta diário se duplicatas passarem de 0,5% ou se aparecer qualquer sent_at no futuro. Isso teria pego o problema antes de virar reunião.",
      "LADO HUMANO — Antes de trocar o número do dashboard, alinho a definição com o time de Notifications e com o PM na mesma call. Mudar a métrica sem alinhar transforma um problema técnico em conflito político.",
    ],
    curveballs: [
      "'A diferença ainda não fecha 100%. E agora?' — nunca force. Reporte o residual, dimensione se é material, e diga o que investigaria em seguida.",
      "'Isso inválida as análises anteriores?' — depende de se o erro é proporcional entre grupos. Erro proporcional não muda ranking; erro concentrado num canal muda tudo.",
    ],
  },
];
