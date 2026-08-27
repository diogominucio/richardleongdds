"use client";

import { useState } from "react";
import { AI_RULES, HALLUCINATION_DRILLS, PROMPT_RECIPES } from "../data/ai";
import { CodeBlock } from "./CodeBlock";
import { Callout, Card, Pill, SectionTitle } from "./ui";

function PromptCard({ recipe }: { recipe: (typeof PROMPT_RECIPES)[number] }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 p-4 text-left"
      >
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-100">{recipe.title}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{recipe.when}</p>
        </div>
        <span className="mt-1 shrink-0 text-slate-500">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-slate-700/60 p-4">
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-700 bg-slate-900/80 p-3 font-mono text-[12px] leading-relaxed text-slate-200">
            {recipe.prompt}
          </pre>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(recipe.prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white active:bg-blue-700"
          >
            {copied ? "Copiado" : "Copiar prompt"}
          </button>
          <Callout kind="info">{recipe.why}</Callout>
        </div>
      )}
    </div>
  );
}

function HallucinationCard({ drill }: { drill: (typeof HALLUCINATION_DRILLS)[number] }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <Pill tone="rose">bug plantado</Pill>
        <h3 className="text-sm font-semibold text-slate-100">{drill.title}</h3>
      </div>
      <p className="text-sm leading-relaxed text-slate-300">{drill.scenario}</p>

      <CodeBlock code={drill.aiSql} caption="O que a IA devolveu" />

      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 active:bg-slate-800"
        >
          Achou o erro? Revelar
        </button>
      ) : (
        <div className="space-y-3">
          <Callout kind="warn">{drill.bug}</Callout>
          <Callout kind="tip">{drill.fix}</Callout>
          <CodeBlock code={drill.goodSql} caption="Versão correta — rode as duas e compare" />
        </div>
      )}
    </Card>
  );
}

export function AiTab() {
  return (
    <div>
      <h1 className="text-xl font-bold text-slate-50">AI Fluency</h1>
      <p className="mt-1 text-sm text-slate-400">
        Um dos 4 eixos de avaliação. O guia pede que você use a IA como acelerador e consiga
        validar o que ela produz — não que você a evite.
      </p>

      <SectionTitle hint="Copie e cole na aba AI Assistant do CoderPad.">
        Prompts prontos
      </SectionTitle>
      <div className="space-y-2.5">
        {PROMPT_RECIPES.map((r) => (
          <PromptCard key={r.id} recipe={r} />
        ))}
      </div>

      <SectionTitle>Regras de ouro</SectionTitle>
      <div className="space-y-2.5">
        {AI_RULES.map((r, i) => (
          <Card key={i}>
            <h3 className="text-sm font-semibold text-slate-100">{r.rule}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{r.detail}</p>
          </Card>
        ))}
      </div>

      <SectionTitle hint="Todas as queries com bug RODAM. Elas só mentem — que é o caso perigoso.">
        Caçar alucinação
      </SectionTitle>
      <div className="space-y-3">
        {HALLUCINATION_DRILLS.map((d) => (
          <HallucinationCard key={d.id} drill={d} />
        ))}
      </div>
    </div>
  );
}
