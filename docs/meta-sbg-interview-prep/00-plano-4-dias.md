# Plano de 4 dias — 20/ago (qui) a 24/ago (seg)

Regra que organiza tudo: **o que exige produção sua vem primeiro, o que exige
prática vem depois.** O banco de histórias STAR não se improvisa na véspera;
raciocínio de case melhora com repetição até a última hora.

Estimativa: ~3h/dia. Se você só tiver 1h por dia, faça apenas o que está marcado
com ⭐.

---

## Quinta 20/ago — Fundação e a entrevista mais "fria"

A comportamental é a primeira do seu loop e é 100% preparável. Comece por ela.

- ⭐ **90 min — Banco de histórias STAR.** Abra `04-execution-influence.md` e
  preencha as 8 histórias. Escreva de verdade, em bullets, não "penso nisso
  depois". Cada história precisa de um **número no Result**.
- **30 min — Setup técnico.** Acesse o CoderPad pelo Preparation Hub do Career
  Profile agora. O guia diz literalmente: *"Your first time engaging with the
  environment should not be during the interview."* Teste o botão Run, a aba do
  AI Assistant e o compartilhamento de tela do Zoom.
- **30 min — Job description.** Releia a vaga e escreva em 5 bullets por que
  você quer *esta* função (não "por que Meta"). Vai ser perguntado.
- **30 min — Dataset de prática.** `pip install duckdb` e rode
  `python3 practice/run.py`. Só explore as tabelas hoje, sem resolver nada.

## Sexta 21/ago — Analysis + SQL

- ⭐ **60 min — Case de Analysis cronometrado.** Pegue o case trabalhado em
  `02-analysis.md`, cubra a solução e resolva falando em voz alta, gravando.
  Depois assista aos primeiros 5 minutos da sua gravação. É desconfortável e é
  o exercício de maior retorno da semana.
- ⭐ **60 min — SQL, bloco 1.** `practice/exercicios.md`, exercícios E1, E2, E3 e
  E6. Cronômetro rodando, narrando em inglês.
- **45 min — Árvore de métricas.** Escolha um produto B2B da Meta
  (`05-meta-b2b-contexto.md`) e desenhe a árvore de métricas dele à mão, em
  papel. Sem consultar nada. Depois compare com o documento.

## Sábado 22/ago — Ideation + SQL bloco 2

- ⭐ **60 min — Case de Ideation cronometrado.** `03-growth-ideation.md`, case
  trabalhado, 45 min de relógio. Grave.
- ⭐ **45 min — SQL, bloco 2 e 3.** Exercícios E4, E5, E7, E8. O E8 é o que mais
  se parece com o que diferencia candidato aprovado.
- **45 min — Histórias STAR em voz alta.** Pegue 4 das 8 histórias e conte cada
  uma em **90 segundos**, cronometrado. A maioria das pessoas leva 4 minutos e
  perde o entrevistador no minuto 2.
- **30 min — Perguntas para os entrevistadores.** Escreva 3 por entrevista, e
  faça com que sejam diferentes entre si (`06-cheatsheet` tem um banco).

## Domingo 23/ago — Simulação e descanso

- ⭐ **90 min — Simulação completa.** Faça as 3 de segunda em sequência, com os
  mesmos 15 min de intervalo: comportamental (4 histórias) → Analysis (1 case) →
  SQL (1 investigação). O objetivo não é acertar, é sentir o cansaço.
- **30 min — Revisão dos pontos fracos** que a simulação expôs. Só esses.
- **Pare às 18h.** Sério. Véspera de loop não é dia de estudar conteúdo novo;
  é dia de dormir bem. O retorno de mais uma hora de estudo é menor que o de
  uma hora de sono.

## Segunda 24/ago — Dia D

| Horário | O quê |
|---|---|
| até 11:00 | Nada de estudo novo. Café da manhã de verdade, caminhada. |
| 11:15 | Setup: Zoom aberto, screen share testado, filtros e fundo virtual **desligados**, celular no silencioso, água na mesa |
| 11:40 | Ler `06-cheatsheet-dia-da-entrevista.md` — só ele |
| 11:55 | Ler suas 8 histórias STAR em diagonal, sem decorar |
| **12:00** | **Execution Influence & Marketing Depth** (Victoria B.) |
| 12:45–13:00 | Levantar, andar, beber água, **não** revisar nada. 3 min olhando a árvore de métricas no fim |
| **13:00** | **Analysis** (Blair B.) |
| 13:45–14:00 | Mesma coisa. Nos últimos 3 min: reler o checklist de SQL |
| **14:00** | **AI-Native SQL** (Colin N.) |
| 15:00 | Anotar, ainda quente, o que foi perguntado em cada uma. Serve para terça e para o futuro. |

## Terça 25/ago

| Horário | O quê |
|---|---|
| manhã | Reler as notas de segunda. Se a Ideation vier de um tema que já apareceu, você tem vantagem |
| 11:45 | Cheatsheet, seção Ideation |
| **12:00** | **Growth Ideation** (Autumn C.) |

---

## O que NÃO fazer nesses 4 dias

- Decorar métricas e nomes de produtos da Meta. Eles dizem que não estão testando isso.
- Preparar respostas palavra por palavra. Soa ensaiado e quebra na primeira
  pergunta de follow-up — e vão ter follow-ups: *"Expect your ideas to be challenged."*
- Estudar SQL avançado (CTEs recursivas, window functions exóticas). A entrevista
  é sobre traduzir pergunta de negócio em análise, não sobre sintaxe — e você tem
  um assistente de IA ali para sintaxe.
- Ignorar o CoderPad até o dia. É o erro mais caro e o mais fácil de evitar.
