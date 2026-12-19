# Incola — rules for every AI agent working in this repo

Incola is a flat + flatmate finding website for **Gurugram**, built by a
founder plus AI agents. Website first; mobile apps later.

## 1. The decision rule (non-negotiable)

Every decision — product, design, copy, tech, data, marketing — is made through **two lenses**
and recorded with both:

1. **Business lens** — what established business and startup practice says: customer
   segment and job-to-be-done, two-sided marketplace dynamics (cold start, liquidity,
   leakage/disintermediation), unit economics, competitive positioning, trust as a moat,
   build-measure-learn, focus over breadth, legal/regulatory risk (India's DPDP Act 2023,
   TRAI SMS rules, consumer protection).
2. **Psychology lens** — how real people perceive and behave: trust and perceived safety
   (especially for women), loss aversion, social-desirability bias in self-reporting,
   cognitive load and choice overload, reactance against being forced, the
   "satisfying" effect of predictable completion, social proof, defaults.

If the two lenses disagree, say so and choose explicitly. Never decide on taste alone.
Cite a real source when you claim a fact; never invent numbers, studies or quotes.

## 2. Who we serve

- **Seekers:** college students and young working professionals (≈18–30) moving to or
  within Gurugram, looking for a flat, a flatmate, or both.
- **Supply:** (a) people who already rent a flat and have a room to fill — our first and
  easiest supply; (b) owners, often older, renting out a flat. Owner flows must be simple,
  readable and low-tech (large type, few steps, no jargon).

## 3. Product principles

- Trust > features: verified profiles, no brokers, contact details masked until both agree.
- Matching uses **scenario-based questions** (not "do you drink?") and every score
  **explains itself** ("you both sleep before midnight; you differ on guests").
- Deliberate, not dating-like: cards with Shortlist / Pass buttons, no "swipe right".
- "Satisfying" UI (see docs/brand.md): predictable, smooth micro-interactions that give a
  feeling of completion — but speed and clarity always win. Motion 150–300 ms, respect
  `prefers-reduced-motion`, works on mid-range Android phones.
- "AI-powered" must always be literally true — only claim AI for features that use AI.

## 4. Stack (all free tiers, commercial use allowed)

- Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion
- Supabase (Postgres + Row Level Security, Auth with Google sign-in, Realtime chat, Storage)
- Hosting: Cloudflare (Vercel Hobby is excluded — it forbids commercial use)
- AI: Google Gemini API free tier — **never send personal data** (names, phone, habits
  linked to a person) to it; only anonymised or non-personal text.
- Phone OTP: **fake/demo OTP for now** (clearly labelled in code); real SMS later (needs
  DLT registration in India).

## 5. Roles

- **Supervisor** = the main Claude Code session. Plans, delegates to sub-agents in
  `.claude/agents/`, reviews their output, records every decision and action in
  Mission Control, and is the founder's single point of contact.
- Sub-agents: `product-strategist`, `ux-designer`, `frontend-engineer`,
  `backend-engineer`, `qa-security`. Each ends its report with a **Decision Record**
  (format below) for every non-trivial choice it made.

## 6. Decision Record format (sub-agents return this; Supervisor logs it)

```
DECISION: <one line>
AGENT: <name>
BUSINESS LENS: <why, 1–3 lines>
PSYCHOLOGY LENS: <why, 1–3 lines>
ALTERNATIVES REJECTED: <option — reason; …>
EVIDENCE: <links / files / measurements, or "judgement">
CONFIDENCE: high | medium | low
```

## 7. Working rules

- GitHub: **only** `makhijafalguni110/Incola`. Never use any other account.
- Commits and PRs: no AI attribution — no "Co-Authored-By: Claude", no session links, no "Generated with Claude Code".
- Save tokens: small targeted edits, no rewriting whole files, no repeated screenshots,
  sub-agents only for independent parallel work.
- Log only what really happened. Unknown = "not measured yet", never an estimate dressed
  as a fact.

## 8. Mission Control (log every task)

Dashboard: `mission-control/` (open `mission-control/index.html`, no build needed).
After every task the Supervisor appends events to `mission-control/data/mission.js`
(decision / action / issue / review, with both lenses for decisions), updates `phases` and
`checks` with real results, then runs `node mission-control/scripts/collect-git.mjs .`
Only log what really happened; token counts only if measured.

## 9. Useful commands

`npm run dev` · `npm run build` · `npm run lint` · `npx tsc --noEmit` · `npm run test:matching`
· `npm run preview` / `npm run deploy` (Cloudflare). Setup guides: `docs/setup/`.
