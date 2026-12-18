// Server-only Gemini helper (free tier). Never import this from client components.
// PRIVACY RULE (CLAUDE.md section 4): never send names, phones, emails, bios or messages.
// Callers pass only structured, non-personal fields; free text goes through sanitizeForAI first.
import "server-only";

const DEFAULT_MODEL = "gemini-2.5-flash";
const TIMEOUT_MS = 8000;

export const hasGeminiKey = () => Boolean(process.env.GEMINI_API_KEY);

/** Strips emails and any digit sequences (phone-like or 4+ digits) so no contact data can leave the server. */
export function sanitizeForAI(text: string, maxLen = 600): string {
  return text
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, "[email]")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, "[number]")
    .replace(/\d{4,}/g, "[number]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** Returns the model's text, or null on no key / timeout / any error (callers must have a fallback). */
export async function callGemini(prompt: string, opts: { json?: boolean; temperature?: number } = {}): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: opts.temperature ?? 0.4,
          maxOutputTokens: 400,
          ...(opts.json ? { responseMimeType: "application/json" } : {}),
        },
      }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
