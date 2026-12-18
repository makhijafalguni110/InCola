import { QUESTIONS, type Question } from "@/content/questions";
import type { Answers, Role } from "@/lib/types";

export const ROLES: { value: Role; label: string }[] = [
  { value: "seeker_flat", label: "Looking for a flat" },
  { value: "seeker_flatmate", label: "Looking for a flatmate" },
  { value: "seeker_both", label: "Both" },
  { value: "room_host", label: "I have a room in my flat" },
  { value: "owner", label: "I own a flat to rent" },
];
export const isHostRole = (r: Role | null) => r === "owner" || r === "room_host";

export const SECTORS = [
  "Sector 14", "Sector 29", "Sector 43", "Sector 45", "Sector 49", "Sector 50", "Sector 54", "Sector 56", "Sector 57", "Sector 62",
  "DLF Phase 1", "DLF Phase 2", "DLF Phase 3", "DLF Phase 4", "DLF Phase 5", "Golf Course Road", "Sohna Road", "Udyog Vihar", "MG Road", "Cyber City",
];

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Next 6 months as { value: "YYYY-MM-01", label }. */
export function nextMonths(now = new Date()) {
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    return { value, label: d.toLocaleString("en-IN", { month: "long", year: "numeric" }) };
  });
}

/** Stable per-user shuffle so option position doesn't bias answers (questions.ts asks for this). */
export function shuffledOptions(q: Question, seed: string) {
  const h = (s: string) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
  return [...q.options].sort((a, b) => h(seed + a.id) - h(seed + b.id));
}

/** Up to 6 plain-language chips from answers: low half -> lowLabel, high half -> highLabel. */
export function lifestyleChips(answers: Answers): string[] {
  const out: string[] = [];
  for (const q of QUESTIONS) {
    const o = q.options.find((x) => x.id === answers[q.id]);
    if (o) out.push(o.value <= 1 ? q.lowLabel : q.highLabel);
  }
  return out.slice(0, 6);
}
