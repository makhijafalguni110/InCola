"use client";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorBlock, Skeletons } from "@/components/Gate";
import { Icon } from "@/components/Icon";
import { adminListListings, adminListReports, adminListVisitRequests, adminSetVisitStatus, adminUpsertListing } from "@/lib/data";
import type { Listing, Report, VisitRequest } from "@/lib/types";

const SLA_MS = 2 * 3600000;
const STATUS: { v: VisitRequest["status"]; label: string }[] = [{ v: "new", label: "To call" }, { v: "called", label: "Called" }, { v: "done", label: "Done" }];
const age = (iso: string) => { const h = Math.floor((Date.now() - Date.parse(iso)) / 3600000); return h < 1 ? "under an hour ago" : h < 48 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`; };
const sla = (iso: string) => { const left = Date.parse(iso) + SLA_MS - Date.now(); if (left <= 0) return null; const m = Math.floor(left / 60000); return `Due in ${Math.floor(m / 60)}h ${m % 60}m`; };

export function VisitsQueue() {
  const [rows, setRows] = useState<VisitRequest[] | null>(null);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    setError(false);
    Promise.all([adminListVisitRequests(), adminListListings()]).then(([v, l]) => { setRows(v); setTitles(Object.fromEntries(l.map((x) => [x.id, x.title]))); }).catch(() => setError(true));
  }, []);
  useEffect(load, [load]);
  async function set(v: VisitRequest, status: VisitRequest["status"]) {
    setRows((c) => c?.map((x) => (x.id === v.id ? { ...x, status } : x)) ?? c);
    await adminSetVisitStatus(v.id, status).catch(load);
  }
  if (error) return <ErrorBlock onRetry={load} />;
  if (!rows) return <Skeletons h="h-28" />;
  if (!rows.length) return <p className="py-6 text-ink-2">No visit requests yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((v) => { const due = sla(v.created_at); return (
        <li key={v.id} className="rounded-md border border-line p-4">
          <p className="text-lg font-semibold">{titles[v.listing_id]?.replace(/^Sample — /, "") ?? "A flat"}</p>
          <p>Seeker {v.user_id.slice(-4)} · {v.preferred_time}</p>
          {v.note && <p className="text-ink-2">“{v.note}”</p>}
          <p className="mt-1 text-sm">
            {v.status === "new" ? (due ? <span>{due}</span> : <span className="inline-flex items-center gap-1 font-semibold text-error"><Icon name="triangle" size={16} />Overdue</span>) : <span className="text-ink-2">Requested {age(v.created_at)}</span>}
          </p>
          <div role="radiogroup" aria-label="Call status" className="mt-3 flex flex-wrap gap-2">
            {STATUS.map((s) => <button key={s.v} type="button" role="radio" aria-checked={v.status === s.v} onClick={() => set(v, s.v)}
              className={`min-h-12 rounded-full border border-ink px-4 font-medium ${v.status === s.v ? "bg-ink text-white" : "bg-white"}`}>{s.label}</button>)}
          </div>
        </li>); })}
    </ul>
  );
}

export function ReportsQueue() {
  const [rows, setRows] = useState<Report[] | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const load = useCallback(() => {
    setError(false); setDismissed(JSON.parse(localStorage.getItem("incola_dismissed_reports") ?? "[]") as string[]);
    Promise.all([adminListReports(), adminListListings()]).then(([r, l]) => { setRows(r); setListings(l); }).catch(() => setError(true));
  }, []);
  useEffect(load, [load]);
  const hide = async (l: Listing) => { await adminUpsertListing({ ...l, status: "hidden" }).catch(() => {}); load(); };
  const dismiss = (id: string) => { const n = [...dismissed, id]; setDismissed(n); localStorage.setItem("incola_dismissed_reports", JSON.stringify(n)); };
  if (error) return <ErrorBlock onRetry={load} />;
  if (!rows) return <Skeletons h="h-28" />;
  const open = rows.filter((r) => !dismissed.includes(r.id));
  if (!open.length) return <p className="py-6 text-ink-2">No open reports.</p>;
  return (
    <ul className="space-y-3">
      {open.map((r) => { const l = r.target_type === "listing" ? listings.find((x) => x.id === r.target_id) : undefined; return (
        <li key={r.id} className="rounded-md border border-line p-4">
          <p className="text-lg font-semibold">{r.reason}</p>
          <p className="text-ink-2">{r.target_type === "listing" ? (l ? l.title : "A listing") : "A person"} · {age(r.created_at)}{l?.status === "hidden" ? " · Hidden" : ""}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {l && l.status !== "hidden" && <Button variant="danger" onClick={() => hide(l)}>Hide listing</Button>}
            <Button variant="secondary" onClick={() => dismiss(r.id)}>Dismiss</Button>
          </div>
        </li>); })}
    </ul>
  );
}
