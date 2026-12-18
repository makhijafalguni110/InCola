import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Thread } from "./Thread";

export const metadata: Metadata = { title: "Chat — NestIt", description: "A conversation." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <Thread />
      </main>
    </>
  );
}
