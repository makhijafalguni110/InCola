import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { AdminView } from "./AdminView";

export const metadata: Metadata = { title: "Admin — NestIt", description: "Founders only." };

export default function Page() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-[1120px] px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <AdminView />
      </main>
    </>
  );
}
