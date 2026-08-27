"use client";

import { useState } from "react";
import { BREAK_DAY, TABLE_DOCS } from "../lib/dataset";
import { SqlEditor } from "./SqlEditor";
import { Callout, Card, SectionTitle } from "./ui";

const QUICK: [string, string][] = [
  ["Volume por dia", "SELECT DATE(sent_at) AS d, COUNT(*) AS sends\nFROM notifications_sent\nGROUP BY d\nORDER BY d;"],
  ["Sanity check", "SELECT 'linhas' AS check_name, COUNT(*) AS value FROM notifications_sent\nUNION ALL SELECT 'ids duplicados', COUNT(*) - COUNT(DISTINCT notification_id) FROM notifications_sent\nUNION ALL SELECT 'datas no futuro', SUM(CASE WHEN sent_at > '2025-08-01' THEN 1 ELSE 0 END) FROM notifications_sent;"],
  ["Amostra da tabela", "SELECT * FROM notifications_sent LIMIT 20;"],
  ["Listar tabelas", "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;"],
];

export function PlaygroundTab({
  sql,
  onSqlChange,
}: {
  sql: string;
  onSqlChange: (v: string) => void;
}) {
  const [openTable, setOpenTable] = useState<string | null>(null);

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">Playground</h1>
      <p className="mt-1 text-sm text-slate-400">
        SQLite completo rodando no seu celular. A base é a mesma dos exercícios e dos cases.
      </p>

      <div className="mt-4">
        <SqlEditor value={sql} onChange={onSqlChange} minRows={9} />
      </div>

      <SectionTitle>Atalhos</SectionTitle>
      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex gap-2 whitespace-nowrap pb-1">
          {QUICK.map(([label, q]) => (
            <button
              key={label}
              onClick={() => onSqlChange(q)}
              className="shrink-0 rounded-full border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300 active:bg-slate-800"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <SectionTitle hint="Toque numa tabela para ver colunas e armadilhas.">Schema</SectionTitle>
      <div className="space-y-2.5">
        {TABLE_DOCS.map((t) => {
          const open = openTable === t.name;
          return (
            <div key={t.name} className="rounded-2xl border border-slate-700/60 bg-slate-800/40">
              <button
                onClick={() => setOpenTable(open ? null : t.name)}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0">
                  <h3 className="font-mono text-sm font-semibold text-blue-300">{t.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">{t.grain}</p>
                </div>
                <span className="mt-1 shrink-0 text-slate-500">{open ? "−" : "+"}</span>
              </button>
              {open && (
                <div className="space-y-3 border-t border-slate-700/60 p-4">
                  <div className="space-y-1">
                    {t.columns.map(([col, desc]) => (
                      <div key={col} className="flex flex-wrap gap-x-2 text-xs">
                        <span className="font-mono text-slate-100">{col}</span>
                        <span className="text-slate-500">{desc}</span>
                      </div>
                    ))}
                  </div>
                  {t.gotcha && <Callout kind="warn">{t.gotcha}</Callout>}
                  <button
                    onClick={() => onSqlChange(`SELECT * FROM ${t.name} LIMIT 20;`)}
                    className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-300 active:bg-slate-800"
                  >
                    Ver amostra
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SectionTitle>A história por trás da base</SectionTitle>
      <Card className="space-y-2">
        <p className="text-sm leading-relaxed text-slate-300">
          Período: 2025-04-01 a 2025-07-31. Contas de negócio recebendo notificações da Meta em
          três canais. Dois eventos estão escondidos no dado:
        </p>
        <p className="text-sm leading-relaxed text-slate-300">
          <strong className="text-slate-100">1.</strong> Em {BREAK_DAY} o push no Android para de
          ser registrado. Isso derruba o volume total e parece uma queda de negócio.
        </p>
        <p className="text-sm leading-relaxed text-slate-300">
          <strong className="text-slate-100">2.</strong> A campanha CMP-105 rodou de 20/abr a
          08/mai com frequência alta. O opt-out triplicou e nunca voltou ao patamar anterior.
        </p>
        <p className="text-xs leading-relaxed text-slate-500">
          Além disso há 7 defeitos de qualidade plantados de propósito: duplicatas, timestamps no
          futuro, FKs órfãs, casing inconsistente, NULLs, durações negativas e ausência de linha
          onde você esperaria zero.
        </p>
      </Card>
    </div>
  );
}
