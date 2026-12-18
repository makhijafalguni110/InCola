"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { ErrorBlock, Skeletons } from "@/components/Gate";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/Sheet";
import { useSupport } from "@/components/SupportProvider";
import { useShortlist } from "@/components/useShortlist";
import { ListingCard } from "@/components/cards";
import { allIn, inr } from "@/components/listing-utils";
import { getCurrentUser } from "@/lib/auth";
import { getMyAnswers, getMyProfile, listListingFits, type ListingFitResult } from "@/lib/data";

const MIN = 5000, MAX = 50000;
type Kind = "both" | "room_in_flat" | "whole_flat";
type Gender = "any" | "women" | "men";
interface F { q: string; sectors: string[]; min: number; max: number; kind: Kind; gender: Gender }
const DEFAULT: F = { q: "", sectors: [], min: MIN, max: MAX, kind: "both", gender: "any" };
const count = (f: F) => (f.sectors.length ? 1 : 0) + (f.min !== MIN || f.max !== MAX ? 1 : 0) + (f.kind !== "both" ? 1 : 0) + (f.gender !== "any" ? 1 : 0);

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex overflow-hidden rounded-md border border-ink">
      {options.map(([v, t]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`min-h-12 flex-1 px-2 text-sm font-medium ${value === v ? "bg-ink text-white" : "bg-white text-ink"}`}>{t}</button>
      ))}
    </div>
  );
}

function Filters({ f, set, sectors, onClear }: { f: F; set: (p: Partial<F>) => void; sectors: string[]; onClear: () => void }) {
  const [sq, setSq] = useState("");
  const [lo, setLo] = useState(f.min), [hi, setHi] = useState(f.max);
  useEffect(() => { setLo(f.min); setHi(f.max); }, [f.min, f.max]);
  useEffect(() => { const t = setTimeout(() => set({ min: lo, max: hi }), 120); return () => clearTimeout(t); }, [lo, hi]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = sectors.filter((s) => s.toLowerCase().includes(sq.toLowerCase()));
  const step = (e: React.KeyboardEvent, cur: number, fn: (n: number) => void) => {
    if (e.shiftKey && (e.key === "ArrowRight" || e.key === "ArrowUp")) { e.preventDefault(); fn(Math.min(MAX, cur + 5000)); }
    if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowDown")) { e.preventDefault(); fn(Math.max(MIN, cur - 5000)); }
  };
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="font-semibold">Budget, all-in</legend>
        <p className="mt-1 text-lg font-semibold" aria-live="polite">{inr(lo)} – {inr(hi)} all-in</p>
        <div className="dual-range">
          <div className="track" />
          <div className="fill" style={{ left: `${((lo - MIN) / (MAX - MIN)) * 100}%`, right: `${100 - ((hi - MIN) / (MAX - MIN)) * 100}%` }} />
          <input type="range" min={MIN} max={MAX} step={1000} value={lo} aria-label="Minimum budget" aria-valuetext={inr(lo)}
            onKeyDown={(e) => step(e, lo, (n) => setLo(Math.min(n, hi - 1000)))} onChange={(e) => setLo(Math.min(Number(e.target.value), hi - 1000))} />
          <input type="range" min={MIN} max={MAX} step={1000} value={hi} aria-label="Maximum budget" aria-valuetext={inr(hi)}
            onKeyDown={(e) => step(e, hi, (n) => setHi(Math.max(n, lo + 1000)))} onChange={(e) => setHi(Math.max(Number(e.target.value), lo + 1000))} />
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">Sector</legend>
        <p className="mt-1 text-sm text-ink-2" aria-live="polite">{f.sectors.length} selected</p>
        <input type="search" value={sq} onChange={(e) => setSq(e.target.value)} aria-label="Search sectors" placeholder="Search sectors"
          className="mt-2 min-h-12 w-full rounded-md border border-line bg-paper px-3" />
        <div className="mt-3 flex flex-wrap gap-2">
          {shown.map((s) => { const on = f.sectors.includes(s); return <Chip key={s} label={s} selected={on} onClick={() => set({ sectors: on ? f.sectors.filter((x) => x !== s) : [...f.sectors, s] })} />; })}
          {shown.length === 0 && <p className="text-sm text-ink-2">No sector matches.</p>}
        </div>
      </fieldset>
      <div><p className="mb-2 font-semibold">Type</p>
        <Seg label="Type" value={f.kind} onChange={(kind) => set({ kind })} options={[["room_in_flat", "Room in a flat"], ["whole_flat", "Whole flat"], ["both", "Both"]]} /></div>
      <div><p className="mb-2 font-semibold">Gender preference</p>
        <Seg label="Gender preference" value={f.gender} onChange={(gender) => set({ gender })} options={[["women", "Women only"], ["men", "Men only"], ["any", "Any"]]} />
        <p className="mt-1 text-sm text-ink-2">Shows listings that suit your preference.</p></div>
      <button type="button" onClick={onClear} className="min-h-12 text-sm font-semibold underline underline-offset-4">Clear all</button>
    </div>
  );
}

export function FlatsView() {
  const support = useSupport();
  const sl = useShortlist();
  const [fits, setFits] = useState<ListingFitResult[] | null>(null);
  const [error, setError] = useState(false);
  const [hasFit, setHasFit] = useState(false);
  const [f, setF] = useState<F>(DEFAULT);
  const [sort, setSort] = useState<"fit" | "cost" | "new" | "">("");
  const [sheet, setSheet] = useState(false);
  const patch = useCallback((p: Partial<F>) => setF((c) => ({ ...c, ...p })), []);

  const load = useCallback(() => {
    setError(false); setFits(null);
    (async () => {
      try {
        const user = await getCurrentUser();
        let personal = false;
        if (user) { const [p, a] = await Promise.all([getMyProfile(), getMyAnswers()]); personal = !!p && !!a && Object.keys(a).length > 0; }
        setHasFit(personal);
        setFits(await listListingFits());
      } catch { setError(true); }
    })();
  }, []);
  useEffect(load, [load]);

  const mode = sort || (hasFit ? "fit" : "new");
  const sectors = useMemo(() => [...new Set((fits ?? []).map((x) => x.listing.sector))].sort(), [fits]);
  const rows = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const out = (fits ?? []).filter(({ listing: l }) => {
      const a = allIn(l);
      return (!f.sectors.length || f.sectors.includes(l.sector)) && a >= f.min && (f.max >= MAX || a <= f.max)
        && (f.kind === "both" || l.kind === f.kind) && (f.gender === "any" || l.gender_pref === f.gender || l.gender_pref === "any")
        && (!q || `${l.title} ${l.sector} ${l.locality}`.toLowerCase().includes(q));
    });
    if (mode === "cost") out.sort((a, b) => allIn(a.listing) - allIn(b.listing));
    else if (mode === "new") out.sort((a, b) => Date.parse(b.listing.verified_at ?? "") - Date.parse(a.listing.verified_at ?? ""));
    else out.sort((a, b) => b.score - a.score);
    return out;
  }, [fits, f, mode]);

  const n = count(f);
  const clear = () => setF(DEFAULT);
  return (
    <div>
      <h1 className="font-display text-2xl font-bold lg:text-3xl">Verified flats in Gurugram</h1>
      <p className="mt-1 text-ink-2">{fits ? `${fits.length} verified. Every one visited by us.` : "Loading flats…"}</p>

      <div className="mt-6 lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-20"><Filters f={f} set={patch} sectors={sectors} onClear={clear} /></div>
        </aside>
        <section>
          <div className="relative">
            <label htmlFor="flat-search" className="sr-only">Search sector or area</label>
            <Icon name="search" className="pointer-events-none absolute left-3 top-3.5" />
            <input id="flat-search" type="search" value={f.q} onChange={(e) => patch({ q: e.target.value })} placeholder="Search sector or area"
              className="min-h-12 w-full rounded-md border border-line bg-paper pl-10 pr-10" />
            {f.q && <button type="button" onClick={() => patch({ q: "" })} aria-label="Clear search" className="absolute right-0 top-0 grid h-12 w-12 place-items-center"><Icon name="x" /></button>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 lg:justify-between">
            <button type="button" onClick={() => setSheet(true)} className="inline-flex min-h-12 items-center gap-2 rounded-md border border-ink px-4 font-semibold lg:hidden">
              Filters{n ? ` · ${n}` : ""}
            </button>
            {n > 0 && <button type="button" onClick={clear} className="min-h-12 text-sm font-semibold underline underline-offset-4 lg:hidden">Clear all</button>}
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-ink-2">Sort</label>
              <select id="sort" value={mode} onChange={(e) => setSort(e.target.value as "fit" | "cost" | "new")} className="min-h-12 rounded-md border border-line bg-white px-3">
                {hasFit && <option value="fit">Best fit for you</option>}
                <option value="cost">Lowest all-in cost</option>
                <option value="new">Newest verified</option>
              </select>
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-2">Sorted by {mode === "fit" ? "fit to your budget, sectors and preferences" : mode === "cost" ? "all-in monthly cost" : "verification date"}. Nobody pays to rank higher.</p>
          <p className="sr-only" aria-live="polite">{fits ? `${rows.length} flats` : ""}</p>
          {sl.error && <p role="alert" className="mt-2 text-sm text-error">{sl.error}</p>}

          <div className="mt-5">
            {error ? <ErrorBlock onRetry={load} /> : !fits ? <Skeletons n={4} h="h-72" /> : fits.length === 0 ? (
              <div className="py-8"><p className="text-lg font-semibold">We&apos;re adding our first flats in Sector 45 and 56.</p><p className="mt-1 text-ink-2">Check back soon, or talk to us.</p>
                <div className="mt-4"><Button variant="secondary" onClick={support.open}>Talk to us</Button></div></div>
            ) : rows.length === 0 ? (
              <div className="py-8"><p className="text-lg font-semibold">No verified flats match yet.</p><p className="mt-1 text-ink-2">We add flats every week. Widen your budget or sectors.</p>
                <div className="mt-4 flex flex-wrap gap-3"><Button onClick={clear}>Clear filters</Button><Button variant="secondary" onClick={support.open}>Tell us what you need</Button></div></div>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {rows.map(({ listing, score, reasons }) => {
                  const fitReasons = mode === "fit" ? reasons.filter((r) => r.kind === "same").slice(0, 3).map((r) => r.text) : [];
                  return (
                    <li key={listing.id}>
                      <ListingCard listing={listing} fit={hasFit ? { score, reasons } : undefined} shortlisted={sl.has("listing", listing.id)} onToggle={() => sl.toggle("listing", listing.id)}
                        extra={fitReasons.length ? <p className="px-3 pb-3 text-xs text-ink-2">Fits: {fitReasons.join("; ")}</p> : null} />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
      <Sheet open={sheet} title="Filters" onClose={() => setSheet(false)}
        footer={<Button fullWidth onClick={() => setSheet(false)}>Show {rows.length} flats</Button>}>
        <Filters f={f} set={patch} sectors={sectors} onClear={clear} />
      </Sheet>
    </div>
  );
}
