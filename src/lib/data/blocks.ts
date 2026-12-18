import { demoGet, demoSet } from "@/lib/demo-store";
import { db, isDemo, requireUser } from "./shared";

/** People I have blocked. Demo mode keeps them in localStorage; Supabase mode uses the own-only `blocks` table. */
export async function listBlockedIds(): Promise<string[]> {
  const user = await requireUser();
  if (isDemo()) return demoGet<string[]>("blocks") ?? [];
  const { data, error } = await db().from("blocks").select("blocked_id").eq("blocker_id", user.id);
  if (error) throw error;
  return (data ?? []).map((r: { blocked_id: string }) => r.blocked_id);
}

export async function blockUser(otherId: string): Promise<void> {
  const user = await requireUser();
  if (otherId === user.id) throw new Error("You can't block yourself");
  if (isDemo()) {
    const cur = demoGet<string[]>("blocks") ?? [];
    if (!cur.includes(otherId)) demoSet("blocks", [...cur, otherId]);
    return;
  }
  const { error } = await db().from("blocks").upsert({ blocker_id: user.id, blocked_id: otherId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function unblockUser(otherId: string): Promise<void> {
  const user = await requireUser();
  if (isDemo()) { demoSet("blocks", (demoGet<string[]>("blocks") ?? []).filter((x) => x !== otherId)); return; }
  const { error } = await db().from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", otherId);
  if (error) throw error;
}

/** Sync helper for demo-mode filters. Always empty in Supabase mode (the database already hides blocked people). */
export function demoBlockedIds(): string[] {
  return isDemo() ? demoGet<string[]>("blocks") ?? [] : [];
}
