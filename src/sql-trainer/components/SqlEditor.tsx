"use client";

import { useCallback, useRef, useState } from "react";
import { isError, QueryOutcome, runQuery } from "../lib/db";
import { ResultTable } from "./ResultTable";

/** Tokens worth a tap on a phone keyboard where every symbol is two taps deep. */
const SNIPPETS: [string, string][] = [
  ["SELECT", "SELECT "],
  ["FROM", "\nFROM "],
  ["WHERE", "\nWHERE "],
  ["GROUP BY", "\nGROUP BY "],
  ["ORDER BY", "\nORDER BY "],
  ["COUNT(*)", "COUNT(*)"],
  ["DISTINCT", "COUNT(DISTINCT )"],
  ["CASE", "SUM(CASE WHEN  THEN 1 ELSE 0 END)"],
  ["WITH", "WITH x AS (\n  \n)\n"],
  ["JOIN", "\nLEFT JOIN  ON "],
  ["OVER", " OVER (PARTITION BY  ORDER BY )"],
  ["ROUND", "ROUND(100.0 *  / , 2)"],
  ["DATE", "DATE(sent_at)"],
  ["'25-06-10'", "'2025-06-10'"],
  ["*", "*"],
  ["_", "_"],
];

export interface SqlEditorProps {
  value: string;
  onChange: (v: string) => void;
  /** Extra action rendered next to "Rodar" (e.g. the drill's "Conferir" button). */
  extraAction?: React.ReactNode;
  minRows?: number;
  onResult?: (r: QueryOutcome) => void;
}

export function SqlEditor({ value, onChange, extraAction, minRows = 7, onResult }: SqlEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState<QueryOutcome | null>(null);
  const [running, setRunning] = useState(false);

  const insert = useCallback(
    (text: string) => {
      const el = ref.current;
      if (!el) return onChange(value + text);
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + text + value.slice(end);
      onChange(next);
      // put the caret inside the parens/blank the snippet left behind
      const blank = text.indexOf("  ");
      const caret = start + (blank >= 0 ? blank + 1 : text.length);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(caret, caret);
      });
    },
    [value, onChange],
  );

  const run = useCallback(async () => {
    setRunning(true);
    const r = await runQuery(value);
    setResult(r);
    onResult?.(r);
    setRunning(false);
  }, [value, onResult]);

  return (
    <div className="space-y-2">
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={minRows}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        placeholder="SELECT ..."
        className="w-full resize-y rounded-xl border border-slate-700 bg-slate-900/80 p-3 font-mono text-[13px] leading-relaxed text-slate-100 outline-none focus:border-blue-500"
      />

      <div className="-mx-4 overflow-x-auto px-4 pb-1">
        <div className="flex gap-1.5 whitespace-nowrap">
          {SNIPPETS.map(([label, text]) => (
            <button
              key={label}
              type="button"
              onClick={() => insert(text)}
              className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 active:bg-slate-700"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={run}
          disabled={running}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white active:bg-emerald-700 disabled:opacity-50"
        >
          {running ? "Rodando..." : "Rodar"}
        </button>
        {extraAction}
        <button
          onClick={() => {
            onChange("");
            setResult(null);
          }}
          className="rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-slate-300 active:bg-slate-800"
        >
          Limpar
        </button>
      </div>

      {result && (
        <div className="pt-1">
          {isError(result) ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-200">
              {result.error}
            </div>
          ) : (
            <ResultTable result={result} />
          )}
        </div>
      )}
    </div>
  );
}
