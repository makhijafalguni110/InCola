"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getMyAnswers, getMyProfile } from "@/lib/data/profile";
import type { Answers, AppUser, Profile } from "@/lib/types";
import { Button } from "./Button";

export interface Me { user: AppUser; profile: Profile | null; answers: Answers | null; hasAnswers: boolean }

export function ErrorBlock({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="py-8">
      <p className="font-semibold">Couldn&apos;t load this. Check your connection.</p>
      {onRetry && <div className="mt-4"><Button variant="secondary" onClick={onRetry}>Try again</Button></div>}
    </div>
  );
}

export function Skeletons({ n = 3, h = "h-40" }: { n?: number; h?: string }) {
  return <div aria-busy="true" aria-label="Loading" className="space-y-4">{Array.from({ length: n }).map((_, i) => <div key={i} className={`${h} rounded-md bg-paper`} />)}</div>;
}

/** Loads the signed-in user + profile + answers once. Signed-out users get a sign-in prompt. */
export function Gate({ children, skeleton }: { children: (me: Me) => ReactNode; skeleton?: ReactNode }) {
  const [state, setState] = useState<"loading" | "anon" | "error" | "ready">("loading");
  const [me, setMe] = useState<Me | null>(null);
  const load = useCallback(() => {
    setState("loading");
    (async () => {
      try {
        const user = await getCurrentUser();
        if (!user) return setState("anon");
        const [profile, answers] = await Promise.all([getMyProfile(), getMyAnswers()]);
        setMe({ user, profile, answers, hasAnswers: !!answers && Object.keys(answers).length > 0 });
        setState("ready");
      } catch { setState("error"); }
    })();
  }, []);
  useEffect(() => { load(); }, [load]);
  if (state === "loading") return <>{skeleton ?? <Skeletons />}</>;
  if (state === "error") return <ErrorBlock onRetry={load} />;
  if (state === "anon" || !me) {
    return <div className="py-8"><h1 className="font-display text-2xl font-bold">Sign in to continue</h1><p className="mt-2 text-ink-2">It takes a minute. No password needed.</p><div className="mt-6"><Button href="/signin">Sign in</Button></div></div>;
  }
  return <>{children(me)}</>;
}
