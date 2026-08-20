# AI-Native SQL — Colin N. · Seg 24/ago, 14:00

> *"While you will use SQL, the focus is on your ability to identify key metrics,
> translate business concepts into analysis plans, and leverage an integrated AI
> Assistant."*

Traduzindo: **não é uma entrevista de SQL.** É uma entrevista de investigação
analítica onde o SQL é a ferramenta e a IA é uma colega júnior muito rápida que
você precisa supervisionar em voz alta.

Os 4 critérios: SQL Fluency, AI Fluency, Analytical Thinking, Communication.
Repare que só um deles é sobre SQL.

---

## O modelo mental que resolve essa entrevista

Você não é o programador. Você é o **analista sênior fazendo pair programming com
um júnior**. O entrevistador está avaliando como você conduz esse par:

| O júnior (a IA) faz | Você faz |
|---|---|
| Escreve a sintaxe | Define a pergunta que vale a pena responder |
| Sugere um JOIN | Verifica o grão das tabelas antes de aceitar |
| Devolve um número | Pergunta se o número faz sentido, e por quê |
| Vai rápido | Decide a ordem das perguntas |

O anti-padrão que reprova: colar o enunciado no assistente, rodar o que voltou,
ler o resultado em voz alta. Isso demonstra zero dos quatro critérios.

---

## O roteiro dos 45 minutos

### 0–5 min · Escopo (não escreva SQL ainda)

Faça 2 ou 3 perguntas de verdade. Boas perguntas aqui:

- *"What's the grain of each table — is `settings` a daily snapshot or an event log?"*
- *"Is `ds` the send date or the event date? Are these partitions complete for the full window?"*
- *"When you say 'drop', over what baseline — week over week, or versus a forecast?"*
- *"Who's asking, and what decision hangs on the answer?"*

Depois **diga o plano antes de escrever qualquer coisa**:

> "Here's how I want to attack this. First, size the drop and check whether it's
> a gradual decline or a step change — those have completely different causes.
> Second, segment until I isolate where it's happening. Third, run data quality
> checks before I trust any of it. Only then do I go after the why. Does that
> ordering make sense to you, or is there somewhere you'd rather I start?"

Essa última pergunta é de graça e ganha pontos: mostra colaboração e te dá um
sinal do que o entrevistador quer ver.

### 5–15 min · Dimensionar e localizar

Duas queries. A primeira quantifica, a segunda segmenta. Sempre nessa ordem.

### 15–20 min · Qualidade de dados — **antes** de concluir

Este é o bloco que a maioria dos candidatos pula, e o guia menciona
explicitamente ("surfaces data quality issues"). Rode e comente:

```sql
-- 1. a chave é única mesmo?
SELECT COUNT(*) AS linhas, COUNT(DISTINCT send_id) AS chaves FROM notif_sends;

-- 2. integridade referencial
SELECT COUNT(*) FROM notif_sends s
LEFT JOIN users u USING (user_id) WHERE u.user_id IS NULL;

-- 3. partições completas? (um dia vazio parece uma queda)
SELECT ds, COUNT(*) FROM notif_sends GROUP BY 1 ORDER BY 1;

-- 4. timestamps possíveis?
SELECT COUNT(*) FROM notif_events e JOIN notif_sends s USING (send_id)
WHERE e.event_ts < s.sent_at;

-- 5. a janela está completa no fim? (o último dia quase sempre está parcial)
SELECT MAX(ds), COUNT(DISTINCT ds) FROM notif_sends;
```

Frase para dizer: *"Before I read anything into this, let me sanity-check the
data — a missing partition looks exactly like a drop, and I don't want to send
the PM chasing a logging bug thinking it's user behavior."*

### 20–35 min · O porquê

Aqui você testa a hipótese com dados, não com opinião. Se achar uma causa,
**não pare**. Pergunte: *"is this the whole drop, or only part of it?"* Quase
sempre há duas coisas acontecendo, e achar a segunda é o que diferencia.

### 35–45 min · O "so what"

Feche com três frases, nesta ordem:

1. **O que está acontecendo** (o número).
2. **O que fazer segunda de manhã** (a ação, com dono).
3. **O que você não sabe ainda** (a ressalva + o teste que resolveria).

> "Two things are happening. One is a step change on July 15th, push only, Brazil
> and India — that's ~70% of that segment's volume and it looks like a delivery
> or logging bug, so my first move is a message to the push infra team asking
> what shipped on the 14th. The other is a slow bleed: opt-out rate went from 1%
> to 23% over eight weeks, and opt-out hazard scales with send frequency. That
> second one is the expensive problem, because an opt-out doesn't cost one click,
> it costs every future click from that user. What I'd want before recommending a
> frequency cap is a holdout — everything I just showed you is observational."

---

## Como usar o AI Assistant sendo avaliado por isso

### Prompts que demonstram competência

Prompt fraco (não faça):
> "find why notifications dropped"

Prompt forte (faça, e **leia em voz alta enquanto digita**):
> "Given tables notif_sends(send_id, user_id, ds, notif_type, channel, sent_at)
> and users(user_id, country), write DuckDB SQL that returns daily send counts
> split by channel and country, for ds between 2026-06-01 and 2026-07-31, plus a
> pre/post average around 2026-07-15. Assume send_id may have duplicates — count
> distinct. Order by the percentage change ascending."

O que esse prompt demonstra: você sabe o schema, você já pensou no grão, você já
sabe qual é a saída esperada, você antecipou um problema de dados. O entrevistador
vê tudo isso.

### O ritual em 4 passos (repita a cada query)

1. **Diga o que espera** antes de rodar: *"this should give me about 60 rows,
   one per day, and I expect push in BR to fall off a cliff mid-July."*
2. **Rode.**
3. **Confira contra a expectativa.** Bateu? Não bateu? Por quê?
4. **Diga o "so what"** em uma frase antes de partir para a próxima.

### Quando a IA errar — e ela vai

Isso é uma oportunidade, não um problema. O guia lista "Managing AI Hallucinations"
como competência avaliada. Roteiro:

> "That's not right — it's joining sends to events on user_id and ds, which
> fans out the rows because a user can get several notifications in a day. The
> join key has to be send_id. Let me fix that and re-run to check the row count
> comes back down."

Você acabou de demonstrar: entende o código gerado, entende o grão, e corrige com
raciocínio em vez de tentativa e erro. Vale mais do que a query ter saído certa
de primeira.

### Erros de IA mais comuns nesse tipo de análise (saiba reconhecer)

| Erro | Como aparece | Como você pega |
|---|---|---|
| Fan-out no JOIN | Contagens muito maiores que o esperado | Comparar `COUNT(*)` antes e depois do join |
| Ignorar duplicatas | Métricas infladas de forma consistente | `COUNT(*)` vs `COUNT(DISTINCT chave)` |
| Snapshot tratado como evento | Opt-outs contados N vezes | Perguntar o grão; usar `LAG` para pegar a transição |
| Vazamento temporal | Correlação absurdamente forte | Perguntar: essa variável existia *antes* do desfecho? |
| Função de outro dialeto | Erro de sintaxe | Ler o erro, não repromptar cego |
| Divisão por zero / NULL | `NULL` no meio do resultado | `NULLIF(denominador, 0)` |

---

## SQL que você precisa ter na ponta da língua

Não precisa decorar sintaxe (a IA escreve), mas precisa **reconhecer o padrão
certo** para cada pergunta de negócio:

| Pergunta de negócio | Padrão SQL |
|---|---|
| "Isso caiu?" | agregação por data + `LAG()` para variação |
| "Onde caiu?" | `GROUP BY` dimensão + comparação pré/pós |
| "Quantos % passaram da etapa A pra B?" | `COUNT(DISTINCT ...) FILTER (WHERE ...)` sobre a mesma chave |
| "Isso muda com o tempo desde o cadastro?" | coorte: `date_diff` entre evento e `signup_date`, `GROUP BY` bucket |
| "Quem recebe mais X faz mais Y?" | window `SUM() OVER (PARTITION BY user ORDER BY ds ROWS BETWEEN n PRECEDING AND 1 PRECEDING)` |
| "Quando o usuário mudou de estado?" | `LAG(estado) OVER (PARTITION BY user ORDER BY ds)` |
| "Top N por grupo" | `ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY métrica DESC)` |

**O `ROWS BETWEEN n PRECEDING AND 1 PRECEDING` é o detalhe que separa uma análise
correta de uma errada.** Se você incluir o dia atual ao medir "volume antes do
opt-out", você está usando o futuro para prever o passado. Diga isso em voz alta
se usar — é exatamente o tipo de rigor que eles procuram.

---

## Checklist mental durante a entrevista

- [ ] Perguntei o grão de cada tabela antes de dar `JOIN`?
- [ ] Disse minha expectativa antes de apertar Run?
- [ ] Rodei DQ checks **antes** de concluir?
- [ ] Usei `COUNT(DISTINCT chave)` onde pode haver duplicata?
- [ ] Minha janela temporal exclui o período parcial do fim?
- [ ] Falei um "so what" por query, sem esperarem me perguntar?
- [ ] Procurei a **segunda** causa depois de achar a primeira?
- [ ] Terminei com ação + ressalva + teste?

---

## Prática

Tudo isso está montado para você rodar de verdade em [`practice/`](practice/):
dataset com o cenário de notificações, cinco problemas de qualidade de dados
plantados, duas causas distintas para achar, e soluções comentadas com o "so what"
de cada uma.

```bash
pip install duckdb
python3 practice/run.py
```
