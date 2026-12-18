"use client";
import { useId, useState } from "react";
import { Icon } from "./Icon";

export type CostRow = { label: string; value: string; note?: string };

export function CostCard({
  allIn,
  moveIn,
  rows,
  example,
}: {
  allIn: string;
  moveIn: string;
  rows: CostRow[];
  example?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-md border border-line bg-white p-5">
      {example && <span className="mb-3 inline-block rounded-full border border-line px-2.5 text-xs font-medium text-ink-2">Example</span>}
      <p className="text-sm text-ink-2">All-in, every month</p>
      <p className="font-display text-3xl font-bold">≈ {allIn}<span className="text-base font-normal text-ink-2"> / month</span></p>
      <p className="mt-2 text-sm text-ink-2">To move in</p>
      <p className="font-display text-xl font-bold">≈ {moveIn}</p>
      <dl className="mt-4 border-t border-line">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm">
            <dt>
              {r.label}
              {r.note && <span className="block text-xs text-ink-2">{r.note}</span>}
            </dt>
            <dd className="flex items-center gap-1.5 font-semibold">
              {r.label === "Brokerage" && <Icon name="check" size={16} className="text-verified-ink" />}
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="mt-3 flex min-h-12 items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4"
      >
        How we work this out
        <Icon name="chevron" size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={id} className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden" inert={!open}>
          <ul className="space-y-1 text-sm text-ink-2">
            <li>Monthly all-in = rent + maintenance + an estimate of electricity use.</li>
            <li>Move-in = first month&apos;s rent + deposit + maintenance.</li>
            <li>Every figure on a real listing is confirmed with the owner on our visit.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
