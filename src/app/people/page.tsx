import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { PeopleView } from "./PeopleView";

export const metadata: Metadata = { title: "People who fit how you live — Incola", description: "Flatmates matched on everyday situations." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <PeopleView />
      </main>
    </>
  );
}
