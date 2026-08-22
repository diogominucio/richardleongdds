# Analysis — Blair B. · Seg 24/ago, 13:00

> *"Conducting exploratory analyses, measurement/test design and data driven
> decision making."*

Quatro critérios: quebrar problema/métrica, priorização com dados, design de
experimento, comunicação. Note que **dois dos quatro são sobre estrutura**, não
sobre estatística.

Tem CoderPad marcado nesta entrevista. Pode ser só um bloco de notas
compartilhado — use como rascunho visível da sua árvore de métricas. Escrever a
estrutura enquanto fala ajuda muito o entrevistador a te seguir.

---

## O framework: 6 passos, sempre a mesma ordem

Decore a ordem, não as palavras. Ela funciona para qualquer case dessa entrevista.

### 1. Clarificar (60–90 seg)
Duas ou três perguntas, não dez. As que mais rendem:
- *"What's the business goal behind this — revenue, adoption, retention?"*
- *"Which audience are we talking about: advertisers, non-advertisers, developers?"*
- *"Is this a diagnosis question ('why did X happen') or a decision question
  ('should we do Y')?"* — isso muda tudo, e raramente é dito.

### 2. Estruturar em voz alta (60 seg)
> "Let me lay out how I'd break this down, then go deep on whichever branch you
> think is most useful."

Peça um minuto se precisar. O guia autoriza: *"feel free to ask for a minute."*
Um silêncio de 45 segundos para estruturar é muito melhor que 45 segundos de
raciocínio desorganizado.

### 3. Árvore de métricas
Sempre **multiplicativa**, nunca uma lista. Lista é o que candidato mediano faz;
árvore multiplicativa permite quantificar e priorizar.

### 4. Priorizar com dados
Diga em voz alta o dado que faria você escolher um ramo:
> "I'd size each branch first — if activation is 60% and second-campaign rate is
> 20%, the second branch holds 4x the upside and I'd start there."

### 5. Desenhar a medição
Hipótese → unidade de aleatorização → métrica primária → guardrails → tamanho
de amostra → duração → critério de decisão.

### 6. Recomendar
Ação, condição, e o que faria você mudar de ideia.

---

## Árvore de métricas: como montar

A regra: cada nível **multiplica** para chegar no de cima.

```
Receita de anunciantes na região
  = Nº de negócios elegíveis
  × % que cria conta de anúncios                 (aquisição)
  × % que completa a 1ª campanha                 (ativação)
  × % que volta para a 2ª campanha               (retenção inicial)
  × Nº de campanhas por anunciante retido        (frequência)
  × Gasto médio por campanha                     (monetização)
```

Isso te dá três coisas de graça:
1. **Onde olhar** — o ramo com maior queda relativa.
2. **Quanto vale** — mexer 1pp em cada ramo tem impactos muito diferentes.
3. **Um vocabulário compartilhado** com o entrevistador para o resto da conversa.

Frase que usa isso bem:
> "Improving activation from 60 to 65 percent moves the same top-line number as
> improving second-campaign rate from 20 to 22 — but the second one is a
> five-point lift versus a two-point lift on a much smaller base, so I'd want to
> know which is cheaper to move before choosing."

### Regras rápidas de métrica

- **Taxa em vez de contagem** quando a base muda (senão você mede crescimento da base).
- **Toda métrica precisa de janela.** "Retenção" não significa nada; "% que cria
  a 2ª campanha em 28 dias" significa.
- **Coorte em vez de snapshot** para qualquer coisa de ciclo de vida. Métrica
  agregada esconde mistura de coortes (o paradoxo de Simpson mora aqui).
- **Uma métrica primária, várias de guardrail.** Se você tem duas primárias, não
  tem nenhuma.

---

## Design de experimento — o esqueleto que você deve conseguir recitar

| Elemento | Pergunta que responde | Erro comum |
|---|---|---|
| Hipótese | O que eu acredito e por quê | Vaga demais para ser falsa |
| Unidade de aleatorização | Usuário? conta? mercado? | Randomizar por usuário quando o efeito derrama entre usuários |
| Métrica primária | Como decido | Escolher uma métrica que não move em 2 semanas |
| Guardrails | O que não pode piorar | Não ter nenhum |
| Tamanho de amostra | Consigo detectar o efeito que me interessa? | Rodar sem saber o MDE |
| Duração | Cobre o ciclo natural do comportamento? | 3 dias para um comportamento mensal |
| Critério de decisão | O que faço com cada resultado | "Vamos ver o que dá" |

**MDE (minimum detectable effect)** é a pergunta mais importante e a mais
esquecida. Roteiro:

> "Before running it, I'd ask what lift would actually be worth shipping. If the
> program only pays for itself at a 3% lift, and my sample only powers me to
> detect 8%, the test can't answer the question and I shouldn't run it as
> designed — I'd either expand the population, extend the duration, or pick a
> more sensitive intermediate metric."

### Quando **não** dá para fazer A/B — e o que fazer no lugar

Muito relevante para SBG, porque marketing raramente permite A/B limpo:

| Situação | Alternativa |
|---|---|
| Campanha de mídia num país inteiro | **Geo holdout**: mercados pareados, uns recebem, outros não |
| Não dá para segurar ninguém | **Switchback**: liga e desliga em janelas de tempo |
| Já lançou, sem controle | **Diff-in-diff** contra segmento não exposto e comparável |
| Poucas unidades (10 mercados) | **Synthetic control** |
| Efeito derrama entre usuários | Randomizar em **cluster** (mercado, agência, vertical) |

O guia menciona esse trade-off literalmente: *"Effectiveness trades off between
getting to market quickly and gathering high fidelity test results."* Dizer que
você escolheria um geo holdout de 2 semanas em vez de um A/B perfeito de 8
semanas — **e explicar por quê** — é exatamente a resposta que eles querem.

---

## Case trabalhado

Cubra a resposta e tente 30 minutos sozinho antes de ler.

> **"Muitos negócios criam a primeira campanha de anúncios e nunca voltam para a
> segunda. Você é o marketer de Scaled Business Growth. Como você aborda isso?"**

<details>
<summary>Resposta modelo (abra depois de tentar)</summary>

**Clarificar.** "Antes de estruturar: o objetivo é receita ou número de
anunciantes ativos? São muito diferentes — recuperar SMBs de ticket baixo em
escala é uma coisa, recuperar anunciantes médios é outra. E estamos falando de
todos os mercados ou de um específico? Vou assumir receita, globalmente, e me
concentrar em SMB, mas me corrija."

**Estruturar.** "Quebro em três perguntas: (1) qual o tamanho real do problema,
(2) *quem* não volta e *por quê*, (3) o que dá para fazer por marketing em
escala — e como eu provo que funcionou."

**Tamanho.** "Começo com a árvore: elegíveis × ativa conta × completa 1ª campanha
× volta para a 2ª em 28 dias × campanhas por retido × gasto médio. Quero a taxa
de 2ª campanha por coorte mensal, não agregada — se ela está caindo ao longo do
tempo, é um problema de produto ou de mix de aquisição, não de marketing. E quero
o valor em jogo: se a taxa é 20% e 1pp vale X, sei quanto posso gastar."

**Segmentar (é aqui que se ganha a entrevista).** "Não trato 'quem não volta'
como um grupo. Corto por:
- **Resultado da 1ª campanha** — quem teve resultado ruim não volta por um motivo,
  quem teve resultado bom e não voltou é um problema completamente diferente e
  muito mais barato de resolver;
- **Onde parou** — nunca terminou o setup, terminou e não gastou, gastou e parou;
- **Vertical e ticket** — e-commerce sazonal versus serviço local não se comportam igual;
- **Origem** — self-serve, parceiro, agência;
- **Tempo desde a última campanha** — 7 dias é reengajamento, 90 dias é reaquisição.

Minha hipótese principal: os dois maiores grupos são 'teve resultado ruim e
desistiu' e 'teve resultado bom mas não tem o hábito nem o gatilho para voltar'.
O segundo é o alvo natural de marketing em escala, porque a barreira é atenção e
oportunidade, não valor do produto."

**Priorizar.** "Priorizo por tamanho × probabilidade de mover × custo de alcançar.
O segmento 'bom resultado, não voltou' provavelmente ganha nos três: base grande,
já provou que o produto funciona para ele, e é alcançável por canais próprios —
email, in-product, notificação — que custam quase nada em escala."

**Intervenção.** "Programa de reengajamento disparado por gatilho, não por
calendário: quando a campanha do negócio termina com resultado acima de um limiar,
ele recebe em 48h um resumo do que aconteceu, traduzido em linguagem de negócio,
com um caminho de um clique para repetir a campanha com a mesma configuração. O
insight é que a fricção não é convencer — é reconstruir a campanha do zero."

**Medição.** "Holdout de 10% dos elegíveis, aleatorizado por conta de anúncios.
Primária: % que cria a 2ª campanha em 28 dias após o gatilho. Secundária: receita
incremental por conta em 28 dias. Guardrails: taxa de opt-out de email e
descadastro de notificação — não quero comprar 2ª campanha ao custo de queimar o
canal. Duração de 6 semanas, para dar 28 dias de janela a quem entrou no fim. E
antes de rodar eu pergunto qual lift paga o programa; se for 2pp e minha amostra
só detecta 5pp, eu mudo o desenho antes de gastar seis semanas."

**Onde a IA entra.** "Dois lugares. Primeiro, classificar em escala por que cada
campanha teve desempenho ruim — isso hoje é análise manual e não escala para
milhões de negócios. Segundo, personalizar o resumo por vertical e por resultado
sem produzir mil variantes à mão. O que eu **não** deixaria a IA decidir é o
critério de quem entra no programa e o limiar de 'bom resultado' — isso é
julgamento de negócio, precisa ser auditável, e um erro aí manda a mensagem
errada para milhões de negócios de uma vez."

**Fechamento.** "Resumindo: dimensiono o problema pela árvore, corto pelo
resultado da primeira campanha porque é o corte que muda a intervenção, ataco
primeiro o segmento 'funcionou mas não voltou' por ser grande e barato, e provo
com holdout tendo opt-out como guardrail. Se o holdout não mostrar lift, minha
próxima hipótese é que o problema é de produto — fricção para recriar campanha —
e não de comunicação, e aí a conversa muda de dono."

</details>

---

## Outros cases para treinar sozinho

1. Adoção de uma ferramenta B2B nova caiu 15% mês contra mês. Diagnostique.
2. Você tem orçamento para reengajar 1 milhão de negócios, mas só consegue
   alcançar 200 mil. Como escolhe?
3. Uma campanha de marketing mostrou +12% de adoção, mas só rodou nos EUA e sem
   controle. O que você conclui e o que faz a seguir?
4. Como você mediria o sucesso de um programa de educação para desenvolvedores?
5. O time de produto quer lançar em todos os mercados sem teste, para ir rápido.
   Você discorda. Como conduz a conversa? (Este é meio Analysis, meio Execution —
   e um ótimo ensaio para as duas.)

---

## Armadilhas dessa entrevista

- **Pular para a solução.** Se você propõe intervenção antes de dimensionar o
  problema, perde "Data-Driven Prioritization" inteiro.
- **Listar métricas em vez de estruturar.** Dez métricas soltas valem menos que
  uma árvore de quatro níveis.
- **Esquecer os guardrails.** Todo programa de marketing tem um custo escondido:
  opt-out, fadiga de canal, canibalização.
- **Fingir certeza sobre a Meta.** *"It's okay not to know everything."* Diga a
  premissa e siga.
- **Não fechar.** Reserve os últimos 3 minutos para resumir em três frases.
