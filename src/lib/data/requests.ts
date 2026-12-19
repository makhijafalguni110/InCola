import { demoGet, demoSet } from "@/lib/demo-store";
import type { Report, ShortlistType, VisitRequest } from "@/lib/types";
import { db, isDemo, newId, requireUser } from "./shared";

/** Visits are arranged by the Incola team (we call you); no contact details are shared here. */
export async function createVisitRequest(listingId: string, preferredTime: string, note = ""): Promise<VisitRequest> {
  const user = await requireUser();
  const row = { user_id: user.id, listing_id: listingId, preferred_time: preferredTime.trim().slice(0, 200), note: note.trim().slice(0, 1000) || null };
  if (!row.preferred_time) throw new Error("Tell us a preferred time");
  if (isDemo()) {
    const v: VisitRequest = { ...row, id: newId("visit"), status: "new", created_at: new Date().toISOString() };
    demoSet("visit_requests", [v, ...(demoGet<VisitRequest[]>("visit_requests") ?? [])]);
    return v;
  }
  const { data, error } = await db().from("visit_requests").insert(row).select().single();
  if (error) throw error;
  return data as VisitRequest;
}

/** "Not as shown", "asked for token", "is a broker", etc. Goes to the founders only. */
export async function reportTarget(type: ShortlistType, id: string, reason: string): Promise<void> {
  const user = await requireUser();
  const text = reason.trim().slice(0, 1000);
  if (!text) throw new Error("Please say what is wrong");
  if (isDemo()) {
    const r: Report = { id: newId("report"), reporter_id: user.id, target_type: type, target_id: id, reason: text, created_at: new Date().toISOString() };
    demoSet("reports", [r, ...(demoGet<Report[]>("reports") ?? [])]);
    return;
  }
  const { error } = await db().from("reports").insert({ reporter_id: user.id, target_type: type, target_id: id, reason: text });
  if (error) throw error;
}
