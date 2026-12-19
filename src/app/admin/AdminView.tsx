"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorBlock, Skeletons } from "@/components/Gate";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/data";
import { ListingsAdmin } from "./ListingsAdmin";
import { ReportsQueue, VisitsQueue } from "./Queues";

const TABS = ["Listings", "Visits", "Reports"] as const;

export function AdminView() {
  const [state, setState] = useState<"loading" | "anon" | "no" | "yes" | "error">("loading");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Listings");
  useEffect(() => {
    (async () => {
      try {
        if (!(await getCurrentUser())) return setState("anon");
        setState((await isAdmin()) ? "yes" : "no");
      } catch { setState("error"); }
    })();
  }, []);
  if (state === "loading") return <Skeletons n={3} h="h-20" />;
  if (state === "error") return <ErrorBlock onRetry={() => window.location.reload()} />;
  if (state === "anon") return <div className="py-8"><h1 className="font-display text-2xl font-bold">Sign in to continue</h1><div className="mt-4"><Button href="/signin">Sign in</Button></div></div>;
  if (state === "no") return (
    <div className="py-8"><h1 className="font-display text-2xl font-bold">Founders only</h1>
      <p className="mt-2 text-ink-2">This area is for the Incola team. Sorry about that.</p><div className="mt-4"><Button href="/flats">See flats</Button></div></div>
  );
  return (
    <div>
      <h1 className="font-display text-2xl font-bold lg:text-3xl">Admin</h1>
      <div role="tablist" aria-label="Admin sections" className="mt-4 flex border-b border-line">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-12 flex-1 border-b-2 px-4 text-lg font-semibold ${tab === t ? "border-ink" : "border-transparent text-ink-2"}`}>{t}</button>)}
      </div>
      <div role="tabpanel" className="mt-5">
        {tab === "Listings" ? <ListingsAdmin /> : tab === "Visits" ? <VisitsQueue /> : <ReportsQueue />}
      </div>
    </div>
  );
}
