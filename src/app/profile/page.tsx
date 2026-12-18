import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { ProfileView } from "./ProfileView";

export const metadata: Metadata = { title: "Your profile — NestIt", description: "Your NestIt profile and answers." };

export default function ProfilePage() {
  return (
    <>
      <Header variant="app" />
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-8 sm:px-6 lg:pb-8">
        <ProfileView />
      </main>
    </>
  );
}
