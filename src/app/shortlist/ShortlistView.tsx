"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { CompareTable } from "@/components/CompareTable";
import { ErrorBlock, Gate, Skeletons } from "@/components/Gate";
import { SampleTag, ScoreRing, budgetText, occLabel } from "@/components/cards";
import { allIn, inr } from "@/components/listing-utils";
import { listListings, listMatches, listShortlist, toggleShortlist, type MatchResult } from "@/lib/data";
import type { Listing, ShortlistItem, ShortlistType } from "@/lib/types";

function List() {
  const [tab, setTab] = useState<ShortlistType>("listing");
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [flats, setFlats] = useState<Listing[]>([]);
  const [people, setPeople] = useState<MatchResult[]>([]);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [undo, setUndo] = useState<ShortlistItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(() => {
    setState("loading");
    Promise.all([listShortlist(), listListings(), listMatches().catch(() => [] as MatchResult[])])
      .then(([i, l, m]) => { setItems(i); setFlats(l); setPeople(m); setState("ready"); }).catch(() => setState("error"));
  }, []);
  useEffect(load, [load]);

  const mine = (t: ShortlistType) => items.filter((i) => i.target_type === t);
  async function remove(it: ShortlistItem) {
    setItems((c) => c.filter((x) => x !== it)); setPicked((c) => c.filter((x) => x !== it.target_id));
    await toggleShortlist(it.target_type, it.target_id).catch(() => load());
    setUndo(it);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setUndo(null), 5000);
  }
  async function restore() {
    if (!undo) return;
    const it = undo; setUndo(null);
    await toggleShortlist(it.target_type, it.target_id).catch(() => {});
    setItems((c) => [it, ...c]);
  }
  if (state === "error") return <ErrorBlock onRetry={load} />;
  if (state === "loading") return <Skeletons h="h-28" />;

  const flatItems = mine("listing"), peopleItems = mine("profile");
  const toCompare = flats.filter((f) => picked.includes(f.id));
  const toggle = (id: string) => setPicked((c) => c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]);

  return (
    <div>
      <div role="tablist" aria-label="Shortlist" className="flex border-b border-line">
        {([["listing", `Flats (${flatItems.length})`], ["profile", `People (${peopleItems.length})`]] as const).map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-12 flex-1 border-b-2 px-4 font-semibold transition-colors duration-200 ${tab === t ? "border-ink" : "border-transparent text-ink-2"}`}>{label}</button>))}
      </div>

      <div role="tabpanel" className="mt-5">
        {tab === "listing" ? (flatItems.length === 0 ? (
          <div className="py-6"><p className="font-semibold">Nothing saved yet.</p><p className="text-ink-2">Tap the heart on a flat to keep it here.</p><div className="mt-4"><Button href="/flats">Browse flats</Button></div></div>
        ) : (
          <>
            <ul className="space-y-3">
              {flatItems.map((it) => { const l = flats.find((f) => f.id === it.target_id); return (
                <li key={it.target_id} className="flex items-center gap-3 rounded-md border border-line p-3">
                  {l && <label className="flex min-h-12 min-w-12 items-center justify-center"><input type="checkbox" checked={picked.includes(l.id)} disabled={!picked.includes(l.id) && picked.length >= 3}
                    onChange={() => toggle(l.id)} className="h-5 w-5 accent-[var(--c-ink)]" /><span className="sr-only">Compare {l.title}</span></label>}
                  <div className="min-w-0 flex-1">
                    {l ? (<><Link href={`/flats/${l.id}`} className="block font-semibold underline-offset-4 hover:underline">{l.title.replace(/^Sample — /, "")} {l.sample && <SampleTag />}</Link>
                      <p className="text-sm text-ink-2">≈ {inr(allIn(l))} / month all-in · {l.sector}</p></>) : <p className="text-ink-2">This flat is no longer listed.</p>}
                  </div>
                  <button type="button" onClick={() => remove(it)} className="min-h-12 px-2 text-sm font-semibold underline underline-offset-4">Remove</button>
                </li>); })}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button disabled={picked.length < 2} onClick={() => setComparing(true)}>{picked.length < 2 ? "Compare (select 2–3)" : `Compare ${picked.length}`}</Button>
              {picked.length >= 3 && <span className="text-sm text-ink-2">Max 3</span>}
            </div>
            {comparing && toCompare.length >= 2 && <div className="mt-6"><h2 className="mb-3 font-display text-xl font-bold">Compare</h2><CompareTable flats={toCompare} /></div>}
          </>
        )) : (peopleItems.length === 0 ? (
          <div className="py-6"><p className="font-semibold">Nothing saved yet.</p><p className="text-ink-2">Tap the heart on a person to keep them here.</p><div className="mt-4"><Button href="/people">Browse people</Button></div></div>
        ) : (
          <ul className="space-y-3">
            {peopleItems.map((it) => { const p = people.find((x) => x.id === it.target_id); return (
              <li key={it.target_id} className="flex items-center gap-3 rounded-md border border-line p-3">
                {p && <ScoreRing score={Math.round(p.score)} />}
                <div className="min-w-0 flex-1">
                  {p ? (<><Link href={`/people/${p.id}`} className="font-semibold underline-offset-4 hover:underline">{p.first_name}</Link> {p.sample && <SampleTag />}
                    <p className="text-sm text-ink-2">{occLabel[p.occupation]} · {budgetText(p)}</p></>) : <p className="text-ink-2">This profile isn&apos;t available.</p>}
                </div>
                <button type="button" onClick={() => remove(it)} className="min-h-12 px-2 text-sm font-semibold underline underline-offset-4">Remove</button>
              </li>); })}
          </ul>
        ))}
      </div>
      {undo && (
        <div role="status" className="fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center justify-between rounded-md bg-ink px-4 text-white lg:bottom-6">
          <span>Removed.</span><button type="button" onClick={restore} className="min-h-12 font-semibold underline underline-offset-4">Undo</button>
        </div>
      )}
    </div>
  );
}

export function ShortlistView() {
  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-bold lg:text-3xl">Your shortlist</h1>
      <Gate skeleton={<Skeletons h="h-28" />}>{() => <List />}</Gate>
    </div>
  );
}
