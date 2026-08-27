"use client";

import { useMemo, useState } from "react";
import { FLASHCARDS } from "../data/flashcards";
import { useProgress } from "../lib/progress";
import { Pill, ProgressBar } from "./ui";

const TAGS = Array.from(new Set(FLASHCARDS.map((c) => c.tag)));

export function CardsTab() {
  const { progress, rateCard } = useProgress();
  const [tag, setTag] = useState<string | "all">("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    const base = tag === "all" ? FLASHCARDS : FLASHCARDS.filter((c) => c.tag === tag);
    // Cards you marked "de novo" come first, then unseen, then the easy ones.
    return [...base].sort((a, b) => (progress.cards[a.id] ?? -1) - (progress.cards[b.id] ?? -1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag]);

  const card = deck[index % Math.max(deck.length, 1)];
  const mastered = deck.filter((c) => progress.cards[c.id] === 2).length;

  const advance = (bucket: number) => {
    rateCard(card.id, bucket);
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  if (!card) return null;

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">Flashcards</h1>
      <p className="mt-1 text-sm text-slate-400">
        Revisão rápida para os minutos mortos: fila, Uber, café. {FLASHCARDS.length} cartões.
      </p>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-slate-400">
          <span>{mastered} dominados neste baralho</span>
          <span>
            {(index % deck.length) + 1}/{deck.length}
          </span>
        </div>
        <ProgressBar value={mastered} total={deck.length} />
      </div>

      <div className="-mx-4 mt-4 overflow-x-auto px-4">
        <div className="flex gap-2 whitespace-nowrap pb-1">
          <button
            onClick={() => {
              setTag("all");
              setIndex(0);
              setFlipped(false);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              tag === "all" ? "bg-blue-600 text-white" : "border border-slate-700 text-slate-300"
            }`}
          >
            Todos
          </button>
          {TAGS.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTag(t);
                setIndex(0);
                setFlipped(false);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                tag === t ? "bg-blue-600 text-white" : "border border-slate-700 text-slate-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => setFlipped((v) => !v)}
        className="mt-5 flex min-h-[220px] w-full flex-col justify-center rounded-2xl border border-slate-700 bg-slate-800/60 p-6 text-left active:bg-slate-800"
      >
        <Pill tone="violet">{card.tag}</Pill>
        <p className="mt-4 text-lg font-semibold leading-snug text-slate-50">{card.front}</p>
        {flipped ? (
          <p className="mt-4 border-t border-slate-700 pt-4 text-sm leading-relaxed text-emerald-200">
            {card.back}
          </p>
        ) : (
          <p className="mt-4 text-xs text-slate-500">Toque para ver a resposta</p>
        )}
      </button>

      {flipped && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => advance(0)}
            className="flex-1 rounded-xl border border-rose-500/40 bg-rose-500/10 py-3 text-sm font-semibold text-rose-300"
          >
            De novo
          </button>
          <button
            onClick={() => advance(1)}
            className="flex-1 rounded-xl border border-amber-500/40 bg-amber-500/10 py-3 text-sm font-semibold text-amber-300"
          >
            Quase
          </button>
          <button
            onClick={() => advance(2)}
            className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-3 text-sm font-semibold text-emerald-300"
          >
            Sei
          </button>
        </div>
      )}

      {!flipped && (
        <button
          onClick={() => {
            setFlipped(false);
            setIndex((i) => i + 1);
          }}
          className="mt-4 w-full rounded-xl border border-slate-700 py-3 text-sm text-slate-400"
        >
          Pular
        </button>
      )}
    </div>
  );
}
