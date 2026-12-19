"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/Button";
import { ErrorBlock, Gate, Skeletons } from "@/components/Gate";
import { Icon } from "@/components/Icon";
import { BlockSheet } from "@/components/BlockSheet";
import { ReportSheet } from "@/components/ReportSheet";
import { Sheet } from "@/components/Sheet";
import { SUPPORT } from "@/content/site";
import { BlockedError, ContactMaskedError, getRevealState, listConversations, listMessages, requestContactReveal, sendMessage, subscribeMessages } from "@/lib/data";
import type { Conversation, Message, RevealState } from "@/lib/types";

interface Pending { tempId: string; body: string; status: "sending" | "failed" }
const hm = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

function Bubble({ mine, text, time, status, onRetry }: { mine: boolean; text: string; time?: string; status?: "sending" | "sent" | "failed"; onRetry?: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.li initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] rounded-md px-3 py-2 ${mine ? "bg-ink text-white" : "bg-paper text-ink"} ${status === "sending" ? "opacity-60" : ""}`}>
        <p className="whitespace-pre-wrap break-words">{text}</p>
        <p className={`mt-1 text-xs ${mine ? "text-white/80" : "text-ink-2"}`}>
          {status === "sending" ? "Sending…" : status === "failed" ? <button type="button" onClick={onRetry} className="min-h-8 font-semibold underline">Not sent. Tap to retry.</button> : time}
        </p>
      </div>
    </motion.li>
  );
}

function RevealPanel({ state, name, onShare }: { state: RevealState; name: string; onShare: () => void }) {
  const [open, setOpen] = useState(true);
  const both = state.mine && state.theirs;
  const chip = (on: boolean, label: string) => <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${on ? "border-ink bg-ink text-white" : "border-line text-ink-2"}`}>{on && <Icon name="check" size={14} />}{label}</span>;
  return (
    <section aria-label="Sharing numbers" className="border-b border-line bg-paper px-4 py-2">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-12 w-full items-center justify-between text-left text-sm font-semibold">
        {both ? "Numbers visible" : "Your number stays hidden"}<Icon name="chevron" size={18} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <div className="pb-2">
          {!both && <p className="text-sm text-ink-2">Your number stays hidden until you both choose to share.</p>}
          <div className="mt-2 flex flex-wrap gap-2">{chip(state.mine, "You shared")}{chip(state.theirs, "They shared")}{chip(both, "Numbers visible")}</div>
          {both && state.phone && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="mt-3 font-semibold" role="status">{name}: {state.phone}</motion.p>}
          {!state.mine && <div className="mt-3"><Button onClick={onShare}>Share my number</Button></div>}
          {state.mine && !state.theirs && <p className="mt-3 text-sm text-ink-2">Waiting for {name} to share theirs.</p>}
        </div>
      )}
    </section>
  );
}

function SafetyTips({ onClose }: { onClose: () => void }) {
  return (
    <section aria-label="Safety tips" className="m-4 rounded-md border border-line p-4">
      <div className="flex items-start justify-between"><h2 className="flex items-center gap-2 font-semibold"><Icon name="shield" size={20} />Safety tips</h2>
        <button type="button" onClick={onClose} aria-label="Dismiss safety tips" className="-m-2 grid h-12 w-12 place-items-center"><Icon name="x" /></button></div>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
        <li>Meet in daylight, in a public place first.</li><li>Tell a friend where you&apos;re going.</li><li>Never pay token money before you&apos;ve seen the flat.</li>
        <li>{SUPPORT.phone ? <a href={`tel:${SUPPORT.phone}`} className="font-semibold underline">Call Incola anytime</a> : "Call Incola anytime"}: we&apos;ll pick up.</li>
      </ul>
    </section>
  );
}

function Chat({ userId }: { userId: string }) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [conv, setConv] = useState<Conversation | null | undefined>(undefined);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [reveal, setReveal] = useState<RevealState>({ mine: false, theirs: false });
  const [error, setError] = useState(false);
  const [text, setText] = useState("");
  const [maskedErr, setMaskedErr] = useState("");
  const [tips, setTips] = useState(false);
  const [shareSheet, setShareSheet] = useState(false);
  const [report, setReport] = useState(false);
  const [block, setBlock] = useState(false);
  const [menu, setMenu] = useState(false);
  const [offline, setOffline] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const tipsKey = `incola_tips_dismissed_${id}`;

  const load = useCallback(() => {
    setError(false);
    Promise.all([listConversations(), listMessages(id), getRevealState(id)]).then(([cs, ms, rs]) => {
      setConv(cs.find((c) => c.id === id) ?? null); setMsgs(ms); setReveal(rs);
      setTips(!localStorage.getItem(tipsKey));
    }).catch(() => setError(true));
  }, [id, tipsKey]);
  useEffect(load, [load]);

  useEffect(() => subscribeMessages(id, (m) => setMsgs((c) => (c.some((x) => x.id === m.id) ? c : [...c, m]))), [id]);
  useEffect(() => {
    const on = () => setOffline(false), off = () => setOffline(true);
    setOffline(!navigator.onLine);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs.length, pending.length]);

  async function deliver(body: string, tempId: string) {
    setPending((c) => c.some((p) => p.tempId === tempId) ? c.map((p) => p.tempId === tempId ? { ...p, status: "sending" } : p) : [...c, { tempId, body, status: "sending" }]);
    try {
      const m = await sendMessage(id, body);
      setPending((c) => c.filter((p) => p.tempId !== tempId));
      setMsgs((c) => (c.some((x) => x.id === m.id) ? c : [...c, m]));
    } catch (e) {
      setPending((c) => c.filter((p) => p.tempId !== tempId));
      if (e instanceof ContactMaskedError) { setText(body); setMaskedErr("Looks like there's a phone number or email in this message. For your safety, numbers stay hidden until you both tap Share. Remove it to send."); }
      else if (e instanceof BlockedError) { setMaskedErr(e.message); }
      else setPending((c) => [...c, { tempId, body, status: "failed" }]);
    }
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText(""); setMaskedErr("");
    void deliver(body, `tmp-${Date.now()}`);
  }
  async function share() {
    setShareBusy(true);
    try { await requestContactReveal(id); setReveal(await getRevealState(id)); setShareSheet(false); } catch { setError(true); } finally { setShareBusy(false); }
  }

  if (error) return <ErrorBlock onRetry={load} />;
  if (conv === undefined) return <Skeletons n={3} h="h-16" />;
  if (conv === null) return <div className="py-8"><h1 className="font-display text-2xl font-bold">This conversation isn&apos;t available.</h1><div className="mt-4"><Button href="/messages">Back to messages</Button></div></div>;
  const first = conv.other_name.replace(/ \(sample\)$/, "");

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-2xl flex-col">
      <div className="sticky top-14 z-10 flex items-center gap-2 border-b border-line bg-white py-1">
        <Link href="/messages" aria-label="Back to messages" className="grid h-12 w-12 place-items-center"><Icon name="back" size={24} /></Link>
        <div className="flex-1"><p className="font-semibold leading-tight">{conv.other_name}</p><p className="text-xs text-ink-2">{reveal.mine && reveal.theirs ? "Numbers visible" : "Number hidden"}</p></div>
        <div className="relative">
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label="More options" aria-expanded={menu} className="grid h-12 w-12 place-items-center"><Icon name="more" /></button>
          {menu && <div role="menu" className="absolute right-0 top-full z-20 w-44 rounded-md border border-line bg-white py-1 shadow-sheet">
            <button role="menuitem" type="button" className="flex min-h-12 w-full items-center px-4 text-left hover:bg-paper" onClick={() => { setMenu(false); setReport(true); }}>Report</button>
            <button role="menuitem" type="button" className="flex min-h-12 w-full items-center px-4 text-left hover:bg-paper" onClick={() => { setMenu(false); setBlock(true); }}>Block</button>
            <button role="menuitem" type="button" className="flex min-h-12 w-full items-center px-4 text-left hover:bg-paper" onClick={() => { setMenu(false); localStorage.removeItem(tipsKey); setTips(true); }}>Safety tips</button>
          </div>}
        </div>
      </div>
      {offline && <p role="status" className="bg-paper px-4 py-2 text-sm">You&apos;re offline. Messages will send when you&apos;re back.</p>}
      <RevealPanel state={reveal} name={first} onShare={() => setShareSheet(true)} />
      {tips && <SafetyTips onClose={() => { localStorage.setItem(tipsKey, "1"); setTips(false); }} />}
      <ul className="flex-1 space-y-2 px-4 py-4" aria-label="Messages">
        {msgs.length === 0 && pending.length === 0 && <li className="text-center text-ink-2">Say hello to {first}.</li>}
        {msgs.map((m) => <Bubble key={m.id} mine={m.sender_id === userId} text={m.body} time={hm(m.created_at)} status="sent" />)}
        {pending.map((p) => <Bubble key={p.tempId} mine text={p.body} status={p.status} onRetry={() => void deliver(p.body, p.tempId)} />)}
        <div ref={endRef} />
      </ul>
      <form onSubmit={submit} className="sticky bottom-0 border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p role="alert" aria-live="polite" className={maskedErr ? "mb-2 text-sm font-medium text-error" : "sr-only"}>{maskedErr}</p>
        <div className="flex items-end gap-2">
          <label htmlFor="composer" className="sr-only">Message</label>
          <textarea id="composer" value={text} onChange={(e) => { setText(e.target.value); if (maskedErr) setMaskedErr(""); }} rows={1} maxLength={2000} placeholder="Write a message"
            aria-invalid={!!maskedErr} className={`max-h-32 min-h-12 flex-1 resize-none rounded-md border bg-paper px-3 py-3 ${maskedErr ? "border-error underline decoration-error decoration-wavy" : "border-line"}`}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
          <button type="submit" aria-label="Send" disabled={!text.trim()} className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-accent-btn text-white hover:bg-accent-btn-hover disabled:bg-paper disabled:text-ink-2"><Icon name="send" /></button>
        </div>
      </form>
      <Sheet open={shareSheet} title={`Share your number with ${first}?`} onClose={() => setShareSheet(false)}
        footer={<div className="flex flex-col gap-2"><Button loading={shareBusy} onClick={share}>Share my number</Button><Button variant="secondary" onClick={() => setShareSheet(false)}>Not now</Button></div>}>
        <p>They&apos;ll only see it once you&apos;ve both agreed.</p>
      </Sheet>
      <BlockSheet open={block} onClose={() => setBlock(false)} targetId={conv.other_id} name={first} onBlocked={() => router.push("/messages")} />
      <ReportSheet open={report} onClose={() => setReport(false)} type="profile" targetId={conv.other_id} title="Report this person"
        reasons={["Asked for money or token", "Seems to be a broker", "Rude or unsafe behaviour", "Other"]} />
    </div>
  );
}

export function Thread() {
  return <Gate skeleton={<Skeletons n={3} h="h-16" />}>{(me) => <Chat userId={me.user.id} />}</Gate>;
}
