"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorBlock, Gate, Skeletons } from "@/components/Gate";
import { PersonCard } from "@/components/cards";
import { useShortlist } from "@/components/useShortlist";
import { listMatches, startConversation, type MatchResult } from "@/lib/data";

function List() {
  const router = useRouter();
  const sl = useShortlist();
  const [people, setPeople] = useState<MatchResult[] | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState("");
  const load = () => { setError(false); setPeople(null); listMatches().then(setPeople).catch(() => setError(true)); };
  useEffect(load, []);
  async function message(id: string) {
    setBusy(id);
    try { router.push(`/messages/${await startConversation(id)}`); } catch { setError(true); setBusy(""); }
  }
  if (error) return <ErrorBlock onRetry={load} />;
  if (!people) return <Skeletons h="h-64" />;
  if (!people.length) return <div className="py-8"><p className="text-lg font-semibold">No matches yet. We&apos;re growing the list.</p><p className="mt-1 text-ink-2">Check back soon, or widen your budget and sectors in your profile.</p></div>;
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {people.map((p) => (
        <li key={p.id}><PersonCard person={p} shortlisted={sl.has("profile", p.id)} onToggle={() => sl.toggle("profile", p.id)} onMessage={() => message(p.id)} busy={busy === p.id} /></li>))}
    </ul>
  );
}

export function PeopleView() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold lg:text-3xl">People who fit how you live</h1>
      <details className="mt-1 text-ink-2">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2">Compatibility is based on 12 everyday situations. <span className="font-semibold text-accent underline underline-offset-4">How it works</span></summary>
        <p className="pb-3 text-sm">You answered 12 short scenarios. For each one we compare your answer with theirs and weigh what matters most for living together (sleep, cleanliness, guests, smoking). Every score shows its reasons.</p>
      </details>
      <div className="mt-4">
        <Gate skeleton={<Skeletons h="h-64" />}>
          {(me) => !me.hasAnswers ? (
            <div className="py-8"><p className="text-lg font-semibold">Finish the 12 questions to see matches.</p>
              <div className="mt-4"><Button href="/onboarding?step=3">Finish questions</Button></div></div>
          ) : <List />}
        </Gate>
      </div>
    </div>
  );
}
