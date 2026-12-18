"use client";
import { useState } from "react";
import { blockUser } from "@/lib/data";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

/** Confirm sheet for "Block". Blocked people can't message you or start a chat, and vanish from your matches. */
export function BlockSheet({ open, onClose, targetId, name, onBlocked }: { open: boolean; onClose: () => void; targetId: string; name: string; onBlocked: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function confirm() {
    setBusy(true); setError(false);
    try { await blockUser(targetId); onClose(); onBlocked(); } catch { setError(true); } finally { setBusy(false); }
  }
  return (
    <Sheet open={open} title={`Block ${name}?`} onClose={onClose}
      footer={<div className="flex flex-col gap-2"><Button fullWidth loading={busy} onClick={confirm}>Block {name}</Button><Button fullWidth variant="secondary" onClick={onClose}>Not now</Button></div>}>
      <p>{name} won&apos;t be able to message you, and you won&apos;t see each other in matches. They aren&apos;t told that you blocked them.</p>
      <p className="mt-2 text-sm text-ink-2">If someone made you feel unsafe, please also use Report so the NestIt team can act.</p>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-error">We couldn&apos;t block right now. Try again.</p>}
    </Sheet>
  );
}
