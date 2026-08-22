# Central de entrevistas — como montar no claude.ai

Pacote pronto para virar um **Projeto** no claude.ai: uma central onde você
prepara este loop da Meta e os próximos processos, com todo o seu histórico e
todo o material já carregados.

Eu não consigo criar o projeto por você — isso é feito na interface do claude.ai.
O que está aqui é tudo que vai dentro dele.

---

## O que tem nesta pasta

| Arquivo | O que é |
|---|---|
| [`instrucoes-do-projeto.md`](instrucoes-do-projeto.md) | O bloco de texto para colar nas instruções do projeto. **É a peça mais importante** |
| [`prompts.md`](prompts.md) | Prompts prontos para treinar, simular entrevista e adaptar para outras vagas |
| [`bundle/`](bundle/) | Os 10 arquivos para subir na base de conhecimento |
| [`montar_bundle.sh`](montar_bundle.sh) | Regenera o `bundle/` a partir dos documentos originais |

---

## Passo a passo

### 1. Criar o projeto
No claude.ai, vá em **Projects** na barra lateral e crie um novo projeto.
Sugestão de nome: **Central de Entrevistas** — genérico de propósito, porque ele
vai servir para as próximas empresas também, não só para a Meta.

> Projects estão disponíveis nos planos pagos. Se você não vir a opção na barra
> lateral, é isso.

### 2. Colar as instruções
Abra a configuração de **instruções do projeto** (o campo costuma aparecer atrás
de um botão no topo do projeto, com nome como "custom instructions" ou "instruções
do projeto"). Cole o bloco de [`instrucoes-do-projeto.md`](instrucoes-do-projeto.md)
inteiro.

**Não pule este passo.** Sem ele você tem uma pasta com arquivos. Com ele você tem
alguém que cobra número, corta resposta longa e não deixa você pular a estrutura.

### 3. Subir a base de conhecimento
Arraste os 10 arquivos de [`bundle/`](bundle/) para a área de **Project knowledge**.
São ~100KB no total — folgado dentro do limite.

| Arquivo | Para quê serve nas conversas |
|---|---|
| `01-perfil-profissional.md` | Seu histórico e todos os números. **O mais importante para as próximas empresas** |
| `02-historias-star.md` | As 8 histórias, com o que falta confirmar |
| `03-meta-sbg-processo.md` | O processo da Meta e os critérios avaliados |
| `04-framework-analysis.md` | Método de case, árvore de métricas, design de experimento |
| `05-framework-ideation.md` | Como gerar amplitude e profundidade |
| `06-framework-sql.md` | Método de investigação analítica e uso de IA |
| `07-framework-comportamental.md` | STAR, perguntas prováveis, situacionais |
| `08-contexto-meta-b2b.md` | Vocabulário do mundo B2B da Meta |
| `09-protocolo-fisico.md` | Alimentação, sono e suplementação dos dias do loop |
| `10-registro-de-entrevistas.md` | O que foi perguntado em cada entrevista |

### 4. Subir também os seus originais
Junto com o bundle, suba os arquivos que só você tem:

- Os dois **currículos em PDF**
- O **prep guide oficial** que a recrutadora mandou (`Scaled Business Growth Interview Prep Guide '26.pdf`)
- A **descrição da vaga**, se você tiver salvo
- Qualquer email da recrutadora com informação de processo

### 5. Primeira conversa
Comece por esta, antes de qualquer treino:

```
Leia todo o material do projeto. Depois me diga, sem suavizar: quais das minhas
8 histórias ainda estão fracas, quais ⟨confirmar⟩ são os mais urgentes de
preencher, e por onde eu começo hoje.
```

---

## Como manter isso vivo

O que faz este projeto valer mais no terceiro processo do que no primeiro:

**Depois de cada entrevista**, no mesmo dia, use o prompt de registro de
[`prompts.md`](prompts.md), atualize `10-registro-de-entrevistas.md` e suba a
versão nova. Substituir o arquivo é melhor que adicionar um segundo — evita o
Claude ver duas versões e misturar.

**Sempre que uma história STAR ficar pronta de verdade** (com número, sem
`⟨confirmar⟩`), atualize `02-historias-star.md`. Ela vai ser reaproveitada em
todas as próximas vagas.

**Quando mudar de emprego ou entregar algo grande**, atualize
`01-perfil-profissional.md`. Esse arquivo é o ativo de longo prazo — daqui a dois
anos, numa outra busca, ele é o que evita você reconstruir tudo do zero.

---

## Uma escolha que vale considerar

Você pode montar **um projeto por empresa** ou **um projeto único para tudo**.

Recomendo **um único**, com o registro de entrevistas acumulando dentro dele. O
motivo é que o valor cresce com o histórico: na terceira empresa, o Claude já
sabe quais das suas histórias funcionam, onde você costuma travar e qual é o seu
erro recorrente. Um projeto por empresa joga isso fora toda vez.

Se um processo específico ficar muito pesado — muitos documentos, muitas
conversas — aí sim vale separar aquele em um projeto próprio, mantendo a central
como o lugar do perfil e do registro.

---

## Sobre privacidade

`01-perfil-profissional.md` e `02-historias-star.md` têm detalhes da sua carreira
e uma leitura franca dos seus pontos fracos. Eles estão neste repositório do
GitHub. Se o repositório for público, vale mover esta pasta para um repositório
privado ou mantê-la só local — no projeto do claude.ai o conteúdo fica privado à
sua conta de qualquer forma.
