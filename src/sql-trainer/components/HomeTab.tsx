"use client";

import { CASES, RUBRIC } from "../data/cases";
import { DRILLS } from "../data/drills";
import { FLASHCARDS } from "../data/flashcards";
import { MODULES } from "../data/fundamentals";
import { useProgress } from "../lib/progress";
import { TabId } from "./tabs";
import { Callout, Card, Pill, ProgressBar, SectionTitle } from "./ui";

const PLANS: { id: string; when: string; steps: string[] }[] = [
  {
    id: "hoje",
    when: "Falta 1 dia",
    steps: [
      "Fundamentos: leia só os módulos 'Playbook dos 45 minutos', 'Diagnosticar uma queda' e 'Fechar como um analista sênior' (18 min).",
      "Exercícios: faça a trilha Diagnóstico inteira (d401 a d407). São os 7 que mais parecem com a prova.",
      "Simulados: rode o case c1 cronometrado, em voz alta, sem olhar o coaching.",
      "AI Fluency: leia as regras de ouro e copie o prompt de ancoragem de schema para ter em mãos.",
      "Flashcards no fim do dia, filtro Diagnóstico e Comunicação.",
    ],
  },
  {
    id: "3dias",
    when: "Faltam 3 dias",
    steps: [
      "Dia 1 — Fundamentos módulos 1 a 6 + exercícios tiers 1 e 2 (16 exercícios).",
      "Dia 2 — Fundamentos 7 a 12 + exercícios tiers 3 e 4 + os 6 drills de alucinação.",
      "Dia 3 — Cases c1 e c2 cronometrados com autoavaliação, depois c5 como aquecimento curto. Flashcards nos intervalos.",
    ],
  },
  {
    id: "semana",
    when: "Falta 1 semana ou mais",
    steps: [
      "Dias 1-2 — Todos os 13 módulos de fundamentos, um bloco por vez, rodando cada exemplo.",
      "Dias 3-4 — Os 30 exercícios, sem pular para o gabarito antes de tentar de verdade.",
      "Dia 5 — Módulo de AI Fluency completo + praticar os prompts na CoderPad da Meta (acesse pelo Preparation Hub do Career Profile — o guia insiste nisso).",
      "Dia 6 — Cases c1, c2 e c3 cronometrados, gravando o áudio da sua resposta e ouvindo depois.",
      "Dia 7 — Cases c4 e c5, revisão dos flashcards marcados como 'de novo', e releitura das suas notas de autoavaliação.",
    ],
  },
];

export function HomeTab({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const { progress, reset } = useProgress();

  const modulesDone = MODULES.filter((m) => progress.modules[m.id]).length;
  const drillsDone = DRILLS.filter((d) => progress.drills[d.id] === "solved").length;
  const casesDone = Object.keys(progress.cases).length;
  const cardsDone = FLASHCARDS.filter((c) => progress.cards[c.id] === 2).length;

  const stats: { label: string; value: number; total: number; tab: TabId }[] = [
    { label: "Fundamentos", value: modulesDone, total: MODULES.length, tab: "fundamentos" },
    { label: "Exercícios", value: drillsDone, total: DRILLS.length, tab: "drills" },
    { label: "Simulados", value: casesDone, total: CASES.length, tab: "cases" },
    { label: "Flashcards", value: cardsDone, total: FLASHCARDS.length, tab: "cards" },
  ];

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400">
        Meta &middot; Scaled Business Growth
      </p>
      <h1 className="mt-1 text-2xl font-bold leading-tight text-slate-50">
        Treino para a entrevista de AI-Native SQL
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        45 minutos, CoderPad com assistente de IA, e um case de dados aberto. Este app tem a base
        rodando de verdade no seu celular — SQLite completo, sem internet depois de carregar.
      </p>

      <SectionTitle>Seu progresso</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5">
        {stats.map((s) => (
          <Card key={s.label} onClick={() => onNavigate(s.tab)}>
            <p className="text-xs text-slate-400">{s.label}</p>
            <p className="mt-1 text-xl font-bold text-slate-50">
              {s.value}
              <span className="text-sm font-normal text-slate-500">/{s.total}</span>
            </p>
            <div className="mt-2">
              <ProgressBar value={s.value} total={s.total} />
            </div>
          </Card>
        ))}
      </div>

      <SectionTitle hint="São os 4 eixos que o guia da Meta lista para ESTA entrevista.">
        Como você é avaliado
      </SectionTitle>
      <div className="space-y-2.5">
        {RUBRIC.map((r) => (
          <Card key={r.id}>
            <h3 className="text-sm font-semibold text-slate-100">{r.label}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{r.anchor}</p>
          </Card>
        ))}
      </div>
      <div className="mt-3">
        <Callout kind="warn">
          Três dos quatro eixos não são sintaxe. Se você resolver o case em silêncio e acertar tudo,
          você ainda perde. Treine falando em voz alta.
        </Callout>
      </div>

      <SectionTitle>Plano de estudo</SectionTitle>
      <div className="space-y-3">
        {PLANS.map((p) => (
          <Card key={p.id}>
            <Pill tone="blue">{p.when}</Pill>
            <ol className="mt-3 space-y-2">
              {p.steps.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-slate-300">
                  <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 px-1.5 text-[10px] font-bold text-blue-300">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>

      <SectionTitle>Antes da entrevista</SectionTitle>
      <Card className="space-y-2">
        {[
          "Acesse a CoderPad de prática pelo Preparation Hub no Career Profile. O guia diz literalmente que a primeira vez no ambiente não deve ser durante a entrevista.",
          "Habilite o compartilhamento de tela do Zoom com antecedência — leva alguns minutos.",
          "Sem filtro de vídeo, sem fundo virtual e sem fundo desfocado. O guia proíbe explicitamente.",
          "Nenhuma ajuda externa além da IA que a Meta fornece dentro do CoderPad.",
          "Fone com microfone, ambiente silencioso, e roupa confortável — o dress code é casual.",
        ].map((t, i) => (
          <p key={i} className="flex gap-2 text-xs leading-relaxed text-slate-300">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
            <span>{t}</span>
          </p>
        ))}
      </Card>

      <button
        onClick={() => {
          if (window.confirm("Apagar todo o seu progresso salvo neste aparelho?")) reset();
        }}
        className="mt-8 w-full rounded-xl border border-slate-700 px-4 py-2.5 text-xs text-slate-500 active:bg-slate-800"
      >
        Zerar progresso
      </button>
    </div>
  );
}
