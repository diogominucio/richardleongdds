export interface Flashcard {
  id: string;
  tag: string;
  front: string;
  back: string;
}

export const FLASHCARDS: Flashcard[] = [
  {
    id: "f01",
    tag: "Ordem",
    front: "Qual a ordem LÓGICA de execução de uma query?",
    back: "FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.",
  },
  {
    id: "f02",
    tag: "Ordem",
    front: "Por que o alias do SELECT não funciona no WHERE, mas funciona no ORDER BY?",
    back: "O SELECT roda na etapa 5 e o WHERE na 2 — o alias ainda não existe. O ORDER BY roda na 7, depois do SELECT.",
  },
  {
    id: "f03",
    tag: "Agregação",
    front: "COUNT(*) vs COUNT(coluna) vs COUNT(DISTINCT coluna)",
    back: "COUNT(*) conta linhas. COUNT(coluna) conta linhas onde a coluna não é NULL. COUNT(DISTINCT) conta valores únicos.",
  },
  {
    id: "f04",
    tag: "Agregação",
    front: "Como transformar linhas em colunas sem JOIN?",
    back: "Agregação condicional: SUM(CASE WHEN cond THEN 1 ELSE 0 END) — ou MAX(CASE ...) quando você quer um flag 0/1 por grupo.",
  },
  {
    id: "f05",
    tag: "Agregação",
    front: "Por que 100 * a / b pode dar zero?",
    back: "Divisão inteira trunca. Use 100.0 * a / b. Se der exatamente 0 ou 1, suspeite disso antes de qualquer explicação de negócio.",
  },
  {
    id: "f06",
    tag: "Joins",
    front: "O que é fan-out é como evitar?",
    back: "JOIN 1-para-N multiplica as linhas da esquerda e infla qualquer SUM. Evite agregando cada tabela no seu grão (em CTEs) antes de juntar.",
  },
  {
    id: "f07",
    tag: "Joins",
    front: "Condição do lado direito de um LEFT JOIN: ON ou WHERE?",
    back: "No ON. Se for para o WHERE, as linhas sem correspondência (com NULL) são eliminadas e o LEFT JOIN vira INNER.",
  },
  {
    id: "f08",
    tag: "Joins",
    front: "Como escrever 'quem NÃO fez X'?",
    back: "Anti-join: LEFT JOIN + WHERE direita IS NULL, ou NOT EXISTS. NOT IN é perigoso: com um único NULL na subquery o resultado vira vazio.",
  },
  {
    id: "f09",
    tag: "Window",
    front: "Anatomia de uma window function",
    back: "FUNÇÃO() OVER (PARTITION BY quem ORDER BY quando ROWS BETWEEN frame). Calcula sobre um conjunto sem colapsar as linhas.",
  },
  {
    id: "f10",
    tag: "Window",
    front: "Como pegar 1 linha por chave (deduplicar)?",
    back: "ROW_NUMBER() OVER (PARTITION BY chave ORDER BY critério) e filtre = 1. O ORDER BY decide qual versão vence.",
  },
  {
    id: "f11",
    tag: "Window",
    front: "Média móvel de 7 dias",
    back: "AVG(x) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). Serve para matar sazonalidade semanal.",
  },
  {
    id: "f12",
    tag: "Window",
    front: "Share do total sem subquery",
    back: "100.0 * COUNT(*) / SUM(COUNT(*)) OVER () — a window roda depois do GROUP BY, então agregada dentro de window é válida.",
  },
  {
    id: "f13",
    tag: "Window",
    front: "Variação vs período anterior",
    back: "LAG(x) OVER (ORDER BY d). Para o próximo, LEAD. Para acumulado, SUM(x) OVER (ORDER BY d).",
  },
  {
    id: "f14",
    tag: "Window",
    front: "Top N por grupo",
    back: "Agregue -> ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY métrica DESC) -> filtre rn <= N. Use RANK se empates devem ocupar a mesma posição.",
  },
  {
    id: "f15",
    tag: "Qualidade",
    front: "Checklist de sanity check em 7 itens",
    back: "Volume por dia; duplicatas; NULLs; cardinalidade e casing; range de datas (e datas no futuro); FK órfã; valores impossíveis (negativos, outliers).",
  },
  {
    id: "f16",
    tag: "Qualidade",
    front: "Como detectar duplicata em 1 query?",
    back: "COUNT(*) - COUNT(DISTINCT chave). Se for maior que zero, deduplique com ROW_NUMBER antes de calcular qualquer taxa.",
  },
  {
    id: "f17",
    tag: "Qualidade",
    front: "Ausência de linha é igual a zero?",
    back: "Não. Em ad_spend, dia sem gasto simplesmente não existe. Para reportar zeros você precisa gerar o calendário e fazer LEFT JOIN.",
  },
  {
    id: "f18",
    tag: "Diagnóstico",
    front: "As 4 caixas de uma queda de métrica",
    back: "Artefato (pipeline/logging), Mix (composição mudou), Comportamento (usuário mudou), Externo (feriado, regulação, mercado). Cheque artefato primeiro.",
  },
  {
    id: "f19",
    tag: "Diagnóstico",
    front: "Degrau vs rampa: o que cada um sugere?",
    back: "Degrau limpo de um dia para o outro = deploy, pipeline ou mudança de definição. Rampa = comportamento humano.",
  },
  {
    id: "f20",
    tag: "Diagnóstico",
    front: "Como decompor volume?",
    back: "Volume = usuários alcançados x envios por usuário. Alcance estável + frequência caindo = paramos de mandar. Alcance caindo = perdemos usuários.",
  },
  {
    id: "f21",
    tag: "Diagnóstico",
    front: "Ordenar por delta absoluto ou por variação %?",
    back: "Delta absoluto. Um segmento que caiu 90% com 200 envios não explica uma queda de 40 mil.",
  },
  {
    id: "f22",
    tag: "Funil",
    front: "Taxa de abertura: sobre enviadas ou entregues?",
    back: "Sobre ENTREGUES para isolar comportamento. Sobre enviadas você mistura problema de entrega com problema de conteúdo.",
  },
  {
    id: "f23",
    tag: "Funil",
    front: "Como evitar divisão por zero?",
    back: "NULLIF(denominador, 0). O resultado vira NULL em vez de estourar erro.",
  },
  {
    id: "f24",
    tag: "Datas",
    front: "Truncar para dia, semana e mês",
    back: "SQLite: DATE(x), STRFTIME('%Y-%W', x), STRFTIME('%Y-%m', x). Postgres/Presto: DATE_TRUNC('day'|'week'|'month', x).",
  },
  {
    id: "f25",
    tag: "Datas",
    front: "Erro clássico ao comparar períodos",
    back: "Janelas de tamanhos diferentes. Fixe o mesmo número de dias, normalize por dia, e observe o número de fins de semana em cada janela.",
  },
  {
    id: "f26",
    tag: "Experimento",
    front: "Qual a unidade de randomização numa campanha de notificação?",
    back: "O usuário. Randomizar por notificação coloca a mesma pessoa nos dois braços e contamina o teste.",
  },
  {
    id: "f27",
    tag: "Experimento",
    front: "O que é um guard-rail metric?",
    back: "Métrica que você não aceita piorar, mesmo com lift na primária. Em notificações: opt-out é receita. Defina antes de começar.",
  },
  {
    id: "f28",
    tag: "Experimento",
    front: "Sem A/B, como chegar perto de causalidade?",
    back: "Matching por características observáveis + diff-in-diff na variação (não no nível) + placebo test numa janela sem campanha para estimar o viés residual.",
  },
  {
    id: "f29",
    tag: "AI",
    front: "Regra número 1 do uso de IA na entrevista",
    back: "Você é responsável pelo código dela. Se não consegue explicar uma linha, apague essa linha. Rode, confira contra um COUNT simples, e narre que está validando.",
  },
  {
    id: "f30",
    tag: "AI",
    front: "Qual a alucinação mais comum de LLM em SQL?",
    back: "Inventar uma coluna plausível (opened_at, is_deleted, event_date). Solução: colar o schema logo no primeiro prompt, com os avisos de armadilha.",
  },
  {
    id: "f31",
    tag: "AI",
    front: "Como pedir debug sem perder o controle do código?",
    back: "Não peça reescrita completa. Diga o que esperava, o que veio, e peça a LINHA específica que causa a divergência.",
  },
  {
    id: "f32",
    tag: "Comunicação",
    front: "A estrutura de fechamento em 5 blocos",
    back: "Headline com número -> Causa decomposta e quantificada -> Impacto de negócio -> 2-3 recomendações com dono -> Riscos e próximos passos.",
  },
  {
    id: "f33",
    tag: "Comunicação",
    front: "Como terminar a resposta?",
    back: "Com uma pergunta de priorização para o PM, não com 'é isso'. Ex.: 'prefere que eu ataque o bug ou a frequência primeiro?'",
  },
  {
    id: "f34",
    tag: "Performance",
    front: "Por que DATE(sent_at) = '2025-06-10' é ruim no filtro?",
    back: "Função aplicada na coluna impede o uso do índice. Prefira sent_at >= '2025-06-10' AND sent_at < '2025-06-11'.",
  },
  {
    id: "f35",
    tag: "AI",
    front: "Modelo rápido ou modelo de raciocínio?",
    back: "Rápido para trabalho mecânico (escrever SQL que você já descreveu, sintaxe, dialeto, polir texto). De raciocínio para decisão (plano de análise, auditar query complexa, ordenar cortes, atacar a própria conclusão).",
  },
  {
    id: "f36",
    tag: "AI",
    front: "Quando escalar para um modelo mais forte?",
    back: "Quando o rápido errar duas vezes seguidas, ou quando a pergunta for de desenho e não de sintaxe. Comece sempre no rápido — e narre a troca em voz alta.",
  },
  {
    id: "f37",
    tag: "AI",
    front: "O que viaja quando você troca de modelo no CoderPad?",
    back: "Tudo que está escrito no arquivo — o assistente lê o pad. O que não viaja é o que só existiu no chat, principalmente a saída das queries, que vive no painel de execução. Cole as linhas-chave de cada resultado no arquivo como comentário.",
  },
];
