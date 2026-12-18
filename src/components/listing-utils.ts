import { monthlyAllIn } from "@/lib/matching";
import type { Listing } from "@/lib/types";
import type { CostRow } from "./CostCard";

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const allIn = (l: Listing) => monthlyAllIn(l);
export const moveInCost = (l: Listing) => l.rent + l.rent * l.deposit_months + (l.maintenance_payer === "tenant" ? l.maintenance : 0);
export const perSqft = (l: Listing) => (l.room_size_sqft > 0 ? Math.round(l.rent / l.room_size_sqft) : 0);
export const FURNISHING = { unfurnished: "Unfurnished", semi: "Semi-furnished", full: "Fully furnished" } as const;
export const GENDER = { any: "Anyone", women: "Women only", men: "Men only" } as const;

export function electricityText(l: Listing): string {
  if (l.electricity_rule === "per_unit") return `Prepaid, ${inr(l.electricity_rate ?? 0)} / unit (about ${inr(l.electricity_estimate)} a month)`;
  if (l.electricity_rule === "included") return "Included in rent";
  return `Separate meter (about ${inr(l.electricity_estimate)} a month)`;
}
export function maintenanceText(l: Listing): string {
  if (l.maintenance_payer === "included") return "Included in rent";
  if (l.maintenance_payer === "owner") return "Paid by owner";
  return `${inr(l.maintenance)} a month, tenant pays`;
}
export const depositText = (l: Listing) => `${inr(l.rent * l.deposit_months)} = ${l.deposit_months} month${l.deposit_months === 1 ? "" : "s"}' rent`;

export function costRows(l: Listing): CostRow[] {
  return [
    { label: "Rent", value: inr(l.rent) },
    { label: "Security deposit", value: depositText(l), note: l.deposit_months > 2 ? "More than 2 months" : undefined },
    { label: "Maintenance", value: maintenanceText(l) },
    { label: "Electricity", value: electricityText(l) },
    { label: "Water", value: l.water },
    { label: "Internet", value: l.internet },
    { label: "Cook / maid", value: l.cook_maid },
    { label: "Brokerage", value: "₹0" },
    { label: "Lock-in", value: `${l.lock_in_months} months` },
    { label: "Notice period", value: `${l.notice_days} days` },
  ];
}

export function fitLabel(score: number, reasons: { kind: string; text: string }[]): { good: boolean; text: string } {
  const good = score >= 70;
  const first = reasons.find((r) => (good ? r.kind === "same" : r.kind !== "same")) ?? reasons[0];
  return { good, text: `${good ? "Good fit" : "Partly fits"}${first ? ` · ${first.text}` : ""}` };
}

export function expiryInfo(l: Listing, now = Date.now()): { days: number | null; expired: boolean } {
  if (!l.verification_expires_at) return { days: null, expired: false };
  const days = Math.ceil((Date.parse(l.verification_expires_at) - now) / 86400000);
  return { days, expired: days <= 0 };
}
