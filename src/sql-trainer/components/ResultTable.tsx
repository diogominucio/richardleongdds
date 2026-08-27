"use client";

import { QueryResult } from "../lib/db";

export function ResultTable({ result, dense = false }: { result: QueryResult; dense?: boolean }) {
  if (!result.columns.length) {
    return (
      <p className="text-xs text-slate-400">
        Comando executado sem resultado ({result.ms} ms).
      </p>
    );
  }
  const pad = dense ? "px-2 py-1" : "px-3 py-1.5";
  return (
    <div className="space-y-1.5">
      <div className="overflow-x-auto rounded-xl border border-slate-700">
        <table className="min-w-full border-collapse text-left font-mono text-[12px]">
          <thead className="bg-slate-800">
            <tr>
              {result.columns.map((c) => (
                <th key={c} className={`${pad} whitespace-nowrap font-semibold text-slate-300`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => (
              <tr key={i} className={i % 2 ? "bg-slate-900/60" : "bg-slate-900/20"}>
                {row.map((v, j) => (
                  <td
                    key={j}
                    className={`${pad} whitespace-nowrap ${
                      v === null ? "text-slate-500 italic" : "text-slate-200"
                    }`}
                  >
                    {v === null ? "NULL" : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-500">
        {result.totalRows} linha{result.totalRows === 1 ? "" : "s"} &middot; {result.ms} ms
        {result.truncated && ` · mostrando as primeiras ${result.rows.length}`}
      </p>
    </div>
  );
}
