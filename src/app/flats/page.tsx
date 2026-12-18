import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { FlatsView } from "./FlatsView";

export const metadata: Metadata = { title: "Verified flats in Gurugram — NestIt", description: "Verified flats in Gurugram with the full monthly cost shown up front." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <FlatsView />
      </main>
    </>
  );
}
