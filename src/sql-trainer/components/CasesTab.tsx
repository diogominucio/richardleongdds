"use client";

import { useEffect, useRef, useState } from "react";
import { CASES, InterviewCase, RUBRIC } from "../data/cases";
import { useProgress } from "../lib/progress";
import { CodeBlock } from "./CodeBlock";
import { BackButton, Callout, Card, Pill, SectionTitle } from "./ui";

function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      tick.current = setInterval(() => setLeft((s) => (s <= 0 ? 0 : s - 1)), 1000);
    }
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [running]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const elapsed = minutes * 60 - left;
  const late = left === 0;

  return (
    <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-slate-700/60 bg-slate-900/95 px-4 py-2.5 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div
            className={`font-mono text-2xl font-bold tabular-nums ${
              late ? "text-rose-400" : left < 300 ? "text-amber-300" : "text-slate-100"
            }`}
          >
            {mm}:{ss}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">
            minuto {Math.floor(elapsed / 60)} de {minutes}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setRunning((v) => !v)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              running ? "border border-slate-600 text-slate-300" : "bg-emerald-600 text-white"
            }`}
          >
            {running ? "Pausar" : elapsed === 0 ? "Iniciar" : "Continuar"}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setLeft(minutes * 60);
            }}
            className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-400"
          >
            Zerar
          </button>
        </div>
      </div>
    </div>
  );
}

function Rubric({ caseId }: { caseId: string }) {
  const { progress, saveCase } = useProgress();
  const saved = progress.cases[caseId];
  const [scores, setScores] = useState<Record<string, number>>(saved?.scores ?? {});
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const [savedAt, setSavedAt] = useState<string | null>(saved?.doneAt ?? null);

  return (
    <div className="space-y-4">
      {RUBRIC.map((r) => (
        <div key={r.id}>
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-100">{r.label}</h4>
            <span className="text-xs text-slate-500">{scores[r.id] ?? "-"}/4</span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{r.anchor}</p>
          <div className="mt-2 flex gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                onClick={() => setScores((s) => ({ ...s, [r.id]: n }))}
                className={`h-10 flex-1 rounded-xl text-sm font-semibold transition-colors ${
                  scores[r.id] === n
                    ? "bg-blue-600 text-white"
                    : "border border-slate-700 text-slate-400 active:bg-slate-800"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div>
        <h4 className="mb-1.5 text-sm font-semibold text-slate-100">
          O que você esqueceu de falar?
        </h4>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="Ex.: esqueci de checar duplicatas antes de calcular a taxa; não propus o holdout."
          className="w-full rounded-xl border border-slate-700 bg-slate-900/80 p-3 text-sm text-slate-100 outline-none focus:border-blue-500"
        />
      </div>

      <button
        onClick={() => {
          saveCase(caseId, scores, notes);
          setSavedAt(new Date().toISOString());
        }}
        className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white active:bg-blue-700"
      >
        Salvar autoavaliação
      </button>
      {savedAt && (
        <p className="text-center text-xs text-emerald-400">
          Salvo em {new Date(savedAt).toLocaleString("pt-BR")}
        </p>
      )}
    </div>
  );
}

function CaseView({
  interviewCase: c,
  onBack,
  onOpenInPlayground,
}: {
  interviewCase: InterviewCase;
  onBack: () => void;
  onOpenInPlayground: (sql: string) => void;
}) {
  const [openPhase, setOpenPhase] = useState<string | null>(c.phases[0]?.id ?? null);
  const [coachOpen, setCoachOpen] = useState<Record<string, boolean>>({});
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div>
      <BackButton onClick={onBack} label="Todos os cases" />
      <Timer minutes={c.minutes} />

      <div className="flex items-center gap-2">
        <Pill tone={c.level === "Difícil" ? "rose" : c.level === "Aquecimento" ? "green" : "blue"}>
          {c.level}
        </Pill>
        <span className="text-xs text-slate-500">{c.minutes} min</span>
      </div>
      <h1 className="mt-2 text-xl font-bold text-slate-50">{c.title}</h1>
      <p className="mt-1 text-sm text-slate-400">{c.tagline}</p>

      <div className="mt-4 rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4">
        <div className="mb-1.5 text-[10px] font-bold tracking-widest text-blue-300">
          O ENTREVISTADOR DIZ
        </div>
        <p className="text-sm font-medium leading-relaxed text-slate-100">{c.opener}</p>
      </div>

      <div className="mt-4 space-y-1.5">
        {c.context.map((line, i) => (
          <p key={i} className="text-xs leading-relaxed text-slate-400">
            {line}
          </p>
        ))}
      </div>

      <SectionTitle hint="Tente responder ANTES de abrir o coaching de cada fase.">
        Roteiro cronometrado
      </SectionTitle>

      <div className="space-y-2.5">
        {c.phases.map((p) => {
          const open = openPhase === p.id;
          return (
            <div key={p.id} className="rounded-2xl border border-slate-700/60 bg-slate-800/40">
              <button
                onClick={() => setOpenPhase(open ? null : p.id)}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-blue-300">{p.window}</span>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-100">{p.title}</h3>
                </div>
                <span className="mt-1 shrink-0 text-slate-500">{open ? "−" : "+"}</span>
              </button>

              {open && (
                <div className="space-y-3 border-t border-slate-700/60 p-4">
                  <p className="text-sm font-medium leading-relaxed text-slate-200">{p.ask}</p>

                  {!coachOpen[p.id] ? (
                    <button
                      onClick={() => setCoachOpen((s) => ({ ...s, [p.id]: true }))}
                      className="w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 active:bg-slate-800"
                    >
                      Ver o que um bom candidato diz aqui
                    </button>
                  ) : (
                    <ul className="space-y-1.5">
                      {p.coach.map((cc, i) => (
                        <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-300">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{cc}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {p.sql && (
                    <CodeBlock
                      code={p.sql}
                      caption="Query de referência desta fase"
                      onOpenInPlayground={onOpenInPlayground}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SectionTitle>Perguntas que o entrevistador joga no meio</SectionTitle>
      <div className="space-y-2">
        {c.curveballs.map((q, i) => (
          <Card key={i}>
            <p className="text-sm leading-relaxed text-slate-300">{q}</p>
          </Card>
        ))}
      </div>

      <SectionTitle>Resposta modelo</SectionTitle>
      {!showAnswer ? (
        <button
          onClick={() => setShowAnswer(true)}
          className="w-full rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-300"
        >
          Revelar (só depois de responder em voz alta)
        </button>
      ) : (
        <div className="space-y-2.5">
          {c.modelAnswer.map((a, i) => (
            <Card key={i}>
              <p className="text-sm leading-relaxed text-slate-300">{a}</p>
            </Card>
          ))}
        </div>
      )}

      <SectionTitle hint="Os mesmos 4 eixos que o guia da Meta lista para esta entrevista.">
        Autoavaliação
      </SectionTitle>
      <Rubric caseId={c.id} />
    </div>
  );
}

export function CasesTab({ onOpenInPlayground }: { onOpenInPlayground: (sql: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { progress } = useProgress();

  const current = CASES.find((c) => c.id === openId);
  if (current)
    return (
      <CaseView
        interviewCase={current}
        onBack={() => setOpenId(null)}
        onOpenInPlayground={onOpenInPlayground}
      />
    );

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">Simulados</h1>
      <p className="mt-1 text-sm text-slate-400">
        Cases no formato da entrevista, com cronômetro, roteiro por minuto, resposta modelo e
        autoavaliação nos 4 eixos oficiais. Responda em voz alta — a comunicação é metade da nota.
      </p>

      <Callout kind="tip">
        Faça o case c1 primeiro: ele e o exemplo que esta escrito no guia que a Meta te mandou.
      </Callout>

      <SectionTitle>Cases</SectionTitle>
      <div className="space-y-2.5">
        {CASES.map((c) => {
          const done = progress.cases[c.id];
          const avg = done
            ? (
                Object.values(done.scores).reduce((a, b) => a + b, 0) /
                Math.max(Object.values(done.scores).length, 1)
              ).toFixed(1)
            : null;
          return (
            <Card key={c.id} onClick={() => setOpenId(c.id)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-100">{c.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{c.tagline}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Pill
                      tone={c.level === "Difícil" ? "rose" : c.level === "Aquecimento" ? "green" : "blue"}
                    >
                      {c.level}
                    </Pill>
                    <span className="text-[11px] text-slate-500">{c.minutes} min</span>
                  </div>
                </div>
                {avg && <Pill tone="green">{avg}/4</Pill>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
