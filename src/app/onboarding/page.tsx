import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Set up your profile — NestIt", description: "Tell us what you need and how you live." };

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <Onboarding />
    </Suspense>
  );
}
