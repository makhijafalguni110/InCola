import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";

export const isDemo = () => !isSupabaseConfigured();
export const db = () => createClient();

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) throw new Error("Not signed in");
  return u;
}

export const newId = (p: string) =>
  `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
