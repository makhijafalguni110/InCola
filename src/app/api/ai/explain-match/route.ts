import { NextResponse } from "next/server";
import { requireUserResponse } from "@/lib/ai/admin-guard";
import { callGemini, sanitizeForAI } from "@/lib/ai/gemini";
import { WEIGHTS } from "@/lib/matching";

// Input is dimension comparisons ONLY (e.g. {dimension:"sleep",kind:"same"}). No names, bios or answers text.
// `text` (our own deterministic reason) is used only for the no-AI fallback and is never sent to Gemini.
export const dynamic = "force-dynamic";
const KINDS = ["same", "close", "differ"];

export async function POST(req: Request) {
  const denied = await requireUserResponse();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { comparisons?: { dimension?: string; kind?: string; text?: string }[] } | null;
  const items = (body?.comparisons ?? []).slice(0, 12).filter((c) => c.dimension && c.dimension in WEIGHTS && c.kind && KINDS.includes(c.kind));
  if (!items.length) return NextResponse.json({ error: "comparisons required" }, { status: 400 });

  const fallback = items.map((c) => sanitizeForAI(c.text ?? "", 140)).filter(Boolean).join(". ") ||
    "You have some things in common and a few differences worth talking about.";
  const lines = items.map((c) => `- ${c.dimension}: ${c.kind}`).join("\n");
  const ai = await callGemini(
    `Two people are considering sharing a flat. Below is how their lifestyle answers compare per topic (same = identical, close = a small gap, differ = a big gap). ` +
    `Write ONE warm, honest explanation of 1 to 2 sentences, plain English, no names, no emojis, no promises. Mention the biggest difference if there is one.\n${lines}`,
    { temperature: 0.5 },
  );
  const text = ai?.replace(/\s+/g, " ").trim();
  if (text && text.length <= 400) return NextResponse.json({ explanation: text, aiUsed: true });
  return NextResponse.json({ explanation: fallback, aiUsed: false });
}
