"use client";
import { useCallback, useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { listShortlist, toggleShortlist } from "@/lib/data";
import type { ShortlistItem, ShortlistType } from "@/lib/types";

/** Shortlist state with optimistic toggle. Signed-out users get an empty list; toggling then sends them to sign in. */
export function useShortlist() {
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    getCurrentUser().then((u) => (u ? listShortlist() : [])).then(setItems).catch(() => setItems([]));
  }, []);
  const has = useCallback((t: ShortlistType, id: string) => items.some((i) => i.target_type === t && i.target_id === id), [items]);
  const toggle = useCallback(async (t: ShortlistType, id: string) => {
    if (!(await getCurrentUser())) { window.location.assign("/signin"); return; }
    setError("");
    const was = items.some((i) => i.target_type === t && i.target_id === id);
    setItems((cur) => was ? cur.filter((i) => !(i.target_type === t && i.target_id === id)) : [{ target_type: t, target_id: id, created_at: new Date().toISOString() }, ...cur]);
    try { await toggleShortlist(t, id); }
    catch { setError("We couldn't save that. Try again."); setItems(await listShortlist().catch(() => items)); }
  }, [items]);
  return { items, has, toggle, error, setItems };
}
