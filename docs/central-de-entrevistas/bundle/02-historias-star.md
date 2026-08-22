# Suas histórias STAR — análise do currículo

Este documento foi montado a partir dos seus dois currículos (a versão geral de
Nova York e a versão longa). Ele faz três coisas: lê o seu material com os olhos
do avaliador da Meta, transforma as linhas do currículo em histórias STAR
prontas, e diz honestamente onde estão os buracos.

> **Como usar:** os rascunhos abaixo são meus, montados a partir de bullets de
> currículo — eu não sei os detalhes. Onde escrevi `⟨confirmar⟩`, você precisa
> preencher com o que aconteceu de verdade. Uma história STAR com um detalhe
> inventado desmorona no primeiro follow-up, e o guia da Meta avisa que vai ter
> follow-up: *"Expect your ideas to be challenged."*

---

## Leitura rápida: o que você tem

### Três ativos que encaixam quase perfeitamente

**1. O teste de incrementalidade em CTV é a sua melhor história — de longe.**
Seis DMAs, geo-holdout, StackAdapt, +28pp de lift versus controle, e o resultado
virou o **padrão de avaliação** para canais emergentes. Isso é literalmente o que
a entrevista de Analysis pede: *"Builds measurement plans and experiments to test
the effectiveness of a marketing campaign."* E a parte de "virou o padrão" é uma
história de influência, não só de análise. Use ela nas duas entrevistas.

**2. Você já fez marketing em escala para donos de pequenos negócios.** Isso não
está óbvio no currículo e é o encaixe mais importante do loop inteiro. No
Santander você desenhou plano de incentivo mirando **donos de varejo** e cresceu
200% a receita desse grupo, e trabalhou o funil de aquisição de **maquininhas de
POS** (+20%). Vender maquininha para lojista é exatamente o mesmo problema que a
Meta tem: milhões de negócios pequenos, ticket baixo, sem toque humano, canal
próprio e mídia fazendo o trabalho todo. **Essa é a sua ponte para "Scaled
Business Growth", e você precisa dizê-la em voz alta** — senão o entrevistador
vai te ler como um marketer de DTC consumidor.

**3. Você já rodou o case da entrevista de SQL na vida real.** No Itaú você
entregou ~1 milhão de notificações personalizadas via Adobe Mobile Services. Na
SelectBlinds você construiu um **agente de detecção de anomalias em Google Ads
com Claude Code e BigQuery**. A entrevista de AI-Native SQL é: "as notificações
caíram, investigue, usando IA". Você tem as duas metades disso no currículo. Diga
isso na abertura da entrevista de SQL — muda a moldura de "candidato sendo
testado" para "profissional que já fez isso".

### Onde você é forte de um jeito raro

- **Analytics de verdade, não analytics de PowerPoint.** SAS, SQL, BigQuery,
  GA4, Adobe Analytics, DMP/CDP. Quinze anos disso. A maioria dos candidatos de
  marketing trava na entrevista de SQL; você não deveria.
- **Margem, não ROAS.** O framework de Shopping/PMax baseado em margem — sair de
  ROAS agregado para lucratividade por SKU, com 299% de ROAS alvo, 123% de
  breakeven, $458 de AOV, 5,6x LTV:CAC. Isso é raciocínio de árvore de métricas
  aplicado a dinheiro real. É a sua credencial de "Data-Driven Prioritization".
- **Cross-funcional para valer.** Marketing, Finance, Merchandising, Product,
  Technology, agências, e em dois países. A entrevista da Victoria é exatamente
  sobre isso.
- **Você é o cliente da Meta.** Você gerencia mídia paga em Meta, TikTok, Google
  para um negócio de $140M+. Você sabe onde a ferramenta deles atrita. Isso é um
  ativo que pouquíssimos candidatos têm — use com cuidado (crítica construtiva,
  não reclamação).

### Três riscos de posicionamento

| Risco | Como o entrevistador pode ler | O que você diz |
|---|---|---|
| **DTC/consumidor, não B2B** | "Ele vende persiana para consumidor final, não programa para milhões de negócios" | Puxe Santander (POS, incentivo a lojistas), MUBB (consultoria a SMBs em dois países) e Simplex (clientes enterprise multi-mercado). Você trabalhou **os dois lados** do balcão |
| **Escala medida em dólares, não em número de negócios** | "$140M é grande, mas não é 'milhões de negócios'" | Reenquadre escala como **automação e alcance sem toque humano**: 1M de notificações personalizadas, agentes rodando sozinhos, campanhas multi-mercado. Escala é o custo marginal, não o orçamento |
| **Muito hands-on, pouco "programa"** | "Ele otimiza campanha, não desenha programa" | O framework de margem e o padrão de incrementalidade **são programas** — você mudou como a empresa decide, não só o que ela gasta. Conte assim |

### Dois buracos que você precisa tapar antes de segunda

1. **Nenhuma história de fracasso ou resultado misto.** Currículo não tem — é a
   natureza do documento. Mas a Victoria vai perguntar, porque "Resilience &
   Adaptability" é critério avaliado. Ver a história 04 abaixo.
2. **Nenhuma história de "a IA errou e meu julgamento corrigiu".** Você tem muita
   história de IA funcionando. Precisa de uma do outro lado, e o guia pede ela
   com todas as letras. Ver a história 07 — e a boa notícia é que o seu agente de
   detecção de anomalias quase certamente já te deu essa história.

---

## As 8 histórias

### 01 · Impacto ponta a ponta → **Teste de incrementalidade em CTV**

*Serve para: Execution (impacto e ownership) · Analysis (design de experimento) · Ideation (como você prova uma ideia)*

- **S** — A SelectBlinds avaliava canais emergentes por ROAS de plataforma, o que
  não distingue venda incremental de venda que aconteceria de qualquer jeito. CTV
  era um canal que ⟨confirmar: alguém queria testar / você propôs / o orçamento
  estava sob questionamento⟩.
- **T** — Eu precisava responder se CTV gerava demanda nova, e fazer isso de um
  jeito que a Finance aceitasse como prova.
- **A**
  - Desenhei um teste geográfico com seis DMAs, pareando mercados por ⟨confirmar:
    receita histórica? demografia? sazonalidade?⟩ para ter grupos comparáveis.
  - Escolhi geo-holdout em vez de A/B por usuário porque CTV não permite
    randomização individual — o sinal derrama dentro da casa.
  - Rodei com a StackAdapt por ⟨confirmar: quantas semanas⟩ e defini antes o que
    contaria como sucesso.
  - Levei o resultado para Marketing e Finance e propus que incrementalidade
    virasse o critério padrão de canal novo, não uma exceção desse teste.
- **R** — +28 pontos percentuais de lift versus controle, e **o método virou o
  padrão de avaliação de canais emergentes na empresa**. ⟨confirmar: houve
  decisão de orçamento em cima disso? quanto foi realocado?⟩

> **Por que essa história é forte:** ela tem as quatro coisas que a Meta procura
> numa história só — você achou a pergunta certa, escolheu o desenho certo pela
> razão certa, teve um número, e mudou como a organização decide. Se você só
> tiver tempo de polir uma, é essa.

---

### 02 · Influenciar sem autoridade → **De ROAS agregado para margem por SKU**

*Serve para: Execution (drive & collaboration) · Analysis (quebrar métrica)*

- **S** — A mídia era otimizada por ROAS agregado. Isso premia SKU de alto preço
  e baixa margem e esconde produto que dá lucro de verdade.
- **T** — Mudar o critério de otimização exigia Finance abrir dado de margem e
  Merchandising concordar com as implicações — nenhum dos dois se reportava a mim.
- **A**
  - Quantifiquei o problema antes de pedir qualquer coisa: mostrei o gap de
    **$1,63M de margem bruta** entre regimes promocionais.
  - Traduzi para a linguagem de cada mesa — para Finance, contribuição; para
    Merchandising, mix de produto; para Marketing, lance e oferta.
  - Construí o framework com números que qualquer um pode auditar: ROAS alvo de
    299%, breakeven de 123%, AOV de $458, LTV:CAC de 5,6x.
  - ⟨confirmar: como você venceu a resistência? teve alguém contra? o que virou a
    chave — um piloto, um número, um aliado?⟩ **Esta é a parte que o entrevistador
    mais quer ouvir e é a que o currículo não conta.**
- **R** — Otimização passou a rodar em lucratividade por SKU. ⟨confirmar: impacto
  em margem depois da mudança⟩

---

### 03 · Discordância → ⟨escolher⟩

*Serve para: Execution (drive & collaboration, resilience)*

Três candidatas no seu material. Escolha a que teve **conflito real**, não a mais
bonita:

- A investigação de **cookie-stuffing e pixel double-fire** em afiliados. Você
  provou que comissão estava sendo mal atribuída — ou seja, você disse a um
  parceiro que ele estava cobrando o que não era dele. Isso é conflito de verdade,
  com dinheiro no meio, e mostra rigor analítico que a Meta valoriza. **Minha
  aposta é essa.**
- A mudança de ROAS para margem, se alguém defendeu o modelo antigo.
- Algo do Santander ou Itaú com a agência de mídia.

Estrutura, seja qual for: qual era a posição do outro lado **dito de forma justa**
(se você caricaturar o oponente, perde pontos), o que você trouxe de dado, e como
terminou. Se você mudou de opinião em algum ponto, **diga** — vale mais que ganhar.

---

### 04 · Resultado misto ou fracasso → **A migração ATG → Shopify**

*Serve para: Execution (resilience & adaptability)*

Esta é a única do currículo que já vem com dificuldade embutida, e ela é honesta:
**~25% do sinal de Google Ads foi perdido no replatform e você recuperou.**
Perder um quarto do sinal de conversão de um negócio de $140M é uma crise de
verdade.

- **S** — Migração de ATG para Shopify, com paid search, afiliados, lifecycle,
  GA4 e BigQuery dependendo de rastreamento que ia quebrar no cutover.
- **T** — Manter a medição de pé durante a troca, e ⟨confirmar: você previu a
  perda ou ela te pegou de surpresa? A resposta honesta é mais forte que a
  conveniente⟩.
- **A** — ⟨confirmar a sequência: como você detectou? em quanto tempo? o que
  priorizou primeiro? o que você deixou quebrado de propósito para consertar o
  que importava?⟩
- **R** — ~25% do sinal perdido recuperado, continuidade mantida nos canais.
- **O aprendizado** — é aqui que a história ganha ou perde. Algo como: *"o que eu
  faria diferente é ter tratado a medição como dependência de lançamento desde o
  início, não como algo a validar depois do cutover."*

> Se essa história for confortável demais (você resolveu tudo, herói no fim),
> **procure outra**. Um fracasso que termina bem demais soa ensaiado. Pense em
> uma campanha que não performou, um teste que deu nulo, uma contratação de
> fornecedor que deu errado. O guia pede resiliência, não invencibilidade.

---

### 05 · Ambiguidade → **Simplex, clientes enterprise**

*Serve para: Execution (resilience) · Ideation (estruturar do zero)*

Vivo, Carrefour, JBS, Bunge, Banco BV, Renner — multi-produto, multi-mercado.
Escolha **um** cliente que chegou com um objetivo sem caminho definido, e conte
como você estruturou. ⟨confirmar qual e o que aconteceu⟩

Alternativa mais forte, se tiver material: o próprio **framework de agentes com
Claude Enterprise**. Ninguém te pediu 13 agentes; você definiu o problema, o
escopo e o critério de sucesso sozinho. Isso é ambiguidade **e** é AI-native.

---

### 06 · IA acelerando o trabalho → **O framework de 13 agentes**

*Serve para: Execution (AI-driven impact) · Ideation (IA em escala) · SQL (postura)*

- **S** — ⟨confirmar: o que existia antes? Alguém montava o brief executivo à mão?
  Quanto tempo levava?⟩ **Sem o "antes", o número não tem régua.**
- **T** — Dar ao CMO e à liderança visibilidade diária sem consumir um analista.
- **A** — Framework multi-agente no Claude Enterprise, 13 agentes especializados,
  automações em n8n, entregando brief executivo matinal, relatório de fechamento
  do dia e monitoramento de performance. Em paralelo, o agente de detecção de
  anomalias em Google Ads com Claude Code e BigQuery, e o design document da API
  do Google Ads para aprovação do developer token.
- **R** — ⟨confirmar: horas economizadas por semana? decisões que passaram a
  acontecer no mesmo dia em vez de na semana seguinte? alguma anomalia pega pelo
  agente que teria custado dinheiro?⟩

> **O detalhe que vale ouro:** se o agente de anomalia já pegou um problema real
> antes de um humano perceber, esse é o número da história. "O agente detectou X
> numa terça de manhã; sem ele a gente teria visto no relatório de sexta" é
> concreto de um jeito que "aumentou a produtividade" nunca é.

---

### 07 · IA que você **não** confiou → **a história que você precisa construir**

*Serve para: Execution (é critério avaliado e citado literalmente no guia)*

O guia diz: *"Evaluating when to trust AI output versus when your own judgment
needs to lead."* Quase nenhum candidato prepara isso.

Você quase certamente já tem essa história e não a reconheceu como história. Três
lugares para procurar, em ordem de probabilidade:

1. **Falso positivo do agente de anomalia.** Todo detector de anomalia gera
   alarme falso — sazonalidade, feriado, mudança de tracking, atualização de feed.
   A primeira vez que ele apontou uma "queda" que era artefato e você não puxou o
   freio de mão: essa é a história. Ela é ainda melhor porque é **exatamente** o
   que a entrevista de SQL vai testar (partição vazia parece uma queda).
2. **Conteúdo ou segmentação gerada por IA** que você vetou antes de publicar —
   tom errado, oferta errada, público errado.
3. **Uma análise que a IA produziu com aparência boa e lógica errada** — um join
   que inflou número, uma correlação que virou causalidade.

Estrutura da resposta:

> "O agente sinalizou X. A recomendação implícita era Y. Eu não segui, porque
> ⟨o que você viu que ele não via — contexto de negócio, calendário, uma mudança
> de tracking⟩. Verifiquei ⟨como⟩ e confirmei que era artefato. O que eu mudei
> depois foi ⟨a regra, o guardrail, o processo de revisão⟩ — porque em escala o
> problema não é o agente errar uma vez, é ninguém estar checando."

Esse fechamento — *o que eu mudei no processo* — é o que separa "eu sou
cuidadoso" de "eu penso em sistemas". Vale a entrevista inteira.

---

### 08 · Comunicar para públicos diferentes → **Professor visitante + o brief do CMO**

*Serve para: Execution (communication) · todas as outras, indiretamente*

Você tem uma combinação incomum: foi **professor visitante de web analytics para
executivos** e hoje entrega brief diário para o CMO. São os dois extremos do
mesmo músculo — traduzir complexidade técnica para quem decide.

Conte uma situação específica: a mesma análise indo para engenharia e para
liderança. ⟨confirmar qual⟩ O ponto da história não é "eu simplifico", é **o que
você corta e o que você se recusa a cortar**. Liderança recebe a decisão e a
ressalva; engenharia recebe o método. A verdade não muda; a superfície muda.

---

## Onde cada história entra

| História | Execution | Analysis | SQL | Ideation |
|---|:--:|:--:|:--:|:--:|
| 01 CTV incrementalidade | ●●● | ●●● | ● | ●● |
| 02 Margem por SKU | ●●● | ●●● | ●● | ●● |
| 03 Fraude em afiliados | ●● | ●● | ●●● | — |
| 04 Replatform Shopify | ●●● | ● | ●● | — |
| 05 Ambiguidade | ●● | ● | — | ●● |
| 06 13 agentes | ●●● | — | ●● | ●●● |
| 07 IA que errou | ●●● | ● | ●●● | ●● |
| 08 Públicos diferentes | ●● | ● | ● | — |

Repare que **01, 02 e 07 aparecem em três das quatro colunas**. São as três para
ensaiar até sair sem esforço.

---

## "Por que essa vaga?" — montada com o seu material

Sessenta segundos, encaixando nos quatro movimentos que o próprio time descreve:

> "Three things pulled me here. First, this is the work I already do, one level
> up in scale: at SelectBlinds I own growth for a $140M DTC business, and the
> part I like most isn't running campaigns — it's building the framework that
> decides where the money goes. Moving optimization from blended ROAS to
> SKU-level margin, or making geo-incrementality the standard for evaluating new
> channels, those changed how the company decides, not just what it spends. That
> operationalizing step is literally in this team's description.
>
> Second, I've worked the small-business side of this before. At Santander I ran
> acquisition for POS machines and designed the incentive program for retail
> owners — that's marketing to small business owners at volume, no human touch,
> and it's the same problem Meta has, just at a different order of magnitude.
>
> Third — and I'll be direct — I'm on the other side of this product today. I
> spend against Meta for a mid-market advertiser, so I know where the journey
> works and where it doesn't. ⟨sua observação concreta e construtiva aqui⟩
>
> And the AI-native part isn't new to me — I've built agent workflows that
> deliver executive reporting and anomaly detection in production. I've also
> learned where not to trust them, which I think matters more at your scale
> than at mine."

⟨Escreva a sua observação concreta sobre o produto. Ela deve ser específica e
construtiva. É a frase que vai fazer você ser lembrado — e a única do parágrafo
com risco de sair errado, então prepare-a por escrito.⟩

---

## Números para ter na ponta da língua

Não recite todos. Tenha-os disponíveis para quando o entrevistador puxar detalhe.

| Contexto | Número |
|---|---|
| SelectBlinds — negócio | $140M+ DTC, orçamento de mídia de sete dígitos |
| SelectBlinds — margem | Gap de $1,63M entre regimes promocionais |
| SelectBlinds — framework | 299% ROAS alvo · 123% breakeven · $458 AOV · 5,6x LTV:CAC |
| SelectBlinds — CTV | 6 DMAs, **+28pp de lift** |
| SelectBlinds — replatform | ~25% do sinal de Google Ads recuperado |
| SelectBlinds — email | Stream de ~$8M/ano migrado para Klaviyo |
| Santander | Time de 6 + agência · R$10M+/ano · +25% aquisição · +58% usuários pagos · +200% receita de clientes-chave · +20% no funil de POS |
| Itaú | 4x vendas de cartão em 6 meses · +73% signups via busca (YoY) · +47% em 3 meses · +37% conversão de abertura de conta · ~1M notificações personalizadas |
| MUBB | +240% de tráfego · 20+ iniciativas em um ano |
| Marketdata | Time de 6 treinado em SAS |

---

## Checklist até sexta

- [ ] Preencher todos os `⟨confirmar⟩` das histórias 01, 02 e 06
- [ ] Escolher e escrever a história 03 (discordância)
- [ ] Decidir se a 04 é o replatform ou um fracasso mais desconfortável
- [ ] **Construir a história 07** — é a de maior retorno e a única que não existe ainda
- [ ] Escrever a observação concreta sobre o produto da Meta para o "por que essa vaga"
- [ ] Contar 01, 02, 04 e 07 em voz alta, cronometradas em **90 segundos**
- [ ] Gravar a 01 e assistir. É a que você mais vai usar

---

> **Nota:** este documento tem detalhes da sua carreira e uma leitura franca dos
> seus pontos fracos. Ele está num repositório do GitHub — se o repositório for
> público, considere movê-lo para um privado ou deixá-lo só local.
