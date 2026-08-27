"use client";

import { useState } from "react";
import { isError, QueryOutcome, runQuery } from "../lib/db";
import { ResultTable } from "./ResultTable";

export function CodeBlock({
  code,
  caption,
  onOpenInPlayground,
  runnable = true,
}: {
  code: string;
  caption?: string;
  onOpenInPlayground?: (sql: string) => void;
  runnable?: boolean;
}) {
  const [result, setResult] = useState<QueryOutcome | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    setResult(await runQuery(code));
    setBusy(false);
  };

  return (
    <div className="space-y-2">
      {caption && <p className="text-xs font-medium text-slate-400">{caption}</p>}
      <pre className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/80 p-3 font-mono text-[12px] leading-relaxed text-slate-200">
        {code}
      </pre>
      <div className="flex flex-wrap gap-2">
        {runnable && (
          <button
            onClick={run}
            disabled={busy}
            className="rounded-lg bg-emerald-600/90 px-3 py-1.5 text-xs font-semibold text-white active:bg-emerald-700 disabled:opacity-50"
          >
            {busy ? "Rodando..." : "Rodar aqui"}
          </button>
        )}
        {onOpenInPlayground && (
          <button
            onClick={() => onOpenInPlayground(code)}
            className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-300 active:bg-slate-800"
          >
            Editar no playground
          </button>
        )}
        <button
          onClick={() => navigator.clipboard?.writeText(code)}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-300 active:bg-slate-800"
        >
          Copiar
        </button>
      </div>
      {result &&
        (isError(result) ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-200">
            {result.error}
          </div>
        ) : (
          <ResultTable result={result} dense />
        ))}
    </div>
  );
}
