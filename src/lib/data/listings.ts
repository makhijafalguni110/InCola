import { demoGet, demoSet } from "@/lib/demo-store";
import { demoListings } from "@/content/demo-seed";
import type { Listing, ListingFilters } from "@/lib/types";
import { db, isDemo } from "./shared";

const DAY = 86400000;

/** Demo listings live in localStorage so admin edits persist; seeded on first use. */
export function demoAllListings(): Listing[] {
  const stored = demoGet<Listing[]>("listings");
  if (stored) return stored;
  const seed = demoListings();
  demoSet("listings", seed);
  return seed;
}

/** Same rule as the public RLS policy: live, verified, not expired, confirmed within 30 days. */
export function isPubliclyVisible(l: Listing, now = Date.now()): boolean {
  return l.status === "live" && !!l.verified_at && !!l.verification_expires_at
    && Date.parse(l.verification_expires_at) > now
    && !!l.confirmed_available_at && Date.parse(l.confirmed_available_at) > now - 30 * DAY;
}

export async function listListings(f: ListingFilters = {}): Promise<Listing[]> {
  if (isDemo()) {
    const q = f.q?.trim().toLowerCase();
    return demoAllListings()
      .filter((l) => isPubliclyVisible(l))
      .filter((l) => !f.sector || l.sector === f.sector)
      .filter((l) => f.minRent === undefined || l.rent >= f.minRent)
      .filter((l) => f.maxRent === undefined || l.rent <= f.maxRent)
      .filter((l) => !f.kind || l.kind === f.kind)
      .filter((l) => !f.genderPref || l.gender_pref === f.genderPref || l.gender_pref === "any")
      .filter((l) => !q || `${l.title} ${l.sector} ${l.locality} ${l.description}`.toLowerCase().includes(q))
      .sort((a, b) => a.rent - b.rent);
  }
  const now = Date.now();
  let query = db().from("listings").select("*")
    .eq("status", "live").not("verified_at", "is", null) // admins also pass RLS for drafts: filter them out here
    .gt("verification_expires_at", new Date(now).toISOString())
    .gt("confirmed_available_at", new Date(now - 30 * DAY).toISOString());
  if (f.sector) query = query.eq("sector", f.sector);
  if (f.minRent !== undefined) query = query.gte("rent", f.minRent);
  if (f.maxRent !== undefined) query = query.lte("rent", f.maxRent);
  if (f.kind) query = query.eq("kind", f.kind);
  if (f.genderPref) query = query.in("gender_pref", [f.genderPref, "any"]);
  const q = f.q?.replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  if (q) query = query.or(`title.ilike.%${q}%,sector.ilike.%${q}%,locality.ilike.%${q}%`);
  const { data, error } = await query.order("rent", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Listing[];
}

export async function getListing(id: string): Promise<Listing | null> {
  if (isDemo()) {
    const l = demoAllListings().find((x) => x.id === id);
    return l && isPubliclyVisible(l) ? l : null;
  }
  const { data, error } = await db().from("listings").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  const l = data as Listing | null;
  return l && isPubliclyVisible(l) ? l : null;
}
