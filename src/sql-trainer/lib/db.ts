"use client";

import { generateDataset } from "./dataset";

/* Minimal typings for the sql.js runtime we load from /sqljs/sql-wasm.js */
interface SqlJsResult {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}
interface SqlJsDatabase {
  exec(sql: string): SqlJsResult[];
}
interface SqlJsStatic {
  Database: new (data?: ArrayLike<number>) => SqlJsDatabase;
}
type InitSqlJs = (config: { locateFile: (f: string) => string }) => Promise<SqlJsStatic>;

declare global {
  interface Window {
    initSqlJs?: InitSqlJs;
  }
}

export interface QueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  truncated: boolean;
  totalRows: number;
  ms: number;
}

export interface QueryError {
  error: string;
}

export type QueryOutcome = QueryResult | QueryError;

export const isError = (o: QueryOutcome): o is QueryError =>
  (o as QueryError).error !== undefined;

const MAX_ROWS = 300;

let dbPromise: Promise<SqlJsDatabase> | null = null;
let scriptPromise: Promise<InitSqlJs> | null = null;

function loadScript(): Promise<InitSqlJs> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (window.initSqlJs) return resolve(window.initSqlJs);
    const el = document.createElement("script");
    el.src = "/sqljs/sql-wasm.js";
    el.async = true;
    el.onload = () =>
      window.initSqlJs
        ? resolve(window.initSqlJs)
        : reject(new Error("sql.js carregou mas initSqlJs não foi exposto"));
    el.onerror = () => reject(new Error("Falha ao carregar /sqljs/sql-wasm.js"));
    document.head.appendChild(el);
  });
  return scriptPromise;
}

/** Boots SQLite in the browser and seeds it. Safe to call many times. */
export function getDb(): Promise<SqlJsDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    const initSqlJs = await loadScript();
    const SQL = await initSqlJs({ locateFile: () => "/sqljs/sql-wasm.wasm" });
    const db = new SQL.Database();
    const { statements } = generateDataset();
    // One giant exec() overflows the wasm stack, so seed in small batches.
    for (const stmt of statements) db.exec(stmt);
    return db;
  })();
  return dbPromise;
}

/** Full (untruncated) rows, used for grading. */
async function runAll(sql: string): Promise<(string | number | null)[][] | null> {
  try {
    const db = await getDb();
    const res = db.exec(sql.trim().replace(/;\s*$/, ""));
    if (!res.length) return [];
    const last = res[res.length - 1];
    return last.values.map((r) =>
      r.map((v) => (v instanceof Uint8Array ? "<blob>" : v)),
    ) as (string | number | null)[][];
  } catch {
    return null;
  }
}

/** Runs SQL and returns the LAST result set (so trailing SELECTs win). */
export async function runQuery(sql: string): Promise<QueryOutcome> {
  const trimmed = sql.trim().replace(/;\s*$/, "");
  if (!trimmed) return { error: "Query vazia." };
  try {
    const db = await getDb();
    const t0 = performance.now();
    const results = db.exec(trimmed);
    const ms = Math.round(performance.now() - t0);
    if (!results.length) {
      return { columns: [], rows: [], truncated: false, totalRows: 0, ms };
    }
    const last = results[results.length - 1];
    const rows = last.values.map((r) =>
      r.map((v) => (v instanceof Uint8Array ? "<blob>" : v)),
    ) as (string | number | null)[][];
    return {
      columns: last.columns,
      rows: rows.slice(0, MAX_ROWS),
      truncated: rows.length > MAX_ROWS,
      totalRows: rows.length,
      ms,
    };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

const norm = (v: string | number | null): string => {
  if (v === null) return "<null>";
  if (typeof v === "number") return (Math.round(v * 1e6) / 1e6).toString();
  const asNum = Number(v);
  if (v.trim() !== "" && !Number.isNaN(asNum)) return (Math.round(asNum * 1e6) / 1e6).toString();
  return v.trim().toLowerCase();
};

const fingerprint = (rows: (string | number | null)[][], ordered: boolean): string => {
  const lines = rows.map((r) => r.map(norm).join("|"));
  if (!ordered) lines.sort();
  return lines.join("\n");
};

export interface CheckResult {
  ok: boolean;
  message: string;
  actual?: QueryResult;
  expected?: QueryResult;
}

/**
 * Grades an attempt by executing the reference solution live and diffing the
 * result sets. Column *names* are ignored (aliases are a style choice); column
 * count and values always matter, row order only when the exercise is about it.
 */
export async function checkAnswer(
  attempt: string,
  solution: string,
  opts: { orderMatters?: boolean } = {},
): Promise<CheckResult> {
  const got = await runQuery(attempt);
  if (isError(got)) return { ok: false, message: `Erro de SQL: ${got.error}` };

  const want = await runQuery(solution);
  if (isError(want)) {
    return { ok: false, message: `A query de referência falhou: ${want.error}` };
  }

  const gotAll = await runAll(attempt);
  const wantAll = await runAll(solution);
  if (gotAll === null || wantAll === null) {
    return { ok: false, message: "Não foi possível comparar os resultados." };
  }

  if (gotAll.length !== wantAll.length) {
    return {
      ok: false,
      message: `Número de linhas diferente: você retornou ${gotAll.length}, o esperado são ${wantAll.length}.`,
      actual: got,
      expected: want,
    };
  }
  if (gotAll.length > 0 && gotAll[0].length !== wantAll[0].length) {
    return {
      ok: false,
      message: `Número de colunas diferente: você retornou ${gotAll[0].length}, o esperado são ${wantAll[0].length}.`,
      actual: got,
      expected: want,
    };
  }

  const ordered = opts.orderMatters === true;
  if (fingerprint(gotAll, ordered) === fingerprint(wantAll, ordered)) {
    return { ok: true, message: "Resultado idêntico ao gabarito.", actual: got };
  }
  if (ordered && fingerprint(gotAll, false) === fingerprint(wantAll, false)) {
    return {
      ok: false,
      message:
        "Os valores estão certos, mas a ordem das linhas não. Este exercício depende do ORDER BY.",
      actual: got,
      expected: want,
    };
  }
  return {
    ok: false,
    message:
      "As linhas batem em quantidade mas não em conteúdo. Compare sua saída com o gabarito abaixo.",
    actual: got,
    expected: want,
  };
}
