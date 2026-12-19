import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { FlatDetail } from "./FlatDetail";

export const metadata: Metadata = { title: "Flat — Incola", description: "Flat details, full cost and what we checked." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-44 pt-8 sm:px-6 lg:pb-8">
        <FlatDetail />
      </main>
    </>
  );
}
