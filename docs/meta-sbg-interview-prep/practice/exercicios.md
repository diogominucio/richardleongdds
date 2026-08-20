# Prática — AI-Native SQL: Notification Engagement

Este é o cenário que o próprio prep guide da Meta cita como exemplo. O dataset
aqui reproduz ele, com problemas de qualidade de dados plantados de propósito.

## Setup

```bash
pip install duckdb
cd docs/meta-sbg-interview-prep/practice
python3 run.py            # constrói o banco e abre um REPL
```

## Tabelas

| Tabela | Colunas | Grão |
|---|---|---|
| `users` | `user_id, country, account_type, signup_date, primary_surface` | 1 linha por usuário |
| `notif_sends` | `send_id, user_id, ds, notif_type, channel, sent_at` | 1 linha por envio |
| `notif_events` | `send_id, user_id, ds, event_type, event_ts` | 1 linha por evento (`delivered`/`viewed`/`clicked`/`dismissed`) |
| `notif_settings` | `ds, user_id, channel, is_enabled` | **snapshot diário** por usuário |

Janela: `ds` de **2026-06-01** a **2026-07-31**.

> `notif_settings` ser snapshot diário e não log de eventos é de propósito.
> Perguntar "essa tabela é snapshot ou evento?" é exatamente o tipo de
> pergunta que separa candidato bom de candidato ótimo.

---

## Como treinar (faça isto, não só leia)

1. Cronômetro em **45 minutos**. Compartilhe a tela com você mesmo, grave o áudio.
2. **Narre em voz alta** o tempo todo, em inglês. O critério "Communication"
   está sendo avaliado tanto quanto o SQL.
3. Use um assistente de IA para escrever o SQL — é isso que a entrevista pede.
   Mas **antes de rodar**, diga em voz alta o que a query deveria retornar.
   Se o resultado não bater com sua expectativa, você achou um bug (seu ou da IA).
4. Só depois abra `solucoes.sql`.

---

## Bloco 1 — A investigação (o prompt real)

> "The team observed a drop in notifications sent. What steps would you take
> to investigate?"

**E1.** A queda é real? Quantifique e diga se é gradual ou uma quebra abrupta.
Cuidado com o período parcial no fim da janela.

**E2.** Isole o segmento. Corte por canal, país e tipo. Você procura o
segmento que muda de **nível** num dia específico — não o que decai devagar.
Ache a data exata.

**E3.** Decomponha: `envios = usuários elegíveis × envios por usuário elegível`.
Qual dos dois está caindo? (Spoiler: os dois, por motivos diferentes. Achar
isso é o ponto do exercício.)

**E6.** *Faça este antes de concluir qualquer coisa.* Rode seus checks de
qualidade de dados. Existem **cinco** problemas plantados. Ache pelo menos
quatro. Dica de onde procurar: chave duplicada, integridade referencial,
partição vazia, timestamps impossíveis, janela incompleta.

## Bloco 2 — A hipótese

> "Users are overwhelmed and turning notifications off. Determine if this is
> happening and why."

**E4.** Monte o funil `sent → delivered → viewed → clicked` por canal.
(Atenção: a tabela tem duplicatas. Sua contagem está certa?)

**E5.** Teste a hipótese: o hazard diário de opt-out cresce com o volume
recebido nos últimos 7 dias? Cuidado com dois erros clássicos:
- olhar o volume **do mesmo dia** em vez do volume **anterior** (vazamento
  temporal — o usuário já tinha saído);
- contar quem já estava desligado como "em risco" no denominador.

## Bloco 3 — A recomendação (é aqui que se ganha ou perde)

**E7.** Traduza para valor: quanto custa **um** opt-out, em cliques futuros?

**E8.** Junte E5 e E7. O envio marginal cria ou destrói valor? Coloque
retorno e custo na mesma unidade e chegue a um número. Depois diga em voz
alta a ressalva causal e desenhe o teste que resolveria.

---

## Autoavaliação

Marque honestamente depois de rodar o exercício cronometrado:

- [ ] Fiz **pelo menos uma** pergunta clarificadora antes de escrever SQL
- [ ] Falei do grão de cada tabela antes de dar `JOIN`
- [ ] Rodei checks de DQ **antes** de concluir, não depois
- [ ] Achei as duas causas distintas (não parei na primeira)
- [ ] Falei o "so what" de cada query em uma frase, sem ser perguntado
- [ ] Usei a IA e **revisei** o output dela em voz alta em vez de só rodar
- [ ] Terminei com uma recomendação e o teste que a validaria
- [ ] Disse a ressalva causal sem o entrevistador precisar cutucar
