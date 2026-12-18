import "server-only";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

/** null = allowed. Demo mode (no Supabase) allows everyone; Supabase mode requires profiles.is_admin. */
export async function requireAdminResponse(): Promise<NextResponse | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", auth.user.id).maybeSingle();
  if (data?.is_admin !== true) return NextResponse.json({ error: "Founders only" }, { status: 403 });
  return null;
}

/** null = allowed. Supabase mode needs a signed-in user so the free Gemini quota can't be drained anonymously. */
export async function requireUserResponse(): Promise<NextResponse | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  return auth.user ? null : NextResponse.json({ error: "Sign in required" }, { status: 401 });
}
