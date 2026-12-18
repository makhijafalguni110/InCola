import { demoGet, demoSet } from "@/lib/demo-store";
import type { Listing, ListingInput, Report, VisitRequest } from "@/lib/types";
import { demoAllListings } from "./listings";
import { db, isDemo, newId, requireUser } from "./shared";
import { getCurrentUser } from "@/lib/auth";
import { CHECK_GROUPS } from "@/content/checklist";

/** Demo user is always an admin. In Supabase mode this reads profiles.is_admin (set by SQL, never by the app). */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  if (isDemo()) return true;
  const { data } = await db().from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return data?.is_admin === true;
}
async function requireAdmin() {
  await requireUser();
  if (!(await isAdmin())) throw new Error("Founders only");
}

const COST_FIELDS = ["rent", "deposit_months", "maintenance", "maintenance_payer", "electricity_rule", "electricity_estimate",
  "water", "internet", "cook_maid", "lock_in_months", "notice_days", "room_size_sqft"] as const;

/** No listing is saved with a blank cost field (solutions.md section 4). "Included" and "Not arranged" are valid answers. */
export function assertCompleteCostCard(l: Partial<Listing>) {
  const missing = COST_FIELDS.filter((k) => {
    const v = l[k];
    return v === undefined || v === null || (typeof v === "string" && !v.trim()) || (typeof v === "number" && Number.isNaN(v));
  });
  if (missing.length) throw new Error(`Cost card incomplete: ${missing.join(", ")}`);
  if (l.electricity_rule === "per_unit" && (l.electricity_rate === null || l.electricity_rate === undefined))
    throw new Error("Cost card incomplete: electricity_rate (per-unit rule)");
}

export async function adminListListings(): Promise<Listing[]> {
  await requireAdmin();
  if (isDemo()) return demoAllListings();
  const { data, error } = await db().from("listings").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Listing[];
}

/** Create or update. Brokerage is always 0. Verification fields are only set by adminVerifyListing. */
export async function adminUpsertListing(l: ListingInput): Promise<Listing> {
  await requireAdmin();
  assertCompleteCostCard(l);
  const row = { ...l, brokerage: 0 as const };
  if (isDemo()) {
    const all = demoAllListings();
    const existing = l.id ? all.find((x) => x.id === l.id) : undefined;
    const next: Listing = { ...(existing ?? {}), ...row, id: l.id ?? newId("listing"), updated_at: new Date().toISOString() } as Listing;
    demoSet("listings", existing ? all.map((x) => (x.id === next.id ? next : x)) : [next, ...all]);
    return next;
  }
  const payload: Record<string, unknown> = { ...row };
  if (!l.id) delete payload.id;
  const { data, error } = await db().from("listings").upsert(payload).select().single();
  if (error) throw error;
  return data as Listing;
}

/** Marks the listing verified today, valid 6 months, live, and confirmed available now. */
export async function adminVerifyListing(id: string, checklist: Record<string, boolean>, verifiedBy: string): Promise<Listing> {
  await requireAdmin();
  const now = new Date();
  const expires = new Date(now);
  expires.setMonth(expires.getMonth() + 6);
  const patch = {
    verified_at: now.toISOString(), verified_by: verifiedBy.trim(), verification_expires_at: expires.toISOString(),
    checklist, status: "live" as const, confirmed_available_at: now.toISOString(),
  };
  if (!patch.verified_by) throw new Error("Enter the name of the person who visited");
  const missing = CHECK_GROUPS.flatMap((g) => g.items).filter((i) => !checklist[i.key]);
  if (missing.length) throw new Error(`Tick all checklist items first (${missing.length} left)`);
  if (isDemo()) {
    const all = demoAllListings();
    const cur = all.find((x) => x.id === id);
    if (!cur) throw new Error("Listing not found");
    assertCompleteCostCard(cur);
    const next = { ...cur, ...patch };
    demoSet("listings", all.map((x) => (x.id === id ? next : x)));
    return next;
  }
  const { data, error } = await db().from("listings").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data as Listing;
}

export async function adminListVisitRequests(): Promise<VisitRequest[]> {
  await requireAdmin();
  if (isDemo()) return demoGet<VisitRequest[]>("visit_requests") ?? [];
  const { data, error } = await db().from("visit_requests").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as VisitRequest[];
}

export async function adminSetVisitStatus(id: string, status: VisitRequest["status"]): Promise<void> {
  await requireAdmin();
  if (isDemo()) {
    demoSet("visit_requests", (demoGet<VisitRequest[]>("visit_requests") ?? []).map((v) => (v.id === id ? { ...v, status } : v)));
    return;
  }
  const { error } = await db().from("visit_requests").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function adminListReports(): Promise<Report[]> {
  await requireAdmin();
  if (isDemo()) return demoGet<Report[]>("reports") ?? [];
  const { data, error } = await db().from("reports").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Report[];
}
