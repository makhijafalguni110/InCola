import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Sign in — NestIt", description: "Sign in to NestIt with Google." };

export default function SignInPage() {
  return (
    <>
      <Header variant="marketing" />
      <main className="mx-auto max-w-[400px] px-4 py-12">
        <h1 className="font-display text-2xl font-bold">Sign in to NestIt</h1>
        <p className="mt-2 text-ink-2">No password needed.</p>
        <SignInForm />
        <p className="mt-6 text-sm text-ink-2">By continuing you agree to our Terms and Privacy Policy.</p>
      </main>
    </>
  );
}
