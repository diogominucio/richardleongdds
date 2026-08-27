"use client";

import { useState } from "react";
import { DRILLS, Drill, TIERS } from "../data/drills";
import { CheckResult, checkAnswer } from "../lib/db";
import { useProgress } from "../lib/progress";
import { CodeBlock } from "./CodeBlock";
import { ResultTable } from "./ResultTable";
import { SqlEditor } from "./SqlEditor";
import { BackButton, Callout, Card, Pill, ProgressBar, SectionTitle } from "./ui";

function DrillView({ drill, onBack }: { drill: Drill; onBack: () => void }) {
  const [sql, setSql] = useState(drill.starter ?? "");
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const { markDrill } = useProgress();

  const verify = async () => {
    setChecking(true);
    const r = await checkAnswer(sql, drill.solution, { orderMatters: drill.orderMatters });
    setCheck(r);
    markDrill(drill.id, r.ok ? "solved" : "seen");
    setChecking(false);
  };

  return (
    <div>
      <BackButton onClick={onBack} label="Todos os exercícios" />
      <div className="flex items-center gap-2">
        <Pill tone="violet">{TIERS[drill.tier].name}</Pill>
        <span className="font-mono text-[11px] text-slate-500">{drill.id}</span>
      </div>
      <h1 className="mt-2 text-lg font-bold text-slate-50">{drill.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{drill.prompt}</p>
      {drill.orderMatters && (
        <p className="mt-2 text-xs text-amber-300/80">
          A ordem das linhas conta neste exercício.
        </p>
      )}

      <div className="mt-4">
        <SqlEditor
          value={sql}
          onChange={setSql}
          extraAction={
            <button
              onClick={verify}
              disabled={checking || !sql.trim()}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white active:bg-blue-700 disabled:opacity-50"
            >
              {checking ? "Conferindo..." : "Conferir"}
            </button>
          }
        />
      </div>

      {check && (
        <div className="mt-4 space-y-3">
          <Callout kind={check.ok ? "tip" : "warn"}>{check.message}</Callout>
          {!check.ok && check.expected && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-400">Saída esperada</p>
              <ResultTable result={check.expected} dense />
            </div>
          )}
          {check.ok && <Callout kind="info">{drill.explain}</Callout>}
        </div>
      )}

      <div className="mt-6 space-y-2">
        {!showHint ? (
          <button
            onClick={() => setShowHint(true)}
            className="w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 active:bg-slate-800"
          >
            Ver dica
          </button>
        ) : (
          <Callout kind="info">{drill.hint}</Callout>
        )}

        {!showSolution ? (
          <button
            onClick={() => setShowSolution(true)}
            className="w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 active:bg-slate-800"
          >
            Ver gabarito
          </button>
        ) : (
          <div className="space-y-3">
            <CodeBlock code={drill.solution} caption="Gabarito" runnable={false} />
            <Callout kind="info">{drill.explain}</Callout>
          </div>
        )}
      </div>
    </div>
  );
}

export function DrillsTab() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tier, setTier] = useState<number | "all">("all");
  const { progress } = useProgress();

  const current = DRILLS.find((d) => d.id === openId);
  if (current) return <DrillView drill={current} onBack={() => setOpenId(null)} />;

  const solved = DRILLS.filter((d) => progress.drills[d.id] === "solved").length;
  const list = tier === "all" ? DRILLS : DRILLS.filter((d) => d.tier === tier);

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">Exercícios</h1>
      <p className="mt-1 text-sm text-slate-400">
        {DRILLS.length} exercícios sobre a base real. A correção roda o gabarito e compara os
        resultados — qualquer caminho que chegue no mesmo conjunto vale.
      </p>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-400">
          <span>{solved} resolvidos</span>
          <span>{Math.round((solved / DRILLS.length) * 100)}%</span>
        </div>
        <ProgressBar value={solved} total={DRILLS.length} />
      </div>

      <div className="-mx-4 mt-4 overflow-x-auto px-4">
        <div className="flex gap-2 whitespace-nowrap">
          <button
            onClick={() => setTier("all")}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              tier === "all" ? "bg-blue-600 text-white" : "border border-slate-700 text-slate-300"
            }`}
          >
            Todos
          </button>
          {[1, 2, 3, 4].map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                tier === t ? "bg-blue-600 text-white" : "border border-slate-700 text-slate-300"
              }`}
            >
              {TIERS[t].name}
            </button>
          ))}
        </div>
      </div>

      {tier !== "all" && (
        <p className="mt-3 text-xs text-slate-500">{TIERS[tier as number].blurb}</p>
      )}

      <SectionTitle>Lista</SectionTitle>
      <div className="space-y-2.5">
        {list.map((d) => {
          const state = progress.drills[d.id];
          return (
            <Card key={d.id} onClick={() => setOpenId(d.id)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{d.id}</span>
                    <h3 className="truncate text-sm font-semibold text-slate-100">{d.title}</h3>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {d.prompt}
                  </p>
                </div>
                <Pill tone={state === "solved" ? "green" : state ? "amber" : "slate"}>
                  {state === "solved" ? "ok" : state ? "tentado" : `T${d.tier}`}
                </Pill>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
