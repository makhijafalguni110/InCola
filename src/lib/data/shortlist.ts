import { demoGet, demoSet } from "@/lib/demo-store";
import type { ShortlistItem, ShortlistType } from "@/lib/types";
import { db, isDemo, requireUser } from "./shared";

export async function listShortlist(): Promise<ShortlistItem[]> {
  const user = await requireUser();
  if (isDemo()) return demoGet<ShortlistItem[]>("shortlist") ?? [];
  const { data, error } = await db().from("shortlists").select("target_type,target_id,created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ShortlistItem[];
}

export async function isShortlisted(type: ShortlistType, id: string): Promise<boolean> {
  return (await listShortlist()).some((s) => s.target_type === type && s.target_id === id);
}

/** Adds or removes. Returns true if the item is now shortlisted. */
export async function toggleShortlist(type: ShortlistType, id: string): Promise<boolean> {
  const user = await requireUser();
  const already = await isShortlisted(type, id);
  if (isDemo()) {
    const list = demoGet<ShortlistItem[]>("shortlist") ?? [];
    demoSet("shortlist", already
      ? list.filter((s) => !(s.target_type === type && s.target_id === id))
      : [{ target_type: type, target_id: id, created_at: new Date().toISOString() }, ...list]);
    return !already;
  }
  const t = db().from("shortlists");
  const { error } = already
    ? await t.delete().eq("user_id", user.id).eq("target_type", type).eq("target_id", id)
    : await t.insert({ user_id: user.id, target_type: type, target_id: id });
  if (error) throw error;
  return !already;
}
