"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AiTab } from "@/sql-trainer/components/AiTab";
import { CardsTab } from "@/sql-trainer/components/CardsTab";
import { CasesTab } from "@/sql-trainer/components/CasesTab";
import { DrillsTab } from "@/sql-trainer/components/DrillsTab";
import { FundamentalsTab } from "@/sql-trainer/components/FundamentalsTab";
import { HomeTab } from "@/sql-trainer/components/HomeTab";
import { PlaygroundTab } from "@/sql-trainer/components/PlaygroundTab";
import { TABS, TabId } from "@/sql-trainer/components/tabs";
import { getDb } from "@/sql-trainer/lib/db";

type DbState = "loading" | "ready" | "error";

export default function SqlTrainerPage() {
  const [tab, setTab] = useState<TabId>("inicio");
  const [db, setDb] = useState<DbState>("loading");
  const [dbError, setDbError] = useState<string>("");
  const [playgroundSql, setPlaygroundSql] = useState(
    "SELECT DATE(sent_at) AS d, COUNT(*) AS sends\nFROM notifications_sent\nWHERE sent_at >= '2025-06-05' AND sent_at < '2025-06-16'\nGROUP BY d\nORDER BY d;",
  );
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    getDb().then(
      () => setDb("ready"),
      (e: unknown) => {
        setDb("error");
        setDbError(e instanceof Error ? e.message : String(e));
      },
    );
  }, []);

  const go = useCallback((t: TabId) => {
    setTab(t);
    main.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  const openInPlayground = useCallback(
    (sql: string) => {
      setPlaygroundSql(sql);
      go("playground");
    },
    [go],
  );

  return (
    <div className="min-h-dvh bg-slate-900 text-slate-100">
      {db !== "ready" && (
        <div
          className={`px-4 py-2 text-center text-xs ${
            db === "error" ? "bg-rose-900/60 text-rose-200" : "bg-blue-900/50 text-blue-200"
          }`}
        >
          {db === "loading"
            ? "Carregando o banco de dados no navegador..."
            : `Não foi possível iniciar o banco: ${dbError}`}
        </div>
      )}

      <main ref={main} className="mx-auto max-w-2xl px-4 pb-28 pt-5">
        {tab === "inicio" && <HomeTab onNavigate={go} />}
        {tab === "fundamentos" && <FundamentalsTab onOpenInPlayground={openInPlayground} />}
        {tab === "drills" && <DrillsTab />}
        {tab === "cases" && <CasesTab onOpenInPlayground={openInPlayground} />}
        {tab === "ai" && <AiTab />}
        {tab === "playground" && (
          <PlaygroundTab sql={playgroundSql} onSqlChange={setPlaygroundSql} />
        )}
        {tab === "cards" && <CardsTab />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-700/70 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl pb-[env(safe-area-inset-bottom)]">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                tab === t.id ? "text-blue-400" : "text-slate-500 active:text-slate-300"
              }`}
            >
              <span aria-hidden className="text-base leading-none">
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
