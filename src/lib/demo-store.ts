// DEMO MODE storage: localStorage with prefix nestit_demo_. Never used when Supabase is configured.
const P = "nestit_demo_";

export function demoGet<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(P + key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
export function demoSet(key: string, value: unknown) {
  window.localStorage.setItem(P + key, JSON.stringify(value));
}
export function demoRemove(key: string) {
  window.localStorage.removeItem(P + key);
}

export const DEMO_USER = { id: "demo-user", email: "demo@nestit.local", name: "Demo User", isDemo: true } as const;
