"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorBlock, Gate, Skeletons } from "@/components/Gate";
import { Button } from "@/components/Button";
import { listConversations } from "@/lib/data";
import type { Conversation } from "@/lib/types";

const when = (iso: string) => {
  const d = new Date(iso), now = new Date();
  return d.toDateString() === now.toDateString() ? d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

function List() {
  const [convs, setConvs] = useState<Conversation[] | null>(null);
  const [error, setError] = useState(false);
  const load = () => { setError(false); listConversations().then((c) => setConvs([...c].sort((a, b) => Date.parse(b.last_message?.created_at ?? b.created_at) - Date.parse(a.last_message?.created_at ?? a.created_at)))).catch(() => setError(true)); };
  useEffect(load, []);
  if (error) return <ErrorBlock onRetry={load} />;
  if (!convs) return <Skeletons n={4} h="h-[72px]" />;
  if (!convs.length) return <div className="py-8"><p className="font-semibold">No messages yet.</p><p className="text-ink-2">Find a flat or person you like and say hello.</p><div className="mt-4 flex gap-3"><Button href="/people">See people</Button><Button href="/flats" variant="secondary">See flats</Button></div></div>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {convs.map((c) => (
        <li key={c.id}>
          <Link href={`/messages/${c.id}`} className="flex min-h-[72px] items-center gap-3 py-2">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink font-semibold text-white" aria-hidden="true">{c.other_name.charAt(0).toUpperCase()}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{c.other_name}{c.listing_id ? " · about a flat" : ""}</span>
              <span className="block truncate text-sm text-ink-2">{c.last_message?.body ?? "No messages yet. Say hello."}</span>
            </span>
            <span className="text-xs text-ink-2">{c.last_message ? when(c.last_message.created_at) : ""}</span>
          </Link>
        </li>))}
    </ul>
  );
}

export function MessagesList() {
  return <div><h1 className="mb-4 font-display text-2xl font-bold lg:text-3xl">Messages</h1><Gate skeleton={<Skeletons n={4} h="h-[72px]" />}>{() => <List />}</Gate></div>;
}
