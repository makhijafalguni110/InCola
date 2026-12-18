"use client";
import { useState } from "react";
import { TalkButton } from "./TalkButton";

const LOOKING = [
  "Tell us what you need",
  "Answer 12 short questions about daily life",
  "See flats and people that fit, with reasons",
  "Visit, then decide. No token before you see it.",
];
const OWNERS = ["Call or message us.", "We visit your flat and check the papers.", "We list it. You meet people we've matched."];

function Looking() {
  return (
    <ol className="space-y-4">
      {LOOKING.map((t, i) => (
        <li key={t} className="flex gap-4"><span className="font-display text-xl font-bold text-accent">{i + 1}</span><span>{t}</span></li>
      ))}
    </ol>
  );
}
function Owners() {
  return (
    <div>
      <ol className="space-y-4 text-lg">
        {OWNERS.map((t, i) => (
          <li key={t} className="flex gap-4"><span className="font-display text-xl font-bold text-accent">{i + 1}.</span><span>{t}</span></li>
        ))}
      </ol>
      <div className="mt-6"><TalkButton size="lg">Talk to us about my flat</TalkButton></div>
    </div>
  );
}

export function HowItWorks() {
  const [tab, setTab] = useState<"looking" | "owners">("looking");
  const tabs = [["looking", "I'm looking"], ["owners", "I'm renting out"]] as const;
  return (
    <div>
      <div role="tablist" aria-label="Who are you" className="mb-6 flex border border-line lg:hidden">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`min-h-12 flex-1 px-3 text-base font-semibold ${tab === k ? "bg-ink text-white" : "bg-white text-ink"}`}>{l}</button>
        ))}
      </div>
      <div className="grid gap-12 lg:grid-cols-2">
        <div className={tab === "looking" ? "" : "hidden lg:block"}>
          <h3 className="mb-4 hidden font-display text-xl font-bold lg:block">I&apos;m looking</h3>
          <Looking />
        </div>
        <div id="owners" className={tab === "owners" ? "" : "hidden lg:block"}>
          <h3 className="mb-4 hidden font-display text-xl font-bold lg:block">I&apos;m renting out</h3>
          <Owners />
        </div>
      </div>
    </div>
  );
}
