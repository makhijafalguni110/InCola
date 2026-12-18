// Pure matching logic. No I/O, no React: runs in the browser, on the server and in `npm run test:matching`.
// Relative imports on purpose so the test script can run this file without the Next.js "@/" alias.
import { QUESTIONS, type Dimension, type Question } from "../content/questions";
import type { Answers, Listing, Profile } from "./types";

export type ReasonKind = "same" | "close" | "differ";
export interface Reason { kind: ReasonKind; dimension: Dimension; text: string }
export interface Compatibility { score: number; reasons: Reason[]; compared: number }

/** Higher = matters more for living together. Smoking, sleep, cleanliness, guests are the biggest friction sources. */
export const WEIGHTS: Record<Dimension, number> = {
  smoking: 3, sleep: 3, cleanliness: 3, guests: 3,
  noise: 2, drinking: 2, food: 2,
  wfh: 1.5, bills: 1.5, sharing: 1.5, pets: 1.5,
  conflict: 1,
};

const NAMES: Record<Dimension, string> = {
  sleep: "sleep schedule", cleanliness: "cleanliness", guests: "guests", noise: "noise", smoking: "smoking",
  drinking: "drinking", food: "food in the kitchen", sharing: "sharing things", wfh: "time at home",
  pets: "pets", conflict: "handling disagreements", bills: "splitting bills",
};

/** "You both ..." for each half of the scale: [low half, high half]. */
const BOTH: Record<Dimension, [string, string]> = {
  sleep: ["You both sleep before midnight", "You both are night owls"],
  cleanliness: ["You both keep a relaxed home", "You both like a tidy home"],
  guests: ["You both prefer a quiet home", "You both enjoy having friends over"],
  noise: ["You both like it quiet", "You both like a lively home"],
  smoking: ["You both want a smoke-free home", "You are both fine with smoking"],
  drinking: ["You both prefer an alcohol-free home", "You are both comfortable with alcohol at home"],
  food: ["You both want a vegetarian kitchen", "You both are easygoing about food"],
  sharing: ["You both keep your things separate", "You both share everyday things freely"],
  wfh: ["You are both out most of the day", "You are both at home most days"],
  pets: ["You both prefer no pets", "You both love pets"],
  conflict: ["You both let small things go", "You both prefer talking things out"],
  bills: ["You both like bills split evenly", "You both like bills split by use"],
};

/** Position 0..3 of a stored answer, or null if skipped / unknown. */
function valueOf(q: Question, answers: Answers): number | null {
  const id = answers?.[q.id];
  if (!id) return null;
  const o = q.options.find((x) => x.id === id);
  return o ? o.value : null;
}

export function scaleLabel(q: Question, value: number): string {
  return (value <= 1 ? q.lowLabel : q.highLabel).toLowerCase();
}

export function compatibility(a: Answers, b: Answers): Compatibility {
  let got = 0, max = 0, compared = 0;
  const reasons: (Reason & { w: number })[] = [];
  for (const q of QUESTIONS) {
    const va = valueOf(q, a), vb = valueOf(q, b);
    if (va === null || vb === null) continue; // skipped questions are ignored
    const w = WEIGHTS[q.dimension];
    const gap = Math.abs(va - vb);
    got += w * (1 - gap / 3);
    max += w;
    compared++;
    let reason: Reason;
    if (gap === 0) {
      reason = { kind: "same", dimension: q.dimension, text: BOTH[q.dimension][va <= 1 ? 0 : 1] };
    } else if (gap === 1) {
      reason = { kind: "close", dimension: q.dimension, text: `You are close on ${NAMES[q.dimension]}: ${scaleLabel(q, va)} and ${scaleLabel(q, vb)}` };
    } else {
      const [lo, hi] = va < vb ? [va, vb] : [vb, va];
      reason = { kind: "differ", dimension: q.dimension, text: `You differ on ${NAMES[q.dimension]}: ${scaleLabel(q, lo)} vs ${scaleLabel(q, hi)}` };
    }
    reasons.push({ ...reason, w });
  }
  // Most important first; within the same weight show differences before agreements (honesty first).
  const order: Record<ReasonKind, number> = { differ: 0, same: 1, close: 2 };
  reasons.sort((x, y) => y.w - x.w || order[x.kind] - order[y.kind]);
  return {
    score: max === 0 ? 50 : Math.round((got / max) * 100), // nothing comparable yet: neutral, `compared` is 0
    reasons: reasons.map(({ kind, dimension, text }) => ({ kind, dimension, text })),
    compared,
  };
}

// ---------- hard filters ----------
export interface SeekerLike {
  gender: string | null; flatmate_gender_pref: string | null;
  budget_min: number | null; budget_max: number | null; preferred_sectors: string[];
}

const GENDER_WORD: Record<string, string> = { women: "woman", men: "man" };

function genderOk(pref: string | null, gender: string | null): boolean {
  if (!pref || pref === "any") return true;
  return gender === GENDER_WORD[pref]; // unknown gender fails a specific preference (safer default)
}

function rangesOverlap(aMin: number | null, aMax: number | null, bMin: number | null, bMax: number | null): boolean {
  if ((aMin === null && aMax === null) || (bMin === null && bMax === null)) return true;
  const lo1 = aMin ?? 0, hi1 = aMax ?? Infinity, lo2 = bMin ?? 0, hi2 = bMax ?? Infinity;
  return lo1 <= hi2 && lo2 <= hi1;
}

export function passesHardFilters(seeker: SeekerLike, candidate: SeekerLike): boolean {
  if (!genderOk(seeker.flatmate_gender_pref, candidate.gender)) return false;
  if (!genderOk(candidate.flatmate_gender_pref, seeker.gender)) return false;
  if (!rangesOverlap(seeker.budget_min, seeker.budget_max, candidate.budget_min, candidate.budget_max)) return false;
  const s = seeker.preferred_sectors ?? [], c = candidate.preferred_sectors ?? [];
  if (s.length && c.length && !s.some((x) => c.includes(x))) return false;
  return true;
}

// ---------- listing fit ----------
export interface Fit { score: number; reasons: { kind: ReasonKind; text: string }[] }

export function monthlyAllIn(l: Pick<Listing, "rent" | "maintenance" | "maintenance_payer" | "electricity_estimate">): number {
  return l.rent + (l.maintenance_payer === "tenant" ? l.maintenance : 0) + l.electricity_estimate;
}

export function listingFit(
  profile: Pick<Profile, "gender" | "budget_min" | "budget_max" | "preferred_sectors" | "move_in_month">,
  listing: Pick<Listing, "rent" | "maintenance" | "maintenance_payer" | "electricity_estimate" | "sector" | "gender_pref" | "available_from">,
): Fit {
  const reasons: Fit["reasons"] = [];
  let got = 0, max = 0;
  const add = (w: number, frac: number, kind: ReasonKind, text: string) => { got += w * frac; max += w; reasons.push({ kind, text }); };
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  // Budget (weight 4): judged on the all-in monthly cost, not just rent.
  const allIn = monthlyAllIn(listing);
  if (profile.budget_max !== null) {
    if (allIn <= profile.budget_max) add(4, 1, "same", `About ${inr(allIn)} a month all-in, within your ${inr(profile.budget_max)} budget`);
    else {
      const over = (allIn - profile.budget_max) / profile.budget_max;
      add(4, over <= 0.1 ? 0.5 : 0, over <= 0.1 ? "close" : "differ", `About ${inr(allIn)} a month all-in, ${inr(allIn - profile.budget_max)} over your budget`);
    }
  }
  // Sector (weight 3).
  if (profile.preferred_sectors.length) {
    const hit = profile.preferred_sectors.includes(listing.sector);
    add(3, hit ? 1 : 0, hit ? "same" : "differ", hit ? `In ${listing.sector}, one of your preferred sectors` : `In ${listing.sector}, not one of your preferred sectors`);
  }
  // Gender preference of the home (weight 3; a mismatch is a hard no and zeroes the score).
  const gp = listing.gender_pref;
  let blocked = false;
  if (gp !== "any") {
    const ok = profile.gender === GENDER_WORD[gp];
    if (!ok) blocked = true;
    add(3, ok ? 1 : 0, ok ? "same" : "differ", ok ? `Open to ${gp} only, which fits you` : `This home is for ${gp} only`);
  }
  // Move-in (weight 2): available on or before the month you want.
  if (profile.move_in_month) {
    const want = new Date(profile.move_in_month).getTime();
    const avail = new Date(listing.available_from).getTime();
    const dayMs = 86400000;
    const monthEnd = new Date(new Date(want).getFullYear(), new Date(want).getMonth() + 1, 0).getTime();
    if (avail <= monthEnd) add(2, 1, "same", "Available in time for your move-in month");
    else if (avail - monthEnd <= 30 * dayMs) add(2, 0.5, "close", "Available about a month after you want to move in");
    else add(2, 0, "differ", "Available well after your move-in month");
  }
  return { score: blocked ? 0 : max === 0 ? 50 : Math.round((got / max) * 100), reasons };
}
