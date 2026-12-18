"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SUPPORT } from "@/content/site";
import { ContactRows } from "./ContactRows";
import { Icon } from "./Icon";

/** Indian Standard Time: open 10:00–20:00, Mon–Sat (matches SUPPORT.hours). */
function isClosedNow(): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date());
  const wd = parts.find((p) => p.type === "weekday")?.value;
  const hr = Number(parts.find((p) => p.type === "hour")?.value);
  return wd === "Sun" || hr < 10 || hr >= 20;
}

export function SupportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setClosed(isClosedNow());
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button, a")?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const f = ref.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-title"
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-md bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-sheet sm:inset-x-auto sm:bottom-20 sm:right-4 sm:w-[360px] sm:rounded-md sm:border sm:border-line"
            initial={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.25, ease: "easeOut" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="support-title" className="font-display text-xl font-bold">Talk to us</h2>
                <p className="mt-1 text-sm text-ink-2">{SUPPORT.hours}. {SUPPORT.replyPromise}.</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="-m-2 grid h-12 w-12 place-items-center">
                <Icon name="x" />
              </button>
            </div>
            {closed && (
              <p role="status" className="mt-3 rounded-md bg-paper p-3 text-sm">
                We&apos;re closed now. Leave a message and we&apos;ll reply by 12pm tomorrow.
              </p>
            )}
            <div className="mt-3">
              <ContactRows rowHeight="min-h-14" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
