"use client";

import { useState } from "react";
import { Block, MODULES } from "../data/fundamentals";
import { useProgress } from "../lib/progress";
import { CodeBlock } from "./CodeBlock";
import { BackButton, Callout, Card, Pill, ProgressBar, SectionTitle } from "./ui";

function BlockView({
  block,
  onOpenInPlayground,
}: {
  block: Block;
  onOpenInPlayground: (sql: string) => void;
}) {
  switch (block.t) {
    case "p":
      return <p className="text-sm leading-relaxed text-slate-300">{block.text}</p>;
    case "ul":
      return (
        <ul className="space-y-1.5">
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
              <span>{it}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="space-y-2">
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[11px] font-bold text-blue-300">
                {i + 1}
              </span>
              <span>{it}</span>
            </li>
          ))}
        </ol>
      );
    case "sql":
      return (
        <CodeBlock code={block.code} caption={block.caption} onOpenInPlayground={onOpenInPlayground} />
      );
    case "warn":
      return <Callout kind="warn">{block.text}</Callout>;
    case "tip":
      return <Callout kind="tip">{block.text}</Callout>;
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="min-w-full border-collapse text-left text-[12px]">
            <thead className="bg-slate-800">
              <tr>
                {block.head.map((h) => (
                  <th key={h} className="px-3 py-2 font-semibold text-slate-300">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i} className={i % 2 ? "bg-slate-900/60" : "bg-slate-900/20"}>
                  {r.map((c, j) => (
                    <td
                      key={j}
                      className={`px-3 py-2 align-top text-slate-300 ${j === 0 ? "font-mono text-slate-100" : ""}`}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function FundamentalsTab({ onOpenInPlayground }: { onOpenInPlayground: (sql: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { progress, toggleModule } = useProgress();
  const done = MODULES.filter((m) => progress.modules[m.id]).length;

  const current = MODULES.find((m) => m.id === openId);

  if (current) {
    const isDone = !!progress.modules[current.id];
    return (
      <div>
        <BackButton onClick={() => setOpenId(null)} label="Todos os módulos" />
        <h1 className="text-xl font-bold text-slate-50">{current.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{current.subtitle}</p>
        <div className="mt-5 space-y-4">
          {current.blocks.map((b, i) => (
            <BlockView key={i} block={b} onOpenInPlayground={onOpenInPlayground} />
          ))}
        </div>
        <button
          onClick={() => toggleModule(current.id)}
          className={`mt-8 w-full rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
            isDone
              ? "border border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
              : "bg-blue-600 text-white active:bg-blue-700"
          }`}
        >
          {isDone ? "Revisado — tocar para desmarcar" : "Marcar como revisado"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">Fundamentos</h1>
      <p className="mt-1 text-sm text-slate-400">
        Todos os passos do SQL na ordem em que você precisa deles na entrevista. Cada exemplo roda
        de verdade na base.
      </p>
      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-400">
          <span>{done} de {MODULES.length} revisados</span>
          <span>{MODULES.reduce((s, m) => s + m.minutes, 0)} min no total</span>
        </div>
        <ProgressBar value={done} total={MODULES.length} />
      </div>

      <SectionTitle>Módulos</SectionTitle>
      <div className="space-y-2.5">
        {MODULES.map((m) => (
          <Card key={m.id} onClick={() => setOpenId(m.id)}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-100">{m.title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{m.subtitle}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <Pill tone={progress.modules[m.id] ? "green" : "slate"}>
                  {progress.modules[m.id] ? "feito" : `${m.minutes} min`}
                </Pill>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
