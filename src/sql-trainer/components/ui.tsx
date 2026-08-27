"use client";

import { ReactNode } from "react";

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const base =
    "rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4 " +
    (onClick ? "cursor-pointer active:bg-slate-800/80 transition-colors " : "");
  return (
    <div className={base + className} onClick={onClick}>
      {children}
    </div>
  );
}

export function Pill({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "slate" | "blue" | "green" | "amber" | "rose" | "violet";
}) {
  const tones = {
    slate: "bg-slate-700/60 text-slate-300",
    blue: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
    green: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
    rose: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
    violet: "bg-violet-500/15 text-violet-300 border border-violet-500/30",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Callout({
  kind,
  children,
}: {
  kind: "tip" | "warn" | "info";
  children: ReactNode;
}) {
  const map = {
    tip: { border: "border-emerald-500/40", bg: "bg-emerald-500/10", label: "DICA", text: "text-emerald-300" },
    warn: { border: "border-amber-500/40", bg: "bg-amber-500/10", label: "CUIDADO", text: "text-amber-300" },
    info: { border: "border-blue-500/40", bg: "bg-blue-500/10", label: "NOTA", text: "text-blue-300" },
  }[kind];
  return (
    <div className={`rounded-xl border ${map.border} ${map.bg} p-3`}>
      <div className={`mb-1 text-[10px] font-bold tracking-widest ${map.text}`}>{map.label}</div>
      <div className="text-sm leading-relaxed text-slate-200">{children}</div>
    </div>
  );
}

export function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="mb-3 flex items-center gap-1.5 text-sm font-medium text-blue-300 active:text-blue-200"
    >
      <span aria-hidden>&larr;</span> {label}
    </button>
  );
}

export function ProgressBar({ value, total }: { value: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/70">
      <div
        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-3 mt-6 first:mt-0">
      <h2 className="text-base font-bold text-slate-100">{children}</h2>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
