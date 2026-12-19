import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { PersonDetail } from "./PersonDetail";

export const metadata: Metadata = { title: "Person — Incola", description: "Why you might fit as flatmates." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <PersonDetail />
      </main>
    </>
  );
}
