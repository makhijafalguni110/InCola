"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { CostCard } from "@/components/CostCard";
import { ErrorBlock, Skeletons } from "@/components/Gate";
import { Icon } from "@/components/Icon";
import { Placeholder } from "@/components/Placeholder";
import { ReportSheet } from "@/components/ReportSheet";
import { Sheet } from "@/components/Sheet";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { HeartButton, SampleTag } from "@/components/cards";
import { allIn, costRows, FURNISHING, fmtDate, GENDER, inr, moveInCost, perSqft } from "@/components/listing-utils";
import { useShortlist } from "@/components/useShortlist";
import { CHECK_GROUPS, CHECK_TOTAL } from "@/content/checklist";
import { SUPPORT } from "@/content/site";
import { getCurrentUser } from "@/lib/auth";
import { createVisitRequest, getListing, getMyProfile, startConversation } from "@/lib/data";
import { listingFit } from "@/lib/matching";
import type { Listing, Profile } from "@/lib/types";

const TIMES = ["Morning", "Afternoon", "Evening", "Any time"];
const REPORT_REASONS = ["Not as shown", "Asked for token money", "Seems to be a broker", "Other"];

function Gallery({ l }: { l: Listing }) {
  const rooms = ["living room", "bedroom", "bathroom", "kitchen"];
  const by = l.verified_by ?? "us";
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="flex snap-x snap-mandatory overflow-x-auto" tabIndex={0} aria-label="Photos"
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {rooms.map((r) => <div key={r} className="w-full shrink-0 snap-center"><Placeholder caption={`PHOTO: ${r}, taken by ${by}`} /></div>)}
      </div>
      <p className="mt-1 text-sm text-ink-2" aria-live="polite">{i + 1} / {rooms.length}</p>
    </div>
  );
}

function RuleBanner() {
  return (
    <div className="flex items-start gap-3 border-l-[3px] border-ink bg-paper p-4">
      <Icon name="shield" className="mt-0.5 shrink-0" />
      <p className="font-semibold">Never pay token money before you&apos;ve seen the flat.</p>
    </div>
  );
}

export function FlatDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sl = useShortlist();
  const [l, setL] = useState<Listing | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  const [visit, setVisit] = useState(false);
  const [report, setReport] = useState(false);
  const [checkedOpen, setCheckedOpen] = useState(false);
  const checkedId = useId();
  const [msgBusy, setMsgBusy] = useState(false);

  const load = useCallback(() => {
    setError(false); setL(undefined);
    getListing(id).then(async (x) => { setL(x); setProfile(await getMyProfile().catch(() => null)); }).catch(() => setError(true));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorBlock onRetry={load} />;
  if (l === undefined) return <Skeletons n={3} h="h-56" />;
  if (l === null) return <div className="py-8"><h1 className="font-display text-2xl font-bold">This flat is no longer listed.</h1><div className="mt-4"><Button href="/flats">See other flats</Button></div></div>;

  const fit = profile ? listingFit(profile, l) : null;
  const done = CHECK_GROUPS.flatMap((g) => g.items).filter((i) => l.checklist?.[i.key]);
  const saved = sl.has("listing", l.id);

  async function messageHost() {
    if (!l?.host_profile_id) return;
    setMsgBusy(true);
    try { if (!(await getCurrentUser())) return router.push("/signin"); router.push(`/messages/${await startConversation(l.host_profile_id!, l.id)}`); }
    finally { setMsgBusy(false); }
  }

  const actions = (
    <div className="space-y-3">
      <div className="hidden lg:block"><Button fullWidth size="lg" onClick={() => setVisit(true)}>Request a visit</Button></div>
      {l.host_profile_id && <Button fullWidth variant="secondary" loading={msgBusy} onClick={messageHost}>Message host</Button>}
      <div className="flex items-center gap-2">
        <HeartButton on={saved} onToggle={() => sl.toggle("listing", l.id)} label={saved ? "Remove from shortlist" : "Save to shortlist"} />
        <span className="text-sm font-medium">{saved ? "Saved" : "Save"}</span>
        <button type="button" onClick={() => setReport(true)} className="ml-auto min-h-12 text-sm font-semibold underline underline-offset-4">Report this listing</button>
      </div>
      {sl.error && <p role="alert" className="text-sm text-error">{sl.error}</p>}
    </div>
  );

  return (
    <div>
      <Link href="/flats" className="inline-flex min-h-12 items-center gap-1 font-semibold"><Icon name="back" size={20} />All flats</Link>
      <div className="mt-2 lg:grid lg:grid-cols-[7fr_5fr] lg:gap-10">
        <div className="space-y-6">
          <Gallery l={l} />
          <div>
            <h1 className="font-display text-2xl font-bold lg:text-3xl">{l.title.replace(/^Sample — /, "")} {l.sample && <span className="align-middle"><SampleTag /></span>}</h1>
            <p className="mt-1 text-ink-2">{l.sector}, Gurugram · {l.locality}</p>
            {l.verified_at && l.verified_by && <div className="mt-3"><VerifiedBadge date={fmtDate(l.verified_at)} verifier={l.verified_by} /></div>}
          </div>
          <div className="lg:hidden"><RuleBanner /></div>

          <section>
            <h2 className="font-display text-xl font-bold">Why it fits you</h2>
            {fit && fit.reasons.length ? (
              <ul className="mt-3 space-y-2">{fit.reasons.slice(0, 4).map((r, i) => (
                <li key={i} className="flex items-start gap-2"><Icon name={r.kind === "same" ? "check" : "tilde"} size={20} className="mt-0.5 shrink-0" />{r.text}</li>))}</ul>
            ) : <p className="mt-2 text-ink-2">Answer 12 questions to see why this fits you. <Link href="/onboarding?step=3" className="font-semibold text-accent underline underline-offset-4">Answer them</Link></p>}
          </section>

          <CostCard allIn={inr(allIn(l))} moveIn={inr(moveInCost(l))} rows={costRows(l)} />

          <section>
            <h2 className="font-display text-xl font-bold">Room and terms</h2>
            <dl className="mt-2 border-t border-line text-sm">
              {[["Room size", `${l.room_size_sqft} sq ft · ${inr(perSqft(l))}/sq ft`], ["Furnishing", FURNISHING[l.furnishing]], ["Suits", GENDER[l.gender_pref]],
                ["Lock-in", `${l.lock_in_months} months`], ["Notice", `${l.notice_days} days`], ["Available from", fmtDate(l.available_from)]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5"><dt className="text-ink-2">{k}</dt><dd className="font-semibold">{v}</dd></div>))}
            </dl>
            {l.description && <p className="mt-3 text-ink-2">{l.description}</p>}
          </section>

          <section>
            <button type="button" onClick={() => setCheckedOpen((o) => !o)} aria-expanded={checkedOpen} aria-controls={checkedId}
              className="flex min-h-12 w-full items-center justify-between gap-2 border-y border-line text-left">
              <span><span className="font-display text-xl font-bold">What we checked</span><span className="block text-sm text-ink-2">{done.length} of {CHECK_TOTAL} checks done · tap to see</span></span>
              <Icon name="chevron" className={`transition-transform duration-200 ${checkedOpen ? "rotate-180" : ""}`} />
            </button>
            <div id={checkedId} className={`grid transition-[grid-template-rows] duration-200 ease-out ${checkedOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden" inert={!checkedOpen}>
                <ul className="space-y-1.5 py-3 text-sm">{done.map((i) => <li key={i.key} className="flex items-start gap-2"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-verified-ink" />{i.seen}</li>)}
                  {done.length === 0 && <li className="text-ink-2">No individual checks recorded.</li>}</ul>
                <p className="pb-2 text-sm text-ink-2">Verified {fmtDate(l.verified_at)} by {l.verified_by}. Valid until {fmtDate(l.verification_expires_at)}.</p>
              </div>
            </div>
          </section>
          <div className="lg:hidden">{actions}</div>
        </div>

        <aside className="mt-6 hidden lg:block">
          <div className="sticky top-20 space-y-4 rounded-md border border-line p-5">
            <p className="font-display text-3xl font-bold">≈ {inr(allIn(l))}<span className="text-base font-normal text-ink-2"> / month all-in</span></p>
            <p className="text-sm text-ink-2">≈ {inr(moveInCost(l))} to move in</p>
            {actions}
            <RuleBanner />
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-white p-3 lg:hidden">
        <Button fullWidth size="lg" onClick={() => setVisit(true)}>Request a visit</Button>
      </div>
      <VisitSheet open={visit} onClose={() => setVisit(false)} listing={l} />
      <ReportSheet open={report} onClose={() => setReport(false)} type="listing" targetId={l.id} title="Report this listing" reasons={REPORT_REASONS} />
    </div>
  );
}

function VisitSheet({ open, onClose, listing }: { open: boolean; onClose: () => void; listing: Listing }) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() + (i + 1) * 86400000); return { key: d.toISOString().slice(0, 10), label: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) }; });
  const [day, setDay] = useState(days[0].key);
  const [time, setTime] = useState("Any time");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"form" | "sending" | "sent" | "error" | "anon">("form");
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (open) setState("form"); }, [open]);
  async function send() {
    setState("sending");
    try {
      if (!(await getCurrentUser())) return setState("anon");
      await createVisitRequest(listing.id, `${days.find((d) => d.key === day)?.label} · ${time}`, note);
      setState("sent");
    } catch { setState("error"); }
  }
  return (
    <Sheet open={open} title="Request a visit" onClose={onClose}
      footer={state === "sent" ? <Button fullWidth variant="secondary" onClick={onClose}>Done</Button> : state === "anon" ? <Button fullWidth href="/signin">Sign in to continue</Button>
        : <Button fullWidth loading={state === "sending"} onClick={send}>Send request</Button>}>
      {state === "sent" ? (
        <div role="status" className="space-y-3 py-2">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--c-verified-ink)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
          <p className="font-semibold">Request sent. NestIt will call you within 2 hours ({SUPPORT.hours}) to confirm a time.</p>
          <p className="text-sm text-ink-2">We don&apos;t come along on visits. Call us anytime.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <fieldset><legend className="font-semibold">Preferred day</legend>
            <div className="mt-2 flex flex-wrap gap-2">{days.map((d) => <Chip2 key={d.key} on={day === d.key} onClick={() => setDay(d.key)}>{d.label}</Chip2>)}</div></fieldset>
          <fieldset><legend className="font-semibold">Preferred time</legend>
            <div className="mt-2 flex flex-wrap gap-2">{TIMES.map((t) => <Chip2 key={t} on={time === t} onClick={() => setTime(t)}>{t}</Chip2>)}</div></fieldset>
          <div><label htmlFor="vnote" className="font-semibold">Note (optional)</label>
            <textarea id="vnote" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-2 w-full rounded-md border border-line bg-paper p-3" />
            <p className="text-right text-xs text-ink-2">{note.length}/200</p></div>
          {state === "error" && <p role="alert" className="text-sm font-medium text-error">We couldn&apos;t send that. Try again.</p>}
          {state === "anon" && <p role="alert" className="text-sm">Please sign in to request a visit.</p>}
        </div>
      )}
    </Sheet>
  );
}

function Chip2({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-12 rounded-full border border-ink px-4 text-sm font-medium ${on ? "bg-ink text-white" : "bg-white"}`}>{children}</button>;
}
