"use client";
import { useState } from "react";
import { Button } from "@/components/Button";
import { isSupabaseConfigured } from "@/lib/config";
import { signInWithGoogle } from "@/lib/auth";

export function SignInForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const demo = !isSupabaseConfigured();
  async function go() {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch {
      setError("Couldn't sign in with Google. Try again.");
      setBusy(false);
    }
  }
  return (
    <div className="mt-8 space-y-3">
      <Button onClick={go} loading={busy} size="lg" fullWidth>
        {demo ? "Continue as demo user" : "Continue with Google"}
      </Button>
      {demo && <p className="text-sm text-ink-2">Demo mode: no real sign-in. Your answers stay in this browser only.</p>}
      <p aria-live="polite" className="min-h-5 text-sm font-medium text-error">{error}</p>
      <p className="text-sm text-ink-2">You&apos;ll verify your phone number after sign-in, once your profile is saved.</p>
    </div>
  );
}
