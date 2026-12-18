import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { DEMO_USER, demoGet, demoRemove, demoSet } from "@/lib/demo-store";
import type { AppUser } from "@/lib/types";

/** Client-side. In demo mode signs in as "Demo User" with no network. */
export async function signInWithGoogle(): Promise<void> {
  if (!isSupabaseConfigured()) {
    demoSet("session", true);
    window.location.assign("/onboarding");
    return;
  }
  const { error } = await createClient().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured()) {
    demoRemove("session");
    return;
  }
  await createClient().auth.signOut();
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isSupabaseConfigured()) return demoGet<boolean>("session") ? { ...DEMO_USER } : null;
  const { data } = await createClient().auth.getUser();
  const u = data.user;
  if (!u) return null;
  return {
    id: u.id,
    email: u.email ?? null,
    name: (u.user_metadata?.full_name as string | undefined) ?? null,
    isDemo: false,
  };
}
