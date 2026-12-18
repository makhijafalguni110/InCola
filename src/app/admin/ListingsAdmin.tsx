"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorBlock, Skeletons } from "@/components/Gate";
import { FlagList } from "@/components/FlagList";
import { Icon } from "@/components/Icon";
import { ProgressRing } from "@/components/ProgressRing";
import { Sheet } from "@/components/Sheet";
import { SampleTag } from "@/components/cards";
import { expiryInfo, fmtDate } from "@/components/listing-utils";
import { CHECK_GROUPS, CHECK_TOTAL } from "@/content/checklist";
import { SECTORS } from "../onboarding/helpers";
import { getCurrentUser } from "@/lib/auth";
import { adminListListings, adminUpsertListing, adminVerifyListing, assertCompleteCostCard } from "@/lib/data";
import type { Flag } from "@/lib/ai/listing-rules";
import type { Listing, ListingInput } from "@/lib/types";

const field = "min-h-12 w-full rounded-md border border-line bg-paper px-3";
type Form = Record<string, string> & { sample: string };
const REQUIRED_COST = ["rent", "deposit_months", "maintenance", "electricity_estimate", "water", "internet", "cook_maid", "lock_in_months", "notice_days", "room_size_sqft"];

const blank = (): Form => ({ title: "", kind: "room_in_flat", sector: "", locality: "", available_from: "", sample: "", host_profile_id: "", description: "", rent: "", deposit_months: "", maintenance: "",
  maintenance_payer: "tenant", electricity_rule: "meter", electricity_rate: "", electricity_estimate: "", water: "", internet: "", cook_maid: "", lock_in_months: "", notice_days: "", length: "", width: "",
  room_size_sqft: "", furnishing: "semi", gender_pref: "any" });
const fromListing = (l: Listing): Form => ({ ...blank(), title: l.title, kind: l.kind, sector: l.sector, locality: l.locality, available_from: l.available_from?.slice(0, 10) ?? "", sample: l.sample ? "1" : "",
  host_profile_id: l.host_profile_id ?? "", description: l.description, rent: String(l.rent), deposit_months: String(l.deposit_months), maintenance: String(l.maintenance), maintenance_payer: l.maintenance_payer,
  electricity_rule: l.electricity_rule, electricity_rate: l.electricity_rate === null ? "" : String(l.electricity_rate), electricity_estimate: String(l.electricity_estimate), water: l.water, internet: l.internet,
  cook_maid: l.cook_maid, lock_in_months: String(l.lock_in_months), notice_days: String(l.notice_days), room_size_sqft: String(l.room_size_sqft), furnishing: l.furnishing, gender_pref: l.gender_pref });
const n = (s: string) => (s.trim() === "" ? NaN : Number(s));

function toInput(f: Form, base?: Listing): ListingInput {
  return {
    id: base?.id, host_profile_id: f.host_profile_id.trim() || null, kind: f.kind as Listing["kind"], sector: f.sector, locality: f.locality, title: f.title, description: f.description,
    rent: n(f.rent), deposit_months: n(f.deposit_months), maintenance: n(f.maintenance), maintenance_payer: f.maintenance_payer as Listing["maintenance_payer"],
    electricity_rule: f.electricity_rule as Listing["electricity_rule"], electricity_rate: f.electricity_rule === "per_unit" ? n(f.electricity_rate) : null, electricity_estimate: n(f.electricity_estimate),
    water: f.water, internet: f.internet, cook_maid: f.cook_maid, lock_in_months: n(f.lock_in_months), notice_days: n(f.notice_days), room_size_sqft: n(f.room_size_sqft),
    furnishing: f.furnishing as Listing["furnishing"], gender_pref: f.gender_pref as Listing["gender_pref"], available_from: f.available_from || new Date().toISOString().slice(0, 10), photos: base?.photos ?? [],
    verified_at: base?.verified_at ?? null, verified_by: base?.verified_by ?? null, verification_expires_at: base?.verification_expires_at ?? null, checklist: base?.checklist ?? null,
    status: base?.status ?? "draft", confirmed_available_at: base?.confirmed_available_at ?? null, sample: f.sample ? true : undefined,
  };
}

function Field({ label, id, form, set, req, hint, type = "text", options, textarea }: { label: string; id: string; form: Form; set: (k: string, v: string) => void; req?: boolean; hint?: string; type?: string; options?: [string, string][]; textarea?: boolean }) {
  const missing = req && form[id].trim() === "";
  return (
    <div>
      <label htmlFor={`f-${id}`} className="font-semibold">{label}</label>
      {options ? (
        <select id={`f-${id}`} value={form[id]} onChange={(e) => set(id, e.target.value)} className={`${field} mt-1`}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      ) : textarea ? (
        <textarea id={`f-${id}`} value={form[id]} onChange={(e) => set(id, e.target.value)} rows={5} className="mt-1 w-full rounded-md border border-line bg-paper p-3" />
      ) : (
        <input id={`f-${id}`} type={type} inputMode={type === "number" ? "decimal" : undefined} value={form[id]} onChange={(e) => set(id, e.target.value)} aria-invalid={missing} aria-describedby={missing ? `e-${id}` : undefined} className={`${field} mt-1 ${missing ? "border-error" : ""}`} />
      )}
      {hint && <p className="text-xs text-ink-2">{hint}</p>}
      {missing && <p id={`e-${id}`} className="text-sm font-medium text-error">Required</p>}
    </div>
  );
}

function Accordion({ title, done, total, children, open: o = false }: { title: string; done?: number; total?: number; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(o);
  return (
    <section className="rounded-md border border-line">
      <button type="button" aria-expanded={open} onClick={() => setOpen((x) => !x)} className="flex min-h-14 w-full items-center justify-between px-4 text-left">
        <span className="text-lg font-semibold">{title}{total !== undefined && <span className="ml-2 text-sm font-normal text-ink-2">{done} of {total} done</span>}</span>
        <Icon name="chevron" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="space-y-4 border-t border-line p-4">{children}</div>}
    </section>
  );
}

function Editor({ base, all, onClose }: { base?: Listing; all: Listing[]; onClose: (saved?: boolean) => void }) {
  const draftKey = `nestit_admin_draft_${base?.id ?? "new"}`;
  const [form, setForm] = useState<Form>(() => {
    if (typeof window !== "undefined") { try { const d = localStorage.getItem(draftKey); if (d) return { ...blank(), ...JSON.parse(d) } as Form; } catch { /* ignore */ } }
    return base ? fromListing(base) : blank();
  });
  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try { const d = localStorage.getItem(`${draftKey}_checks`); if (d) return JSON.parse(d) as Record<string, boolean>; } catch { /* ignore */ }
    return base?.checklist ?? {};
  });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [flags, setFlags] = useState<{ flags: Flag[]; aiUsed: boolean } | null>(null);
  const [aiDraft, setAiDraft] = useState<{ used: boolean } | null>(null);
  const [verify, setVerify] = useState(false);
  const [verifier, setVerifier] = useState("");
  const [id, setId] = useState(base?.id);
  const [current, setCurrent] = useState(base);

  const set = useCallback((k: string, v: string) => setForm((c) => ({ ...c, [k]: v })), []);
  useEffect(() => { try { localStorage.setItem(draftKey, JSON.stringify(form)); localStorage.setItem(`${draftKey}_checks`, JSON.stringify(checks)); setSaved(true); } catch { setSaved(false); } }, [form, checks, draftKey]);
  useEffect(() => { getCurrentUser().then((u) => setVerifier(u?.name ?? "")); }, []);
  // L x W (ft) fills the size field live.
  useEffect(() => { const L = n(form.length), W = n(form.width); if (L > 0 && W > 0) setForm((c) => ({ ...c, room_size_sqft: String(Math.round(L * W)) })); }, [form.length, form.width]);

  const missing = REQUIRED_COST.filter((k) => form[k].trim() === "").concat(form.electricity_rule === "per_unit" && form.electricity_rate.trim() === "" ? ["electricity_rate"] : []);
  const costDone = REQUIRED_COST.length + 1 - missing.filter((k) => k !== "electricity_rate").length;
  const basicsMissing = ["title", "sector"].filter((k) => !form[k].trim());
  let costOk = false;
  try { assertCompleteCostCard(toInput(form, current)); costOk = !basicsMissing.length; } catch { costOk = false; }
  const doneCount = CHECK_GROUPS.flatMap((g) => g.items).filter((i) => checks[i.key]).length;
  const size = n(form.room_size_sqft), rent = n(form.rent);
  const perSq = size > 0 && rent > 0 ? Math.round(rent / size) : null;
  const expiryDate = useMemo(() => { const d = new Date(); d.setMonth(d.getMonth() + 6); return fmtDate(d.toISOString()); }, []);

  async function save(): Promise<Listing | null> {
    setBusy("save"); setMsg("");
    try {
      const out = await adminUpsertListing(toInput(form, current));
      setId(out.id); setCurrent(out); setMsg("Saved."); return out;
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't save."); return null; } finally { setBusy(""); }
  }
  async function aiDescribe() {
    setBusy("ai"); setMsg("");
    try {
      const r = await fetch("/api/ai/listing-description", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: form.kind, sector: form.sector, room_size_sqft: size || null, furnishing: form.furnishing, rent: rent || null, deposit_months: n(form.deposit_months) || null,
          maintenance_payer: form.maintenance_payer, electricity_rule: form.electricity_rule, water: form.water, internet: form.internet, cook_maid: form.cook_maid, gender_pref: form.gender_pref,
          lock_in_months: n(form.lock_in_months) || null, notice_days: n(form.notice_days) || null }) });
      if (!r.ok) throw new Error();
      const d = (await r.json()) as { description: string; aiUsed: boolean };
      set("description", d.description); setAiDraft({ used: d.aiUsed });
    } catch { setMsg("AI is unavailable. Write it yourself."); } finally { setBusy(""); }
  }
  async function check() {
    setBusy("check"); setMsg("");
    try {
      const input = toInput(form, current);
      const r = await fetch("/api/ai/listing-check", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listing: input, knownListings: all.filter((x) => x.id !== id).map((x) => ({ sector: x.sector, kind: x.kind, rent: x.rent, room_size_sqft: x.room_size_sqft })) }) });
      if (!r.ok) throw new Error();
      setFlags((await r.json()) as { flags: Flag[]; aiUsed: boolean });
    } catch { setMsg("Couldn't run the check. Try again."); } finally { setBusy(""); }
  }
  async function markVerified() {
    setBusy("verify"); setMsg("");
    try {
      const out = await save();
      if (!out) return;
      const v = await adminVerifyListing(out.id, checks, verifier);
      setCurrent(v); setVerify(false); setMsg("Verified. The badge is live."); localStorage.removeItem(draftKey); localStorage.removeItem(`${draftKey}_checks`);
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't verify."); setVerify(false); } finally { setBusy(""); }
  }

  const g = (k: string) => ({ id: k, form, set });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onClose()} className="inline-flex min-h-12 items-center gap-1 font-semibold"><Icon name="back" size={20} />All listings</button>
        <span className="text-sm text-ink-2" aria-live="polite">{saved ? "Saved on this device" : ""}</span>
      </div>
      <h2 className="font-display text-xl font-bold">{current ? "Edit listing" : "New listing"}</h2>

      <Accordion title="Basics" done={4 - basicsMissing.length - (form.locality.trim() ? 0 : 1) } total={4} open>
        <Field label="Title" {...g("title")} req />
        <Field label="Type" {...g("kind")} options={[["room_in_flat", "Room in a flat"], ["whole_flat", "Whole flat"]]} />
        <Field label="Sector" {...g("sector")} req options={[["", "Choose a sector"], ...SECTORS.map((s): [string, string] => [s, s])]} />
        <Field label="Locality" {...g("locality")} req />
        <Field label="Available from" {...g("available_from")} type="date" />
        <Field label="Host account id (optional)" {...g("host_profile_id")} hint="Only if the host has a NestIt account." />
        <label className="flex min-h-12 items-center gap-3"><input type="checkbox" checked={!!form.sample} onChange={(e) => set("sample", e.target.checked ? "1" : "")} className="h-5 w-5 accent-[var(--c-ink)]" />Sample listing (shows a Sample tag)</label>
      </Accordion>

      <Accordion title="Full cost" done={costDone} total={REQUIRED_COST.length + 1} open>
        <p className="text-sm text-ink-2">Every field is required. &quot;Included in rent&quot; and &quot;Not applicable&quot; are valid answers.</p>
        <Field label="Rent per month (₹)" {...g("rent")} req type="number" />
        <Field label="Security deposit (months of rent)" {...g("deposit_months")} req type="number" hint={n(form.deposit_months) > 2 ? "More than 2 months: shown neutrally to seekers." : undefined} />
        <Field label="Maintenance (₹ per month, 0 if none)" {...g("maintenance")} req type="number" />
        <Field label="Who pays maintenance" {...g("maintenance_payer")} options={[["tenant", "Tenant"], ["owner", "Owner"], ["included", "Included in rent"]]} />
        <Field label="Electricity" {...g("electricity_rule")} options={[["meter", "Separate meter"], ["per_unit", "Prepaid, ₹ per unit"], ["included", "Included"]]} />
        {form.electricity_rule === "per_unit" && <Field label="Rate (₹ per unit)" {...g("electricity_rate")} req type="number" />}
        <Field label="Estimated electricity per month (₹)" {...g("electricity_estimate")} req type="number" />
        <Field label="Water" {...g("water")} req hint="e.g. Included in rent" />
        <Field label="Internet" {...g("internet")} req hint="e.g. Included in rent, or Not applicable" />
        <Field label="Cook / maid" {...g("cook_maid")} req hint="e.g. Not applicable" />
        <Field label="Lock-in (months)" {...g("lock_in_months")} req type="number" />
        <Field label="Notice period (days)" {...g("notice_days")} req type="number" />
        <p className="text-sm font-medium">Brokerage: ₹0 (always)</p>
      </Accordion>

      <Accordion title="Room" done={[form.room_size_sqft].filter((v) => v.trim()).length + 2} total={3}>
        <div className="grid grid-cols-2 gap-3"><Field label="Length (ft)" {...g("length")} type="number" /><Field label="Width (ft)" {...g("width")} type="number" /></div>
        <Field label="Size (sq ft)" {...g("room_size_sqft")} req type="number" hint={perSq ? `₹${perSq} per sq ft` : "Fills from length × width, or type it for a whole flat."} />
        <Field label="Furnishing" {...g("furnishing")} options={[["unfurnished", "Unfurnished"], ["semi", "Semi-furnished"], ["full", "Fully furnished"]]} />
        <Field label="Gender preference" {...g("gender_pref")} options={[["any", "Anyone"], ["women", "Women only"], ["men", "Men only"]]} />
      </Accordion>

      <Accordion title="Description" open>
        <Field label="Description" {...g("description")} textarea />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" loading={busy === "ai"} disabled={!form.sector || !form.rent} onClick={aiDescribe}>{busy === "ai" ? "Drafting…" : "Write description with AI"}</Button>
          {aiDraft && <span className="text-sm text-ink-2">{aiDraft.used ? "AI draft by NestIt AI. " : "Template draft. "}Edit before saving.</span>}
        </div>
        <p className="text-xs text-ink-2">Only flat facts are sent. Never the owner&apos;s name or phone.</p>
        <Button variant="secondary" loading={busy === "check"} onClick={check}>Check listing</Button>
        {flags && <FlagList flags={flags.flags} aiUsed={flags.aiUsed} />}
      </Accordion>

      <Accordion title="Photos" done={0} total={1}>
        <p className="text-sm text-ink-2">Photo upload (camera only, caption required, geo-stamped) needs file storage that isn&apos;t connected yet. Listings show captioned placeholders until then.</p>
      </Accordion>

      {current && (
        <Accordion title="Verification checklist" done={doneCount} total={CHECK_TOTAL} open>
          <div className="flex items-center gap-3"><ProgressRing value={doneCount} max={CHECK_TOTAL} label={`${doneCount} / ${CHECK_TOTAL}`} size={64} /><p className="text-sm text-ink-2">Tick each item you have seen yourself.</p></div>
          {CHECK_GROUPS.map((grp) => {
            const d = grp.items.filter((i) => checks[i.key]).length;
            return (
              <fieldset key={grp.id}>
                <legend className="font-semibold">{grp.title} <span className="font-normal text-ink-2">{d} of {grp.items.length}{d === grp.items.length ? " ✓" : ""}</span></legend>
                {grp.items.map((i) => (
                  <label key={i.key} className="flex min-h-12 items-center gap-3"><input type="checkbox" checked={!!checks[i.key]} onChange={(e) => setChecks((c) => ({ ...c, [i.key]: e.target.checked }))} className="h-5 w-5 shrink-0 accent-[var(--c-ink)]" />{i.label}</label>))}
              </fieldset>);
          })}
          <Button disabled={doneCount < CHECK_TOTAL || !costOk} onClick={() => setVerify(true)}>Mark verified</Button>
          {(doneCount < CHECK_TOTAL || !costOk) && <p className="text-sm text-ink-2">Needs all {CHECK_TOTAL} checks and a complete cost card.</p>}
        </Accordion>
      )}

      {msg && <p role="status" className="font-medium">{msg}</p>}
      <div className="flex flex-wrap gap-3">
        <Button size="lg" loading={busy === "save"} disabled={!costOk} onClick={async () => { const out = await save(); if (out && !current) { /* stay: checklist now available */ } }}>Save listing</Button>
        {!costOk && <p className="self-center text-sm text-ink-2">Complete the title, sector and every cost field to save.</p>}
      </div>

      <Sheet open={verify} title="Mark verified" onClose={() => setVerify(false)}
        footer={<Button fullWidth loading={busy === "verify"} disabled={!verifier.trim()} onClick={markVerified}>Mark verified</Button>}>
        <label htmlFor="verifier" className="font-semibold">Verified by</label>
        <input id="verifier" value={verifier} onChange={(e) => setVerifier(e.target.value)} className={`${field} mt-1`} />
        <p className="mt-3">Mark verified by {verifier || "…"} today? Valid for 6 months (until {expiryDate}).</p>
      </Sheet>
    </div>
  );
}

function statusOf(l: Listing): { label: string; icon?: boolean } {
  const { expired } = expiryInfo(l);
  if (l.status === "hidden") return { label: "Hidden" };
  if (l.status === "live" && expired) return { label: "Expired" };
  return { label: l.status === "live" ? "Live" : "Draft" };
}

export function ListingsAdmin() {
  const [rows, setRows] = useState<Listing[] | null>(null);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState<Listing | "new" | null>(null);
  const load = useCallback(() => { setError(false); adminListListings().then(setRows).catch(() => setError(true)); }, []);
  useEffect(load, [load]);
  if (error) return <ErrorBlock onRetry={load} />;
  if (!rows) return <Skeletons h="h-24" />;
  if (editing) return <Editor base={editing === "new" ? undefined : editing} all={rows} onClose={() => { setEditing(null); load(); }} />;
  return (
    <div>
      <Button onClick={() => setEditing("new")} icon="plus">New listing</Button>
      {rows.length === 0 ? <p className="mt-4 text-ink-2">No listings yet.</p> : (
        <ul className="mt-4 space-y-3">
          {rows.map((l) => { const st = statusOf(l), ex = expiryInfo(l); return (
            <li key={l.id}>
              <button type="button" onClick={() => setEditing(l)} className="grid w-full gap-1 rounded-md border border-line p-4 text-left hover:border-ink lg:grid-cols-[2fr_1fr_1fr_1.4fr] lg:items-center">
                <span className="font-semibold">{l.title.replace(/^Sample — /, "")} {l.sample && <SampleTag />}</span>
                <span><span className="rounded-full border border-ink px-2.5 py-0.5 text-sm font-medium">{st.label}</span></span>
                <span className="text-sm text-ink-2">Verified {fmtDate(l.verified_at)}</span>
                <span className="text-sm">{ex.days === null ? <span className="text-ink-2">Not verified</span> : ex.expired ? <span className="font-semibold text-error">Expired</span>
                  : ex.days < 30 ? <span className="inline-flex items-center gap-1 font-semibold text-error"><Icon name="triangle" size={16} />Expires in {ex.days} days</span> : <span className="text-ink-2">Expires {fmtDate(l.verification_expires_at)}</span>}</span>
              </button>
            </li>); })}
        </ul>
      )}
    </div>
  );
}
