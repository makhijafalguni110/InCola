"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import type { Listing } from "@/lib/types";
import type { MatchResult } from "@/lib/data";
import { Icon } from "./Icon";
import { Placeholder } from "./Placeholder";
import { allIn, fitLabel, fmtDate, inr, moveInCost, perSqft } from "./listing-utils";

export function SampleTag() {
  return <span className="inline-block rounded-full border border-ink bg-white px-2.5 text-xs font-semibold">Sample</span>;
}

export function HeartButton({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  const reduce = useReducedMotion();
  return (
    <button type="button" onClick={onToggle} aria-pressed={on} aria-label={label}
      className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-ink">
      <motion.span key={String(on)} initial={false} animate={on && !reduce ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={{ duration: 0.25 }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill={on ? "var(--c-accent)" : "none"} stroke={on ? "var(--c-accent)" : "currentColor"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9Z" />
        </svg>
      </motion.span>
    </button>
  );
}

export function ListingCard({ listing: l, fit, shortlisted, onToggle, extra }: {
  listing: Listing; fit?: { score: number; reasons: { kind: string; text: string }[] }; shortlisted: boolean; onToggle: () => void; extra?: ReactNode;
}) {
  const f = fit ? fitLabel(fit.score, fit.reasons) : null;
  return (
    <article className="relative rounded-md border border-line bg-white transition-colors hover:border-ink">
      <Link href={`/flats/${l.id}`} className="block rounded-md p-3 pb-4">
        <Placeholder caption={`PHOTO: ${l.kind === "whole_flat" ? "living room" : "bedroom"}, ${l.sector}`} className="[&_figcaption]:text-xs" />
        <p className="mt-3 text-sm text-ink-2">{l.title.replace(/^Sample — /, "")}</p>
        <p className="font-display text-2xl font-bold">≈ {inr(allIn(l))}<span className="text-base font-normal text-ink-2"> / month all-in</span></p>
        <p className="text-sm text-ink-2">{inr(moveInCost(l))} to move in · {l.room_size_sqft} sq ft · {inr(perSqft(l))}/sq ft</p>
        {l.verified_at && l.verified_by && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-verified px-3 py-1 text-xs font-medium"><Icon name="shield" size={16} />Incola Verified · {fmtDate(l.verified_at)} · {l.verified_by}</p>}
        {f && (
          <p className="mt-2 inline-flex items-start gap-1.5 text-sm font-medium">
            <Icon name={f.good ? "check" : "tilde"} size={18} className="mt-0.5 shrink-0" />{f.text}
          </p>
        )}
      </Link>
      {l.sample && <div className="absolute left-5 top-5"><SampleTag /></div>}
      <div className="absolute right-4 top-4"><HeartButton on={shortlisted} onToggle={onToggle} label={shortlisted ? `Remove ${l.title} from shortlist` : `Save ${l.title}`} /></div>
      {extra}
    </article>
  );
}

export function ScoreRing({ score, size = 56 }: { score: number; size?: number }) {
  const reduce = useReducedMotion();
  const stroke = size >= 72 ? 6 : 4, r = (size - stroke) / 2, c = size / 2;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${score} percent compatible`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--c-paper)" strokeWidth={stroke} />
        <motion.circle cx={c} cy={c} r={r} fill="none" stroke="var(--c-accent)" strokeWidth={stroke} strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: score / 100 }} viewport={{ once: true }} transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
          {...(reduce ? { animate: { pathLength: score / 100 } } : {})} />
      </svg>
      <span className={`absolute font-semibold ${size >= 72 ? "text-lg" : "text-sm"}`}>{score}%</span>
    </div>
  );
}

const KIND = { same: { icon: "check", sr: "You match", } , close: { icon: "tilde", sr: "Close" }, differ: { icon: "bubble", sr: "Talk about" } } as const;
export function ReasonList({ items }: { items: { kind: "same" | "close" | "differ"; text: string }[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((r, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <Icon name={KIND[r.kind].icon} size={18} className="mt-0.5 shrink-0" />
          <span><span className="sr-only">{KIND[r.kind].sr}: </span>{r.text}</span>
        </li>
      ))}
    </ul>
  );
}

export const occLabel = { student: "Student", professional: "Professional", other: "Other" } as const;
export const budgetText = (p: { budget_min: number | null; budget_max: number | null }) =>
  p.budget_min && p.budget_max ? `${inr(p.budget_min)} – ${inr(p.budget_max)}` : "Budget not set";

export function PersonCard({ person: p, shortlisted, onToggle, onMessage, busy }: {
  person: MatchResult; shortlisted: boolean; onToggle: () => void; onMessage: () => void; busy?: boolean;
}) {
  const score = Math.round(p.score);
  const top = [...p.reasons].slice(0, 3);
  return (
    <article className="relative rounded-md border border-line bg-white p-4 transition-colors hover:border-ink">
      <Link href={`/people/${p.id}`} className="block rounded-md" aria-label={`${p.first_name}, ${score}% compatible. View profile`}>
        <div className="flex items-center gap-4 pr-12">
          <ScoreRing score={score} />
          <div>
            <h3 className="font-display text-xl font-bold">{p.first_name}{p.sample && <span className="ml-2 align-middle"><SampleTag /></span>}</h3>
            <p className="text-sm text-ink-2">{occLabel[p.occupation]}{p.preferred_sectors.length ? ` · ${p.preferred_sectors.slice(0, 2).join(", ")}` : ""}</p>
            <p className="text-sm text-ink-2">{budgetText(p)}</p>
          </div>
        </div>
        <div className="mt-4"><ReasonList items={top} /></div>
      </Link>
      <div className="absolute right-3 top-3"><HeartButton on={shortlisted} onToggle={onToggle} label={shortlisted ? `Remove ${p.first_name} from shortlist` : `Shortlist ${p.first_name}`} /></div>
      <div className="mt-4"><button type="button" onClick={onMessage} disabled={busy}
        className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent-btn px-5 font-semibold text-white hover:bg-accent-btn-hover disabled:bg-paper disabled:text-ink-2">Message {p.first_name}</button></div>
    </article>
  );
}
