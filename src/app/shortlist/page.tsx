import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ShortlistView } from "./ShortlistView";

export const metadata: Metadata = { title: "Your shortlist — Incola", description: "Flats and people you saved, with compare." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <ShortlistView />
      </main>
    </>
  );
}
