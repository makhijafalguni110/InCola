import { NextResponse } from "next/server";
import { requireAdminResponse } from "@/lib/ai/admin-guard";
import { callGemini, sanitizeForAI } from "@/lib/ai/gemini";

// Admin only (Supabase mode). Input: structured, non-personal listing fields. No names or contacts.
export const dynamic = "force-dynamic";
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const word = (v: unknown, max = 60) => (typeof v === "string" ? sanitizeForAI(v, max) : "");
const FURN: Record<string, string> = { unfurnished: "unfurnished", semi: "semi-furnished", full: "fully furnished" };
const wc = (s: string) => s.trim().split(/\s+/).length;

export async function POST(req: Request) {
  const denied = await requireAdminResponse();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const f = {
    kind: b.kind === "whole_flat" ? "whole flat" : "room in a shared flat",
    sector: word(b.sector, 40), size: num(b.room_size_sqft), furnishing: FURN[String(b.furnishing)] ?? "",
    rent: num(b.rent), deposit: num(b.deposit_months), maintenancePayer: word(b.maintenance_payer, 20),
    electricity: word(b.electricity_rule, 20), water: word(b.water), internet: word(b.internet), cookMaid: word(b.cook_maid),
    genderPref: b.gender_pref === "women" ? "women only" : b.gender_pref === "men" ? "men only" : "any gender",
    lockIn: num(b.lock_in_months), notice: num(b.notice_days),
  };
  if (!f.sector || f.rent === null) return NextResponse.json({ error: "sector and rent required" }, { status: 400 });

  const facts = [
    `Type: ${f.kind}`, `Sector: ${f.sector}, Gurugram`, f.size ? `Measured size: ${f.size} sq ft` : "", f.furnishing && `Furnishing: ${f.furnishing}`,
    `Rent: ₹${f.rent} a month`, f.deposit !== null ? `Deposit: ${f.deposit} months` : "", `Maintenance: ${f.maintenancePayer}`, `Electricity: ${f.electricity}`,
    f.water && `Water: ${f.water}`, f.internet && `Internet: ${f.internet}`, f.cookMaid && `Cook/maid: ${f.cookMaid}`,
    `For: ${f.genderPref}`, f.lockIn !== null ? `Lock-in: ${f.lockIn} months` : "", f.notice !== null ? `Notice: ${f.notice} days` : "", "Brokerage: none",
  ].filter(Boolean).join("\n");

  const fallback = `A ${f.furnishing ? f.furnishing + " " : ""}${f.kind} in ${f.sector}, Gurugram${f.size ? `, measuring ${f.size} sq ft` : ""}. ` +
    `Rent is ₹${f.rent.toLocaleString("en-IN")} a month${f.deposit !== null ? ` with a deposit of ${f.deposit} months` : ""}, and there is no brokerage. ` +
    `${f.water ? `Water: ${f.water}. ` : ""}${f.internet ? `Internet: ${f.internet}. ` : ""}Open to ${f.genderPref}. ` +
    `${f.lockIn !== null ? `Lock-in is ${f.lockIn} months${f.notice !== null ? ` and notice is ${f.notice} days` : ""}. ` : ""}` +
    `Verified in person by the NestIt team. Check the full cost card for the all-in monthly figure.`;

  const ai = await callGemini(
    `Write a 60 to 90 word description of a rental listing for seekers in Gurugram, India. Use ONLY the facts below, in plain honest English. ` +
    `No exaggeration or adjectives like luxury/spacious/perfect, no invented amenities, no contact details, no emojis. One paragraph.\n${facts}`,
  );
  const text = ai?.replace(/\s+/g, " ").trim();
  const bad = !text || wc(text) < 45 || wc(text) > 110 || /@|\d{7,}/.test(text);
  return NextResponse.json({ description: bad ? fallback : text, aiUsed: !bad });
}
