"use client";
import { useRef, useState } from "react";
import type { Listing } from "@/lib/types";
import { allIn, depositText, electricityText, fmtDate, inr, maintenanceText, moveInCost, perSqft } from "./listing-utils";

interface Row { label: string; text: (l: Listing) => string; num?: (l: Listing) => number }
const ROWS: Row[] = [
  { label: "All-in monthly", text: (l) => inr(allIn(l)), num: allIn },
  { label: "Move-in cost", text: (l) => inr(moveInCost(l)), num: moveInCost },
  { label: "Rent", text: (l) => inr(l.rent), num: (l) => l.rent },
  { label: "Deposit", text: depositText, num: (l) => l.rent * l.deposit_months },
  { label: "Maintenance", text: maintenanceText, num: (l) => (l.maintenance_payer === "tenant" ? l.maintenance : 0) },
  { label: "Electricity", text: electricityText },
  { label: "Water", text: (l) => l.water },
  { label: "Internet", text: (l) => l.internet },
  { label: "Cook / maid", text: (l) => l.cook_maid },
  { label: "Brokerage", text: () => "₹0" },
  { label: "Room size", text: (l) => `${l.room_size_sqft} sq ft` },
  { label: "₹ per sq ft", text: (l) => inr(perSqft(l)), num: perSqft },
  { label: "Lock-in", text: (l) => `${l.lock_in_months} months`, num: (l) => l.lock_in_months },
  { label: "Notice", text: (l) => `${l.notice_days} days`, num: (l) => l.notice_days },
  { label: "Available from", text: (l) => fmtDate(l.available_from) },
  { label: "Verified", text: (l) => fmtDate(l.verified_at) },
];

function lowest(row: Row, flats: Listing[]): Set<string> {
  if (!row.num) return new Set();
  const vals = flats.map((f) => row.num!(f));
  const min = Math.min(...vals);
  if (vals.every((v) => v === min)) return new Set(); // all equal: nothing is "lowest"
  return new Set(flats.filter((f) => row.num!(f) === min).map((f) => f.id));
}
const Val = ({ low, children }: { low: boolean; children: React.ReactNode }) =>
  <span className={low ? "font-bold" : ""}>{children}{low && <span className="ml-2 rounded-full border border-ink px-2 text-xs">Lowest</span>}</span>;

export function CompareTable({ flats }: { flats: Listing[] }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Comparison of {flats.length} flats</caption>
          <thead><tr><th scope="col" className="sticky left-0 bg-white p-3 text-ink-2">Flat</th>
            {flats.map((f) => <th scope="col" key={f.id} className="p-3 font-display text-base">{f.title.replace(/^Sample — /, "")}{f.sample && <span className="ml-2 rounded-full border border-ink px-2 text-xs font-semibold">Sample</span>}</th>)}</tr></thead>
          <tbody>
            {ROWS.map((r) => { const low = lowest(r, flats); return (
              <tr key={r.label} className="border-t border-line"><th scope="row" className="sticky left-0 bg-white p-3 font-medium text-ink-2">{r.label}</th>
                {flats.map((f) => <td key={f.id} className="p-3"><Val low={low.has(f.id)}>{r.text(f)}</Val></td>)}</tr>); })}
          </tbody>
        </table>
      </div>
      <div className="lg:hidden">
        <div ref={ref} tabIndex={0} aria-label="Compared flats, swipe sideways" className="flex snap-x snap-mandatory gap-3 overflow-x-auto"
          onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth * 0.8)))}>
          {flats.map((f) => (
            <section key={f.id} aria-label={f.title} className="w-[80%] shrink-0 snap-center rounded-md border border-line p-4">
              <h3 className="font-display text-lg font-bold">{f.title.replace(/^Sample — /, "")}{f.sample && <span className="ml-2 rounded-full border border-ink px-2 text-xs font-semibold">Sample</span>}</h3>
              <dl className="mt-2">{ROWS.map((r) => { const low = lowest(r, flats); return (
                <div key={r.label} className="border-t border-line py-2"><dt className="text-xs text-ink-2">{r.label}</dt><dd className="text-sm"><Val low={low.has(f.id)}>{r.text(f)}</Val></dd></div>); })}</dl>
            </section>))}
        </div>
        <p className="mt-2 text-center text-sm text-ink-2" aria-live="polite">{Math.min(i, flats.length - 1) + 1} of {flats.length}</p>
      </div>
    </div>
  );
}
