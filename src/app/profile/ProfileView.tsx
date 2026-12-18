"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { Icon } from "@/components/Icon";
import { PhoneVerify, verifiedLabel } from "@/components/PhoneVerify";
import { getCurrentUser } from "@/lib/auth";
import { getMyAnswers, getMyProfile } from "@/lib/data/profile";
import type { Answers, AppUser, Profile } from "@/lib/types";
import { inr, lifestyleChips, ROLES } from "../onboarding/helpers";

const LABEL: Record<string, string> = { student: "Student", professional: "Professional", other: "Other", woman: "Woman", man: "Man", women: "Women", men: "Men", any: "Any" };

function Row({ label, value, step }: { label: string; value: string; step: number }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-3">
      <div><dt className="text-sm text-ink-2">{label}</dt><dd className="font-medium">{value}</dd></div>
      <Link href={`/onboarding?step=${step}`} className="flex min-h-12 items-center text-sm font-semibold text-accent underline underline-offset-4" aria-label={`Edit ${label}`}>Edit</Link>
    </div>
  );
}

export function ProfileView() {
  const [state, setState] = useState<"loading" | "anon" | "empty" | "ready" | "error">("loading");
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [answers, setAnswers] = useState<Answers | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const u = await getCurrentUser();
        if (!u) return setState("anon");
        setUser(u);
        const [p, a] = await Promise.all([getMyProfile(), getMyAnswers()]);
        setProfile(p); setAnswers(a);
        setState(p ? "ready" : "empty");
      } catch { setState("error"); }
    })();
  }, []);

  if (state === "loading") {
    return <div aria-busy="true" className="space-y-4"><div className="h-16 w-16 rounded-full bg-paper" /><div className="h-8 w-1/2 bg-paper" />{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 bg-paper" />)}</div>;
  }
  if (state === "anon") {
    return <div><h1 className="font-display text-2xl font-bold">Sign in to see your profile</h1><div className="mt-6"><Button href="/signin">Sign in</Button></div></div>;
  }
  if (state === "error") {
    return <div role="alert"><h1 className="font-display text-2xl font-bold">We couldn&apos;t load your profile.</h1><p className="mt-2 text-ink-2">Check your connection and try again.</p><div className="mt-6"><Button onClick={() => window.location.reload()}>Retry</Button></div></div>;
  }
  if (state === "empty" || !profile) {
    return <div><h1 className="font-display text-2xl font-bold">Hello{user?.name ? `, ${user.name}` : ""}.</h1><p className="mt-2 text-ink-2">Your profile isn&apos;t set up yet.</p><div className="mt-6"><Button href="/onboarding">Set up my profile</Button></div></div>;
  }

  const chips = answers ? lifestyleChips(answers) : [];
  const role = ROLES.find((r) => r.value === profile.role)?.label ?? profile.role;
  const masked = profile.phone_e164 ? `+91 ••••• ••${profile.phone_e164.slice(-3)}` : null;
  const isHost = profile.role === "owner" || profile.role === "room_host";
  const sub = [LABEL[profile.occupation], profile.preferred_sectors[0]].filter(Boolean).join(" · ");
  const moveIn = profile.move_in_month ? new Date(profile.move_in_month).toLocaleString("en-IN", { month: "long", year: "numeric" }) : "Flexible";

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-ink font-display text-2xl font-bold text-white" aria-hidden="true">{profile.full_name.charAt(0).toUpperCase()}</span>
        <div>
          <h1 className="font-display text-2xl font-bold">{profile.full_name}</h1>
          {!isHost && sub && <p className="text-ink-2">{sub}</p>}
          {profile.phone_verified && masked && (
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-verified px-3 py-1 text-sm font-medium">
              <Icon name="shield" size={16} />{verifiedLabel()} · {masked}
            </p>
          )}
        </div>
      </div>

      {!profile.phone_verified && (
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="font-display text-xl font-bold">Verify your phone</h2>
          <p className="mb-4 mt-1 text-sm text-ink-2">Verified profiles are easier to trust. This is a demo check: no SMS is sent.</p>
          <div className="max-w-sm"><PhoneVerify onVerified={(e164) => setProfile({ ...profile, phone_e164: e164, phone_verified: true })} /></div>
        </section>
      )}

      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-xl font-bold">Basics</h2>
        <dl className="mt-2">
          <Row label="I am here for" value={role} step={1} />
          {!isHost && (<>
            <Row label="Occupation" value={LABEL[profile.occupation] ?? "—"} step={2} />
            <Row label="Flatmates I'd like" value={profile.flatmate_gender_pref ? LABEL[profile.flatmate_gender_pref] ?? "—" : "Not set"} step={2} />
            <Row label="Monthly budget" value={profile.budget_min && profile.budget_max ? `${inr(profile.budget_min)} – ${inr(profile.budget_max)}` : "Not set"} step={2} />
            <Row label="Preferred sectors" value={profile.preferred_sectors.length ? profile.preferred_sectors.join(", ") : "Any"} step={2} />
            <Row label="Move-in" value={moveIn} step={2} />
          </>)}
        </dl>
      </section>

      {!isHost && (
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="font-display text-xl font-bold">How I live</h2>
          {chips.length ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">{chips.map((c) => <Chip key={c} label={c} />)}</div>
              <div className="mt-4 flex flex-wrap gap-3"><Button href="/people">See people</Button><Button href="/flats" variant="secondary">See flats</Button></div>
              <Link href="/onboarding?step=3" className="mt-3 flex min-h-12 items-center text-sm font-semibold text-accent underline underline-offset-4">Retake the 12 questions</Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-ink-2">Add how you live to get better matches.</p>
              <div className="mt-4"><Button href="/onboarding?step=3">Answer 12 questions</Button></div>
            </>
          )}
        </section>
      )}

      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-xl font-bold">Privacy</h2>
        <p className="mt-2 text-ink-2">Your phone and email are hidden until you both agree to connect.</p>
        <div className="mt-6"><Button href="/onboarding?step=1" variant="secondary">Edit profile</Button></div>
      </section>
    </div>
  );
}
