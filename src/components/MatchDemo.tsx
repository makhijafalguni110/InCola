"use client";
import { useState } from "react";
import { QUESTIONS } from "@/content/questions";
import { OptionCard } from "./OptionCard";

/** Static teaser using the real Friday-night question; selection is local only, nothing is saved. */
export function MatchDemo() {
  const q = QUESTIONS.find((x) => x.id === "q3")!;
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="rounded-md border border-line bg-white p-5">
      <p className="font-display text-xl font-bold">{q.scenario}</p>
      <div role="radiogroup" aria-label={q.scenario} className="mt-4 space-y-3">
        {q.options.map((o, i) => (
          <OptionCard key={o.id} label={o.label} selected={sel === o.id} onSelect={() => setSel(o.id)} tabbable={sel ? sel === o.id : i === 0} />
        ))}
      </div>
      <p className="mt-4 border-t border-line pt-4 text-sm text-ink-2">
        <span className="font-semibold text-ink">Example of a match explanation:</span> You both sleep before midnight. You differ on guests.
      </p>
    </div>
  );
}
