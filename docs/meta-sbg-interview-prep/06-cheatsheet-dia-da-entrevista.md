# Cheatsheet — dia da entrevista

Leia só isto nos 5 minutos antes de cada call. Nada mais.

---

## Antes de tudo (11:15 de segunda)

- Zoom aberto, **screen share testado** (o guia avisa que o setup leva alguns minutos)
- **Filtro e fundo virtual DESLIGADOS** — é regra explícita deles
- CoderPad aberto numa aba, já logado
- Água na mesa, celular no silencioso, notificações do computador desligadas
- Papel e caneta (para estruturar árvore de métricas enquanto fala)
- Nada de IA aberto exceto o assistente do próprio CoderPad na entrevista de SQL

---

## Vale para as quatro entrevistas

1. **Estruture antes de responder.** Pedir um minuto é permitido e recomendado.
2. **Diga o plano antes de executá-lo.** "Here's how I'd approach this..."
3. **"Eu", não "nós"**, quando descrever o que você fez.
4. **Todo número tem um "so what".** Não pare no número.
5. **Diga a premissa quando não souber.** Nunca invente com confiança.
6. **Feche em 3 frases.** O que está acontecendo, o que fazer, o que não sei ainda.
7. **Pergunta do entrevistador ≠ você errou.** *"If we ask questions it doesn't
   mean you are going down the wrong path."* Respire, considere de verdade.

---

## 12:00 · Execution Influence (Victoria)

**STAR: 15s / 15s / 60s / 30s.** Cronometre mentalmente. Se passar de 2 min, corte.

Suas 8 histórias, pelos apelidos:
1. ________________  (impacto ponta a ponta)
2. ________________  (influência sem autoridade)
3. ________________  (discordância)
4. ________________  (resultado misto)
5. ________________  (ambiguidade)
6. ________________  (IA acelerou)
7. ________________  (IA errou, julgamento venceu)
8. ________________  (comunicação para públicos diferentes)

Situacional → **pergunta · critério · ação · ressalva**.

Result sempre com número.

---

## 13:00 · Analysis (Blair)

**Ordem:** clarificar → estruturar em voz alta → árvore de métricas → priorizar
com dados → desenhar medição → recomendar.

Árvore multiplicativa, nunca lista:
```
resultado = base × taxa × taxa × valor médio
```

Experimento: hipótese · unidade de aleatorização · métrica primária · guardrails ·
MDE · duração · critério de decisão.

Sem A/B possível → **geo holdout · switchback · diff-in-diff · synthetic control**.

Frase de ouro: *"Before running it, what lift would actually be worth shipping?"*

Não esqueça: **guardrails**. Todo programa de marketing tem custo de canal.

---

## 14:00 · AI-Native SQL (Colin)

**Ordem:** escopo → dimensionar → segmentar → **DQ checks** → porquê → so what.

Antes de qualquer JOIN: *"what's the grain of this table?"*

Antes de todo Run: **diga o que espera ver**.

DQ checks (rode antes de concluir):
duplicata de chave · órfãos no join · partição vazia · timestamp impossível ·
janela final parcial

Quando a IA errar → explique **por que** errou, não repromptar cego. Isso é
critério avaliado, não acidente.

Achou uma causa? **Procure a segunda.** Quase sempre tem.

`ROWS BETWEEN n PRECEDING AND 1 PRECEDING` — não vaze o futuro para o passado.

Fechamento: número → ação com dono → ressalva + o teste que resolveria.

---

## Terça 12:00 · Growth Ideation (Autumn)

**Abrir e depois fechar.** Breadth primeiro, depth depois, com transição explícita.

Anuncie o eixo antes de listar: funil · alavancas · canal · segmento ·
fricção vs. motivação.

Meta: **8–12 ideias** organizadas, depois **1 ideia** desenvolvida em 6 partes:
insight · mecânica · métrica · teste · **escala** · risco.

"Scaled" está no nome do time — se a ideia precisa de curadoria manual, explique
como automatizar.

IA amarrada a uma restrição específica + **onde o humano tem que decidir**.

Invente números e diga que inventou.

---

## Perguntas para o final (escolha 2, diferentes por entrevista)

- "O que diferencia alguém que vai bem nesse time de alguém que vai excepcionalmente bem?"
- "Onde é mais difícil hoje: achar a oportunidade ou operacionalizar o que funciona?"
- "Como vocês decidem quando um programa que funcionou num mercado vira global?"
- "O que mudou no dia a dia do time nos últimos 12 meses por causa de IA?"
- "Onde a linha entre esse time e data science fica borrada?"
- "Se eu entrasse amanhã, qual seria o primeiro problema na minha mesa?"

---

## Nos 15 minutos entre as entrevistas

Levante da cadeira. Ande. Beba água. **Não revise nada** nos primeiros 10 minutos —
o cansaço vem de não desligar, não de não saber. Nos últimos 3, leia só a seção
da próxima entrevista aqui em cima.

Se uma entrevista correr mal, ela acabou. São quatro avaliadores independentes e
a próxima não sabe de nada. Feche a aba mentalmente.

---

## Quando travar

- **Não sei o produto:** "I don't know how that works at Meta today — I'll assume
  X because Y, correct me if that's off."
- **Não sei por onde começar:** "Let me take a minute to structure this."
- **Perdi o fio:** "Let me step back and summarize where I am: I've established
  A and B, and the open question is C."
- **Errei uma conta:** "That's wrong — let me redo it." E redo. Sem pedir
  desculpa três vezes.
- **Silêncio pesado:** silêncio de 5–10 segundos pensando é profissional.
  Preencher com barulho não é.
