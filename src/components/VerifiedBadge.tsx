"use client";
import { useId, useState } from "react";
import { Icon } from "./Icon";

/** Sage pill. Only render with a real date and verifier name (or clearly labelled example). */
export function VerifiedBadge({ date, verifier, size = "md" }: { date: string; verifier: string; size?: "sm" | "md" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className={`inline-flex min-h-12 items-center gap-1.5 rounded-full bg-verified px-3.5 font-medium text-ink ${size === "sm" ? "text-xs" : "text-sm"}`}
      >
        <Icon name="shield" size={size === "sm" ? 16 : 18} />
        NestIt Verified · {date} · {verifier}
      </button>
      {open && (
        <div id={id} role="region" aria-label="What we checked" className="absolute left-0 top-full z-10 mt-2 w-72 rounded-md border border-line bg-white p-4 text-sm text-ink">
          <p className="font-semibold">What we checked</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-2">
            <li>Owner&apos;s ID and ownership papers</li>
            <li>Photos and room measurements, taken by us</li>
            <li>Locks, water, power and the lift</li>
          </ul>
        </div>
      )}
    </div>
  );
}
