"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ErrorBlock, Gate, Skeletons } from "@/components/Gate";
import { Icon } from "@/components/Icon";
import { BlockSheet } from "@/components/BlockSheet";
import { ReportSheet } from "@/components/ReportSheet";
import { HeartButton, ReasonList, SampleTag, ScoreRing, budgetText, occLabel } from "@/components/cards";
import { useShortlist } from "@/components/useShortlist";
import { listMatches, startConversation, type MatchResult } from "@/lib/data";

const GROUPS: { kind: "same" | "close" | "differ"; title: string; intro?: string }[] = [
  { kind: "same", title: "You match on" },
  { kind: "close", title: "Close enough" },
  { kind: "differ", title: "Talk about this first", intro: "Differences aren't dealbreakers. They're good things to talk through." },
];

function Detail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sl = useShortlist();
  const [p, setP] = useState<MatchResult | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [ai, setAi] = useState("");
  const [report, setReport] = useState(false);
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => { setError(false); listMatches().then((all) => setP(all.find((x) => x.id === id) ?? null)).catch(() => setError(true)); };
  useEffect(load, [id]);

  useEffect(() => {
    if (!p) return;
    // Only dimension + same/close/differ is sent: no names, no answers, no profile text.
    fetch("/api/ai/explain-match", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comparisons: p.reasons.map((r) => ({ dimension: r.dimension, kind: r.kind, text: r.text })) }) })
      .then((r) => r.json()).then((d: { explanation?: string; aiUsed?: boolean }) => { if (d.aiUsed && d.explanation) setAi(d.explanation); }).catch(() => {});
  }, [p]);

  if (error) return <ErrorBlock onRetry={load} />;
  if (p === undefined) return <Skeletons n={2} h="h-48" />;
  if (p === null) return <div className="py-8"><h1 className="font-display text-2xl font-bold">This profile isn&apos;t available.</h1><div className="mt-4"><Button href="/people">Back to people</Button></div></div>;
  const saved = sl.has("profile", p.id);
  async function message() { setBusy(true); try { router.push(`/messages/${await startConversation(p!.id)}`); } catch { setError(true); setBusy(false); } }
  return (
    <div className="max-w-2xl">
      <Link href="/people" className="inline-flex min-h-12 items-center gap-1 font-semibold"><Icon name="back" size={20} />All people</Link>
      <div className="mt-2 flex items-center gap-4">
        <ScoreRing score={Math.round(p.score)} size={80} />
        <div>
          <h1 className="font-display text-2xl font-bold">{p.first_name} {p.sample && <span className="align-middle"><SampleTag /></span>}</h1>
          <p className="text-ink-2">{occLabel[p.occupation]}{p.preferred_sectors.length ? ` · ${p.preferred_sectors.join(", ")}` : ""}</p>
          <p className="text-ink-2">{budgetText(p)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-2">Based on {p.compared} of 12 everyday situations.</p>
      {ai && <div className="mt-4 rounded-md bg-paper p-4"><p>{ai}</p><p className="mt-2 text-xs text-ink-2">Summary by NestIt AI</p></div>}
      <div className="mt-6 space-y-6">
        {GROUPS.map((g) => {
          const items = p.reasons.filter((r) => r.kind === g.kind);
          if (!items.length) return null;
          return (
            <section key={g.kind}>
              <h2 className="font-display text-xl font-bold">{g.title}</h2>
              {g.intro && <p className="mb-2 text-sm text-ink-2">{g.intro}</p>}
              <div className="mt-2"><ReasonList items={items} /></div>
            </section>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button size="lg" loading={busy} onClick={message}>Message {p.first_name}</Button>
        <HeartButton on={saved} onToggle={() => sl.toggle("profile", p.id)} label={saved ? "Remove from shortlist" : "Shortlist"} />
        <button type="button" onClick={() => setReport(true)} className="min-h-12 text-sm font-semibold underline underline-offset-4">Report</button>
        <button type="button" onClick={() => setBlock(true)} className="min-h-12 text-sm font-semibold underline underline-offset-4">Block</button>
      </div>
      <BlockSheet open={block} onClose={() => setBlock(false)} targetId={p.id} name={p.first_name} onBlocked={() => router.push("/people")} />
      <ReportSheet open={report} onClose={() => setReport(false)} type="profile" targetId={p.id} title="Report this person"
        reasons={["Fake or misleading profile", "Asked for money", "Rude or unsafe behaviour", "Other"]} />
    </div>
  );
}

export function PersonDetail() {
  return <Gate skeleton={<Skeletons n={2} h="h-48" />}>{(me) => me.hasAnswers ? <Detail /> : (
    <div className="py-8"><p className="text-lg font-semibold">Finish the 12 questions to see matches.</p><div className="mt-4"><Button href="/onboarding?step=3">Finish questions</Button></div></div>)}</Gate>;
}
