"use client";
import { useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { reportTarget } from "@/lib/data";
import type { ShortlistType } from "@/lib/types";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

export function ReportSheet({ open, onClose, type, targetId, title, reasons }: { open: boolean; onClose: () => void; type: ShortlistType; targetId: string; title: string; reasons: string[] }) {
  const [reason, setReason] = useState(reasons[0]);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"form" | "sending" | "sent" | "error">("form");
  const close = () => { onClose(); setTimeout(() => setState("form"), 300); };
  async function send() {
    setState("sending");
    try {
      if (!(await getCurrentUser())) { window.location.assign("/signin"); return; }
      await reportTarget(type, targetId, note.trim() ? `${reason}: ${note.trim()}` : reason);
      setState("sent");
    } catch { setState("error"); }
  }
  return (
    <Sheet open={open} title={title} onClose={close}
      footer={state === "sent" ? <Button fullWidth variant="secondary" onClick={close}>Close</Button> : <Button fullWidth loading={state === "sending"} onClick={send}>Send report</Button>}>
      {state === "sent" ? <p role="status" className="py-2 font-semibold">Thanks. We&apos;ll check this within 24 hours.</p> : (
        <div className="space-y-4">
          <div role="radiogroup" aria-label="Reason" className="space-y-2">
            {reasons.map((r) => (
              <label key={r} className="flex min-h-12 items-center gap-3 rounded-md border border-line px-3">
                <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="h-5 w-5 accent-[var(--c-ink)]" />{r}
              </label>))}
          </div>
          <div><label htmlFor="rnote" className="font-semibold">Note (optional)</label>
            <textarea id="rnote" value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} className="mt-2 w-full rounded-md border border-line bg-paper p-3" /></div>
          {state === "error" && <p role="alert" className="text-sm font-medium text-error">We couldn&apos;t send that. Try again.</p>}
        </div>
      )}
    </Sheet>
  );
}
