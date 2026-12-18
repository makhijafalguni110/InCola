"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Header } from "@/components/Header";
import { OptionCard } from "@/components/OptionCard";
import { PhoneVerify, verifiedLabel } from "@/components/PhoneVerify";
import { ProgressRing } from "@/components/ProgressRing";
import { TalkButton } from "@/components/TalkButton";
import { QUESTIONS } from "@/content/questions";
import { getCurrentUser } from "@/lib/auth";
import { getMyAnswers, getMyProfile, saveMyAnswers, saveMyProfile } from "@/lib/data/profile";
import type { Answers, AppUser, Profile, Role } from "@/lib/types";
import { SECTORS, ROLES, inr, isHostRole, lifestyleChips, nextMonths, shuffledOptions } from "./helpers";

const DRAFT_KEY = "nestit_onboarding_draft";
type Screen = "role" | "basics" | "questions" | "done" | "hostContact";

type Draft = {
  screen: Screen; qIndex: number; role: Role | null; name: string; occupation: string; gender: string; pref: string;
  budgetMin: number; budgetMax: number; sectors: string[]; moveIn: string; consent: boolean; answers: Answers;
};
const EMPTY: Draft = {
  screen: "role", qIndex: 0, role: null, name: "", occupation: "professional", gender: "", pref: "", budgetMin: 10000,
  budgetMax: 20000, sectors: [], moveIn: "", consent: false, answers: {},
};

function Segmented({ legend, name, value, onChange, options }: { legend: string; name: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex border border-line">
        {options.map(([v, l]) => (
          <label key={v} className="relative flex-1">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="peer sr-only" />
            <span className="flex min-h-12 cursor-pointer items-center justify-center px-2 text-center text-base peer-checked:bg-ink peer-checked:font-semibold peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">{l}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Onboarding() {
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);
  const [d, setD] = useState<Draft>(EMPTY);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [completing, setCompleting] = useState(false);
  const [answersSaved, setAnswersSaved] = useState(false);
  const [phoneDone, setPhoneDone] = useState(false);
  const [sectorQuery, setSectorQuery] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const months = useMemo(() => nextMonths(), []);
  const patch = useCallback((p: Partial<Draft>) => setD((x) => ({ ...x, ...p })), []);

  // Load: user, saved profile/answers, then local draft (draft wins for in-progress edits).
  useEffect(() => {
    (async () => {
      const u = await getCurrentUser();
      if (!u) { router.replace("/signin"); return; }
      setUser(u);
      const [p, a] = await Promise.all([getMyProfile().catch(() => null), getMyAnswers().catch(() => null)]);
      setProfile(p);
      let base: Draft = { ...EMPTY, answers: a ?? {} };
      if (p) {
        base = { ...base, role: p.role, name: p.full_name, occupation: p.occupation, gender: p.gender ?? "", pref: p.flatmate_gender_pref ?? "",
          budgetMin: p.budget_min ?? 10000, budgetMax: p.budget_max ?? 20000, sectors: p.preferred_sectors, consent: true,
          moveIn: p.move_in_month ?? "flex" };
      }
      try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        if (raw) base = { ...base, ...(JSON.parse(raw) as Partial<Draft>) };
      } catch { /* ignore corrupt draft */ }
      const step = params.get("step");
      if (step === "2") base.screen = "basics";
      if (step === "3") { base.screen = "questions"; base.qIndex = 0; }
      if (step === "1") base.screen = "role";
      if ((base.screen === "questions" || base.screen === "done") && !p) base.screen = "basics"; // profile must exist first
      setD(base);
      setReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (d.screen === "done" && answersSaved) window.localStorage.removeItem(DRAFT_KEY);
    else window.localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  }, [d, ready, answersSaved]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const host = isHostRole(d.role);
  const total = host ? 3 : 4;
  const stepNo = d.screen === "role" ? 1 : d.screen === "basics" || d.screen === "hostContact" ? 2 : d.screen === "questions" ? 3 : host ? 3 : 4;

  function back() {
    if (timer.current) clearTimeout(timer.current);
    setCompleting(false);
    if (d.screen === "role") return router.push("/");
    if (d.screen === "questions" && d.qIndex > 0) return patch({ qIndex: d.qIndex - 1 });
    if (d.screen === "questions") return patch({ screen: "basics" });
    patch({ screen: d.screen === "done" ? "questions" : "role", qIndex: d.screen === "done" ? QUESTIONS.length - 1 : 0 });
  }

  function buildProfile(host: boolean) {
    return {
      full_name: d.name.trim(), role: d.role as Role, occupation: (host ? "other" : d.occupation) as Profile["occupation"],
      gender: host ? profile?.gender ?? null : d.gender || null, flatmate_gender_pref: host ? profile?.flatmate_gender_pref ?? null : d.pref || null,
      budget_min: host ? null : d.budgetMin, budget_max: host ? null : d.budgetMax, preferred_sectors: host ? [] : d.sectors,
      move_in_month: host || !d.moveIn || d.moveIn === "flex" ? null : d.moveIn, phone_e164: profile?.phone_e164 ?? null,
      bio: profile?.bio ?? null, consent_at: profile?.consent_at ?? new Date().toISOString(),
    };
  }

  async function persistProfile(isHost: boolean): Promise<boolean> {
    const e: Record<string, string> = {};
    if (!d.name.trim()) e.name = "Please add your name.";
    if (!d.consent) e.consent = "Please tick the box to continue.";
    setErrors(e);
    if (Object.keys(e).length) return false;
    setBusy(true); setSaveError("");
    try { setProfile(await saveMyProfile(buildProfile(isHost))); return true; }
    catch { setSaveError("We couldn't save that. Check your connection and try again."); return false; }
    finally { setBusy(false); }
  }

  async function continueRole() {
    if (!d.role) return setErrors({ role: "Choose one to continue." });
    setErrors({});
    patch({ screen: isHostRole(d.role) ? "hostContact" : "basics" });
  }
  async function continueBasics() { if (await persistProfile(false)) patch({ screen: "questions", qIndex: 0 }); }

  function advance(nextAnswers: Answers) {
    if (d.qIndex >= QUESTIONS.length - 1) {
      patch({ answers: nextAnswers });
      setCompleting(true);
      timer.current = setTimeout(() => { setCompleting(false); void finishAnswersWith(nextAnswers); }, 800);
    } else patch({ answers: nextAnswers, qIndex: d.qIndex + 1 });
  }
  async function finishAnswersWith(a: Answers) {
    setD((x) => ({ ...x, answers: a }));
    setBusy(true); setSaveError(""); setAnswersSaved(false);
    patch({ screen: "done" });
    try { await saveMyAnswers(a); setAnswersSaved(true); window.localStorage.removeItem(DRAFT_KEY); }
    catch { setSaveError("We couldn't save that. Check your connection and try again."); }
    finally { setBusy(false); }
  }
  function choose(qid: string, oid: string) {
    if (timer.current) clearTimeout(timer.current);
    const next = { ...d.answers, [qid]: oid };
    patch({ answers: next });
    timer.current = setTimeout(() => advance(next), 250);
  }
  function skip() {
    const next = { ...d.answers }; delete next[QUESTIONS[d.qIndex].id];
    advance(next);
  }

  if (!ready || !user) {
    return (<><Header variant="minimal" step={1} steps={4} onBack={() => router.push("/")} /><main className="mx-auto max-w-xl px-4 py-12" aria-busy="true"><div className="h-8 w-2/3 bg-paper" /><div className="mt-6 space-y-3"><div className="h-14 bg-paper" /><div className="h-14 bg-paper" /><div className="h-14 bg-paper" /></div></main></>);
  }

  const q = QUESTIONS[d.qIndex];
  const answered = Object.keys(d.answers).filter((k) => d.answers[k]).length;
  const chips = lifestyleChips(d.answers);
  const skipped = QUESTIONS.length - answered;
  const stickyBar = d.screen === "role" || d.screen === "basics";
  const motionProps = {
    initial: { opacity: 0, y: reduce ? 0 : 12 }, animate: { opacity: 1, y: 0, transition: { duration: reduce ? 0.1 : 0.2, ease: "easeOut" as const } },
    exit: { opacity: 0, transition: { duration: reduce ? 0.1 : 0.15 } },
  };
  const field = "min-h-12 w-full rounded-md border border-line bg-paper px-3 text-base";
  const consentBox = (
    <div>
      <label className="flex cursor-pointer items-start gap-3 py-2">
        <input type="checkbox" checked={d.consent} onChange={(e) => patch({ consent: e.target.checked })} className="mt-1 h-6 w-6 shrink-0 accent-[var(--c-ink)]" aria-describedby="consent-err" />
        <span className="text-sm">I agree to NestIt storing and using these details to match me with flats and flatmates. My phone and email stay hidden until both sides agree to connect.</span>
      </label>
      <p id="consent-err" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{errors.consent}</p>
    </div>
  );
  const matches = SECTORS.filter((s) => s.toLowerCase().includes(sectorQuery.trim().toLowerCase()) || d.sectors.includes(s));

  return (
    <>
      <Header variant="minimal" step={stepNo} steps={total} onBack={back} />
      <main className={`mx-auto max-w-xl px-4 py-8 ${stickyBar ? "pb-32" : "pb-12"}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${d.screen}-${d.screen === "questions" ? d.qIndex : ""}-${completing}`} {...motionProps}>
            {d.screen === "role" && (
              <section>
                <h1 className="font-display text-2xl font-bold">What are you here for?</h1>
                <div role="radiogroup" aria-label="What are you here for?" className="mt-6 space-y-3">
                  {ROLES.map((r, i) => (
                    <OptionCard key={r.value} label={r.label} size={host ? "lg" : "md"} selected={d.role === r.value}
                      onSelect={() => { patch({ role: r.value }); setErrors({}); }} tabbable={d.role ? d.role === r.value : i === 0} />
                  ))}
                </div>
                <p aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-error">{errors.role}</p>
              </section>
            )}

            {d.screen === "basics" && (
              <section className="space-y-6">
                <h1 className="font-display text-2xl font-bold">A few basics.</h1>
                <div>
                  <label htmlFor="name" className="mb-2 block font-semibold">Your name</label>
                  <input id="name" autoComplete="name" value={d.name} onChange={(e) => patch({ name: e.target.value })} className={field} aria-describedby="name-err" aria-invalid={!!errors.name} />
                  <p id="name-err" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{errors.name}</p>
                </div>
                <Segmented legend="I am a" name="occ" value={d.occupation} onChange={(v) => patch({ occupation: v })} options={[["student", "Student"], ["professional", "Professional"], ["other", "Other"]]} />
                <Segmented legend="Gender" name="gender" value={d.gender} onChange={(v) => patch({ gender: v })} options={[["woman", "Woman"], ["man", "Man"], ["other", "Other"]]} />
                <div>
                  <Segmented legend="I'd like flatmates who are" name="pref" value={d.pref} onChange={(v) => patch({ pref: v })} options={[["women", "Women"], ["men", "Men"], ["any", "Any"]]} />
                  <p className="mt-2 text-sm text-ink-2">Many people feel safer choosing this. It&apos;s only used for matching and is never shown on your profile.</p>
                </div>
                <fieldset>
                  <legend className="font-semibold">Monthly budget, all-in</legend>
                  <p className="mt-1 text-lg font-semibold" aria-live="polite">{inr(d.budgetMin)} – {inr(d.budgetMax)}</p>
                  <div className="dual-range">
                    <div className="track" />
                    <div className="fill" style={{ left: `${((d.budgetMin - 5000) / 45000) * 100}%`, right: `${100 - ((d.budgetMax - 5000) / 45000) * 100}%` }} />
                    <input type="range" min={5000} max={50000} step={1000} value={d.budgetMin} aria-label="Minimum budget per month"
                      onChange={(e) => patch({ budgetMin: Math.min(Number(e.target.value), d.budgetMax - 1000) })} />
                    <input type="range" min={5000} max={50000} step={1000} value={d.budgetMax} aria-label="Maximum budget per month"
                      onChange={(e) => patch({ budgetMax: Math.max(Number(e.target.value), d.budgetMin + 1000) })} />
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="font-semibold">Preferred sectors <span className="font-normal text-ink-2">(optional)</span></legend>
                  <p className="mt-1 text-sm text-ink-2" aria-live="polite">{d.sectors.length} of 5</p>
                  <input type="search" value={sectorQuery} onChange={(e) => setSectorQuery(e.target.value)} placeholder="Search" aria-label="Search sectors" className={`${field} mt-2`} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {matches.map((s) => {
                      const on = d.sectors.includes(s);
                      return <Chip key={s} label={s} selected={on} disabled={!on && d.sectors.length >= 5}
                        onClick={() => patch({ sectors: on ? d.sectors.filter((x) => x !== s) : [...d.sectors, s] })} />;
                    })}
                    {matches.length === 0 && <p className="text-sm text-ink-2">No match. Try another name.</p>}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="movein" className="mb-2 block font-semibold">Move-in month</label>
                  <select id="movein" value={d.moveIn} onChange={(e) => patch({ moveIn: e.target.value })} className={field}>
                    <option value="">Choose a month</option>
                    {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                    <option value="flex">Flexible</option>
                  </select>
                </div>
                {consentBox}
                <p role="alert" className="text-sm font-medium text-error">{saveError}</p>
              </section>
            )}

            {d.screen === "hostContact" && (
              <section className="space-y-6 text-lg">
                <h1 className="font-display text-2xl font-bold">Thanks. We&apos;ll call you to set up your listing.</h1>
                {!profile ? (
                  <>
                    <p>Tell us your name and confirm your number so we know who to call.</p>
                    <div>
                      <label htmlFor="hname" className="mb-2 block font-semibold">Your name</label>
                      <input id="hname" autoComplete="name" value={d.name} onChange={(e) => patch({ name: e.target.value })} className={`${field} text-lg`} aria-describedby="name-err" />
                      <p id="name-err" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{errors.name}</p>
                    </div>
                    {consentBox}
                    <p role="alert" className="text-sm font-medium text-error">{saveError}</p>
                    <Button size="lg" loading={busy} onClick={() => void persistProfile(true)} fullWidth>Save and continue</Button>
                  </>
                ) : profile.phone_verified && profile.phone_e164 ? (
                  <>
                    <p className="font-semibold text-verified-ink">{verifiedLabel()}</p>
                    <p>We have your number. We&apos;ll call you soon, {profile.full_name}.</p>
                  </>
                ) : (
                  <>
                    <p>Enter your number to confirm.</p>
                    <PhoneVerify large onVerified={(e164) => { setPhoneDone(true); setProfile({ ...profile, phone_e164: e164, phone_verified: true }); }} />
                  </>
                )}
                {phoneDone && <p role="status" className="font-semibold text-verified-ink">{verifiedLabel()}. We&apos;ll call you.</p>}
                <div className="flex flex-wrap items-center gap-4"><TalkButton size="lg" variant="secondary">Talk to us now</TalkButton><Link href="/profile" className="flex min-h-12 items-center underline underline-offset-4">Go to my profile</Link></div>
              </section>
            )}

            {d.screen === "questions" && (
              <section>
                {d.qIndex === 0 && !completing && <p className="mb-4 text-ink-2">12 quick scenarios. No right answers.</p>}
                {completing ? (
                  <div className="flex flex-col items-center gap-4 py-16 text-center">
                    <ProgressRing value={QUESTIONS.length} max={QUESTIONS.length} size={96} />
                    <p className="font-display text-2xl font-bold" role="status">All 12 done.</p>
                    <Button onClick={() => { if (timer.current) clearTimeout(timer.current); setCompleting(false); void finishAnswersWith(d.answers); }}>See my summary</Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <h1 className="font-display text-xl font-bold lg:text-2xl">{q.scenario}</h1>
                      <ProgressRing value={d.qIndex + 1} max={QUESTIONS.length} label={`${d.qIndex + 1} of ${QUESTIONS.length}`} />
                    </div>
                    <div role="radiogroup" aria-label={q.scenario} className="mt-6 space-y-3">
                      {shuffledOptions(q, user.id).map((o, i) => (
                        <OptionCard key={o.id} label={o.label} selected={d.answers[q.id] === o.id} onSelect={() => choose(q.id, o.id)}
                          tabbable={d.answers[q.id] ? d.answers[q.id] === o.id : i === 0} />
                      ))}
                    </div>
                    <button type="button" onClick={skip} className="mt-4 min-h-12 text-sm font-semibold underline underline-offset-4">Skip this one</button>
                  </>
                )}
              </section>
            )}

            {d.screen === "done" && (
              <section>
                <h1 className="font-display text-2xl font-bold lg:text-3xl">You&apos;re all set, {d.name || "there"}.</h1>
                <p className="mt-2 text-ink-2">Here&apos;s how you live, in short.</p>
                <div className="mt-6 flex flex-wrap gap-2" aria-busy={busy}>
                  {busy ? Array.from({ length: 5 }).map((_, i) => <span key={i} className="h-9 w-28 rounded-full bg-paper" />)
                    : chips.length ? chips.map((c) => <Chip key={c} label={c} />) : <p className="text-ink-2">No answers yet. Answer a few questions to see your summary.</p>}
                </div>
                {!busy && skipped > 0 && <p className="mt-3 text-sm text-ink-2">{skipped} question{skipped === 1 ? "" : "s"} skipped. You can answer them later.</p>}
                <p className="mt-4 text-sm text-ink-2">You can change any answer in your profile.</p>
                {saveError && (
                  <div role="alert" className="mt-4 rounded-md border border-error p-3 text-sm">
                    <p className="font-medium text-error">{saveError}</p>
                    <Button variant="secondary" className="mt-2" onClick={() => void finishAnswersWith(d.answers)}>Retry</Button>
                  </div>
                )}
                <p className="mt-4 text-sm text-ink-2">We use these answers to show flats and people that fit, with reasons.</p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Button href="/people" size="lg" disabled={!answersSaved && !!saveError}>See people</Button>
                  <Button href="/flats" size="lg" variant="secondary" disabled={!answersSaved && !!saveError}>See flats</Button>
                  <Link href="/profile" className="flex min-h-12 items-center font-semibold underline underline-offset-4">See my profile</Link>
                  <button type="button" onClick={() => patch({ screen: "questions", qIndex: 0 })} className="min-h-12 font-semibold underline underline-offset-4">Edit answers</button>
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      {stickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-xl"><Button fullWidth size="lg" loading={busy} onClick={d.screen === "role" ? continueRole : continueBasics}>Continue</Button></div>
        </div>
      )}
    </>
  );
}
