import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { demoGet, demoSet } from "@/lib/demo-store";
import { getCurrentUser } from "@/lib/auth";
import type { Answers, Profile, ProfileInput } from "@/lib/types";

async function requireUser() {
  const u = await getCurrentUser();
  if (!u) throw new Error("Not signed in");
  return u;
}

export async function getMyProfile(): Promise<Profile | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (!isSupabaseConfigured()) return demoGet<Profile>("profile");
  const { data, error } = await createClient()
    .from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function saveMyProfile(p: ProfileInput): Promise<Profile> {
  const user = await requireUser();
  if (!isSupabaseConfigured()) {
    const existing = demoGet<Profile>("profile");
    const next: Profile = {
      ...p,
      id: user.id,
      phone_verified: p.phone_verified ?? existing?.phone_verified ?? false,
    };
    demoSet("profile", next);
    return next;
  }
  const row: Record<string, unknown> = { ...p, id: user.id };
  if (p.phone_verified === undefined) delete row.phone_verified; // don't clobber on upsert
  const { data, error } = await createClient()
    .from("profiles").upsert(row).select().single();
  if (error) throw error;
  return data as Profile;
}

export async function getMyAnswers(): Promise<Answers | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (!isSupabaseConfigured()) return demoGet<Answers>("answers");
  const { data, error } = await createClient()
    .from("lifestyle_answers").select("answers").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return (data?.answers as Answers | undefined) ?? null;
}

/** Requires a saved profile first (foreign key). */
export async function saveMyAnswers(answers: Answers): Promise<void> {
  const user = await requireUser();
  if (!isSupabaseConfigured()) {
    demoSet("answers", answers);
    return;
  }
  const { error } = await createClient().from("lifestyle_answers").upsert({
    user_id: user.id,
    answers,
    completed_at: new Date().toISOString(),
  });
  if (error) throw error;
}

/** Call only after verifyOtp() succeeds (demo OTP for now). */
export async function markPhoneVerified(phone: string): Promise<void> {
  const user = await requireUser();
  if (!isSupabaseConfigured()) {
    const existing = demoGet<Profile>("profile");
    if (!existing) throw new Error("Save your profile first");
    demoSet("profile", { ...existing, phone_e164: phone, phone_verified: true });
    return;
  }
  const { error } = await createClient()
    .from("profiles").update({ phone_e164: phone, phone_verified: true }).eq("id", user.id);
  if (error) throw error;
}
