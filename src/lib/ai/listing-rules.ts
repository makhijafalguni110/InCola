// Deterministic listing checks. Pure: no network, no AI. The AI route adds wording flags on top.
export type Severity = "high" | "warn" | "info";
export interface Flag { severity: Severity; message: string }

export interface CheckInput {
  title: string; description: string; kind: "room_in_flat" | "whole_flat"; sector: string;
  rent: number; deposit_months: number; maintenance: number; maintenance_payer: string;
  electricity_rule: string; electricity_rate: number | null; electricity_estimate: number;
  room_size_sqft: number; furnishing: string; gender_pref: string; lock_in_months: number; notice_days: number;
  water: string; internet: string; cook_maid: string;
}
export interface KnownListing { sector: string; kind: string; rent: number; room_size_sqft: number }

const PHONE = /(^|[^0-9])(\+?91[ -]*)?[6-9]([ -]*[0-9]){9}([^0-9]|$)/;
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const BROKER_WORDS: [RegExp, string][] = [
  [/\btoken (amount|money)\b|\bpay (a )?token\b|\badvance token\b/i, "token amount"],
  [/\bcommission\b/i, "commission"],
  [/\bbroker(s)?\b/i, "broker"],
  [/(?<!(?:\bno|\bzero|\bnil|\bwithout|0)\s*)\bbrokerage\b/i, "brokerage"],
];
const HYPE = /\b(luxury|luxurious|palatial|spacious|huge|amazing|stunning|perfect|dream|unbeatable|must[- ]see|rare|once in a lifetime|best in)\b/i;

export function median(nums: number[]): number {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function ruleFlags(l: CheckInput, known: KnownListing[]): Flag[] {
  const flags: Flag[] = [];
  const text = `${l.title}\n${l.description}`;

  if (PHONE.test(text)) flags.push({ severity: "high", message: "Text contains a phone number. Listings must not carry contact details; contacts stay masked." });
  if (EMAIL.test(text)) flags.push({ severity: "high", message: "Text contains an email address. Listings must not carry contact details." });
  for (const [re, word] of BROKER_WORDS) {
    if (re.test(text)) flags.push({ severity: "high", message: `Text mentions "${word}". Incola is no-broker and ₹0 brokerage; no token before a visit. Reword or remove.` });
  }

  if (l.deposit_months > 2) {
    flags.push({ severity: "warn", message: `Deposit is ${l.deposit_months} months' rent, above the 2-month cap in the central Model Tenancy Act (Haryana adoption unclear). Shown neutrally to seekers; confirm with the owner.` });
  }

  // Rent per sq ft vs the sector median among known listings of the same kind (needs 3+ comparables).
  if (l.rent > 0 && l.room_size_sqft > 0) {
    const peers = known.filter((k) => k.sector === l.sector && k.kind === l.kind && k.rent > 0 && k.room_size_sqft > 0).map((k) => k.rent / k.room_size_sqft);
    if (peers.length >= 3) {
      const med = median(peers), mine = l.rent / l.room_size_sqft, diff = (mine - med) / med;
      if (Math.abs(diff) > 0.4) {
        flags.push({ severity: "warn", message: `Rent is ₹${Math.round(mine)}/sq ft, ${Math.round(Math.abs(diff) * 100)}% ${diff > 0 ? "above" : "below"} the ₹${Math.round(med)}/sq ft median of ${peers.length} similar listings in ${l.sector}. Recheck rent and measured size.` });
      }
    } else {
      flags.push({ severity: "info", message: `Fewer than 3 comparable ${l.kind === "whole_flat" ? "flats" : "rooms"} in ${l.sector}, so no ₹/sq ft comparison yet.` });
    }
  }

  // Missing or contradictory fields.
  if (!l.title.trim() || !l.description.trim()) flags.push({ severity: "high", message: "Title or description is empty." });
  if (!(l.rent > 0)) flags.push({ severity: "high", message: "Rent is missing or zero." });
  if (!(l.room_size_sqft > 0)) flags.push({ severity: "high", message: "Measured size is missing." });
  if (l.maintenance_payer === "included" && l.maintenance > 0) flags.push({ severity: "warn", message: "Maintenance is marked 'included in rent' but an amount is also entered." });
  if (l.maintenance_payer === "owner" && l.maintenance > 0) flags.push({ severity: "info", message: "Owner pays maintenance, so the amount will not be added to the tenant's monthly cost." });
  if (l.electricity_rule === "per_unit" && !(l.electricity_rate && l.electricity_rate > 0)) flags.push({ severity: "high", message: "Electricity is per-unit but no rate is entered." });
  if (l.electricity_rule !== "per_unit" && l.electricity_rate) flags.push({ severity: "warn", message: "Electricity rate is entered but the rule is not per-unit." });
  if (l.electricity_rule === "included" && l.electricity_estimate > 0) flags.push({ severity: "warn", message: "Electricity is 'included' but an extra estimate is also entered." });
  if (/\b(fully|full)[- ]furnished\b/i.test(text) && l.furnishing === "unfurnished") flags.push({ severity: "warn", message: "Text says furnished but furnishing is set to unfurnished." });
  if (/\b(girls|women|ladies|female)\b.{0,12}\bonly\b/i.test(text) && l.gender_pref !== "women") flags.push({ severity: "warn", message: "Text says women only but the gender preference is not set to women." });
  if (/\b(boys|men|male)\b.{0,12}\bonly\b/i.test(text) && l.gender_pref !== "men") flags.push({ severity: "warn", message: "Text says men only but the gender preference is not set to men." });
  if (l.kind === "whole_flat" && /\broom (in|available)\b/i.test(l.title)) flags.push({ severity: "warn", message: "Listing type is whole flat but the title reads like a single room." });
  if (l.kind === "room_in_flat" && l.room_size_sqft > 300) flags.push({ severity: "warn", message: "Room size over 300 sq ft is unusual for a single room. Check it is not the whole flat." });

  const hype = text.match(HYPE);
  if (hype) flags.push({ severity: "info", message: `Wording like "${hype[0]}" is vague. Prefer measured facts (size, floor, distance) over adjectives.` });
  return flags;
}

export function parseAiFlags(raw: string | null): Flag[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 6).flatMap((f): Flag[] => {
      const msg = typeof f?.message === "string" ? f.message.trim().slice(0, 240) : "";
      const sev: Severity = f?.severity === "high" || f?.severity === "warn" ? f.severity : "info";
      return msg ? [{ severity: sev, message: msg }] : [];
    });
  } catch {
    return [];
  }
}
