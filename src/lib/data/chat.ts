import { DEMO_PEOPLE } from "@/content/demo-seed";
import { demoGet, demoSet } from "@/lib/demo-store";
import { BlockedError, ContactMaskedError, containsContact } from "@/lib/contact-guard";
import type { Conversation, Message, RevealState } from "@/lib/types";
import { demoBlockedIds } from "./blocks";
import { db, isDemo, newId, requireUser } from "./shared";

export { BlockedError, ContactMaskedError } from "@/lib/contact-guard";

// ---------- demo-mode state (localStorage) ----------
interface DemoConv { id: string; a: string; b: string; listing_id: string | null; created_at: string; other_name: string; replied: boolean }
const SAMPLE_REPLY = "Hi! (This is a sample profile — real people reply here.)";
const REPLY_DELAY_MS = 1200;
const listeners = new Map<string, Set<(m: Message) => void>>();

const demoConvs = () => demoGet<DemoConv[]>("conversations") ?? [];
const demoMsgs = (cid: string) => demoGet<Message[]>(`messages_${cid}`) ?? [];
function demoPush(m: Message) {
  demoSet(`messages_${m.conversation_id}`, [...demoMsgs(m.conversation_id), m]);
  listeners.get(m.conversation_id)?.forEach((cb) => cb(m));
}
/** The sample person replies once, a moment after your first message. Also catches up after a reload. */
function maybeAutoReply(cid: string) {
  const convs = demoConvs();
  const c = convs.find((x) => x.id === cid);
  if (!c || c.replied) return;
  const first = demoMsgs(cid).find((m) => m.sender_id !== c.b);
  if (!first || Date.now() - Date.parse(first.created_at) < REPLY_DELAY_MS) return;
  demoSet("conversations", convs.map((x) => (x.id === cid ? { ...x, replied: true } : x)));
  demoPush({ id: newId("msg"), conversation_id: cid, sender_id: c.b, body: SAMPLE_REPLY, created_at: new Date().toISOString() });
}

// ---------- API ----------
/** Idempotent: returns the existing conversation with that person if there is one. */
export async function startConversation(otherId: string, listingId?: string): Promise<string> {
  const user = await requireUser();
  if (isDemo()) {
    if (demoBlockedIds().includes(otherId)) throw new Error("Unblock this person first");
    const existing = demoConvs().find((c) => c.b === otherId);
    if (existing) return existing.id;
    const person = DEMO_PEOPLE.find((p) => p.id === otherId);
    const c: DemoConv = { id: `demo-c-${otherId}`, a: user.id, b: otherId, listing_id: listingId ?? null,
      created_at: new Date().toISOString(), other_name: person ? `${person.first_name} (sample)` : "Sample person", replied: false };
    demoSet("conversations", [c, ...demoConvs()]);
    return c.id;
  }
  const { data, error } = await db().rpc("start_conversation", { other: otherId, listing: listingId ?? null });
  if (error) throw error;
  return data as string;
}

export async function listConversations(): Promise<Conversation[]> {
  await requireUser();
  if (isDemo()) {
    const blocked = demoBlockedIds();
    return demoConvs().filter((c) => !blocked.includes(c.b)).map((c) => {
      maybeAutoReply(c.id);
      const msgs = demoMsgs(c.id);
      return { id: c.id, a: c.a, b: c.b, listing_id: c.listing_id, created_at: c.created_at,
        other_id: c.b, other_name: c.other_name, last_message: msgs[msgs.length - 1] ?? null };
    });
  }
  const { data, error } = await db().rpc("my_conversations");
  if (error) throw error;
  return ((data ?? []) as { id: string; a: string; b: string; listing_id: string | null; created_at: string; other_id: string; other_first_name: string }[])
    .map(({ other_first_name, ...c }) => ({ ...c, other_name: other_first_name }));
}

export async function listMessages(cid: string): Promise<Message[]> {
  await requireUser();
  if (isDemo()) { maybeAutoReply(cid); return demoMsgs(cid); }
  const { data, error } = await db().from("messages").select("*").eq("conversation_id", cid).order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Message[];
}

/** Throws ContactMaskedError (friendly message) if the text has a phone/email before both people shared contact. */
export async function sendMessage(cid: string, body: string): Promise<Message> {
  const user = await requireUser();
  const text = body.trim();
  if (!text) throw new Error("Write a message first");
  if (text.length > 2000) throw new Error("Messages can be up to 2000 characters");
  if (isDemo()) {
    const rev = await getRevealState(cid);
    if (!(rev.mine && rev.theirs) && containsContact(text)) throw new ContactMaskedError();
    const m: Message = { id: newId("msg"), conversation_id: cid, sender_id: user.id, body: text, created_at: new Date().toISOString() };
    demoPush(m);
    setTimeout(() => maybeAutoReply(cid), REPLY_DELAY_MS + 50);
    return m;
  }
  const { data, error } = await db().from("messages").insert({ conversation_id: cid, sender_id: user.id, body: text }).select().single();
  if (error) {
    if (error.message?.includes("CONTACT_MASKED")) throw new ContactMaskedError();
    if (error.message?.includes("BLOCKED")) throw new BlockedError();
    throw error;
  }
  return data as Message;
}

/** Calls cb for each new message in the conversation. Returns an unsubscribe function. */
export function subscribeMessages(cid: string, cb: (m: Message) => void): () => void {
  if (isDemo()) {
    const set = listeners.get(cid) ?? new Set();
    set.add(cb);
    listeners.set(cid, set);
    return () => { set.delete(cb); };
  }
  const client = db();
  const channel = client.channel(`messages:${cid}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${cid}` },
      (payload) => cb(payload.new as Message))
    .subscribe();
  return () => { void client.removeChannel(channel); };
}

/** "I'm happy to share my contact". Phone numbers unlock only when both people have done this. */
export async function requestContactReveal(cid: string): Promise<void> {
  const user = await requireUser();
  if (isDemo()) {
    const reveals = demoGet<Record<string, { mine: boolean; theirs: boolean }>>("reveals") ?? {};
    // The sample person agrees straight away so the flow can be tried end to end.
    demoSet("reveals", { ...reveals, [cid]: { mine: true, theirs: true } });
    return;
  }
  const { error } = await db().from("contact_reveals").upsert({ conversation_id: cid, user_id: user.id }, { onConflict: "conversation_id,user_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function getRevealState(cid: string): Promise<RevealState> {
  const user = await requireUser();
  if (isDemo()) {
    const r = demoGet<Record<string, { mine: boolean; theirs: boolean }>>("reveals")?.[cid];
    const state: RevealState = { mine: !!r?.mine, theirs: !!r?.theirs };
    if (state.mine && state.theirs) state.phone = "Sample profile: no real phone number";
    return state;
  }
  const { data, error } = await db().from("contact_reveals").select("user_id").eq("conversation_id", cid);
  if (error) throw error;
  const ids = new Set((data ?? []).map((r: { user_id: string }) => r.user_id));
  const mine = ids.has(user.id), theirs = [...ids].some((i) => i !== user.id);
  if (!(mine && theirs)) return { mine, theirs };
  const { data: phone, error: e2 } = await db().rpc("revealed_contact", { conversation_id: cid });
  if (e2) throw e2;
  return { mine, theirs, phone: (phone as string | null) ?? undefined };
}
