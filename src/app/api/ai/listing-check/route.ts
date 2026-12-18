import { NextResponse } from "next/server";
import { requireAdminResponse } from "@/lib/ai/admin-guard";
import { callGemini, sanitizeForAI } from "@/lib/ai/gemini";
import { parseAiFlags, ruleFlags, type CheckInput, type Flag, type KnownListing } from "@/lib/ai/listing-rules";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

// Admin only (Supabase mode). Rules always run; Gemini adds wording flags when a key exists.
// Only the sanitised title/description go to Gemini (phones/emails/digit runs stripped); numbers are never sent.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as { listing?: CheckInput; knownListings?: KnownListing[] } | null;
  const l = b?.listing;
  if (!l || typeof l.title !== "string" || typeof l.description !== "string") return NextResponse.json({ error: "listing required" }, { status: 400 });

  // Supabase mode: compare against the real listings table. Demo mode: the client supplies sample listings.
  let known: KnownListing[] = Array.isArray(b?.knownListings) ? b!.knownListings!.slice(0, 200) : [];
  if (isSupabaseConfigured()) {
    const { data } = await (await createClient()).from("listings").select("sector,kind,rent,room_size_sqft");
    known = (data ?? []) as KnownListing[];
  }

  const flags: Flag[] = ruleFlags(l, known);
  let aiUsed = false;
  const text = sanitizeForAI(`${l.title}. ${l.description}`, 1200);
  const raw = await callGemini(
    `You review rental listing text for a no-broker platform. Return a JSON array (max 4) of {"severity":"high"|"warn"|"info","message":string} ` +
    `for wording that is misleading, pressures the reader (urgency, "last room"), hints at off-platform payment, or makes claims that cannot be checked. ` +
    `Do not repeat basic issues like phone numbers or vague adjectives. Return [] if the text is fine.\nTEXT: ${text}`,
    { json: true, temperature: 0.2 },
  );
  const ai = parseAiFlags(raw);
  if (raw !== null) aiUsed = true;
  for (const f of ai) if (!flags.some((x) => x.message === f.message)) flags.push(f);
  const rank = { high: 0, warn: 1, info: 2 } as const;
  flags.sort((x, y) => rank[x.severity] - rank[y.severity]);
  return NextResponse.json({ flags, aiUsed });
}
