import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  if (!isSupabaseConfigured()) return NextResponse.redirect(`${origin}/`);

  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}/?auth_error=missing_code`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/?auth_error=exchange_failed`);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/?auth_error=no_user`);

  const { data: profile } = await supabase
    .from("profiles").select("id").eq("id", user.id).maybeSingle();
  return NextResponse.redirect(`${origin}${profile ? "/profile" : "/onboarding"}`);
}
