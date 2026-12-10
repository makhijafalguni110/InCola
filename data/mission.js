/*
 * NestIt Mission Control — the single source of truth for what the AI agents did and decided.
 * Rules: log only what really happened. Date-only timestamps mean the exact time was not recorded.
 * The Supervisor appends to `events` after every task; sub-agents supply Decision Records.
 * Event types: decision | action | milestone | issue
 */
window.MISSION = {
  project: {
    name: "NestIt",
    tagline: "Right place. Right people.",
    github: "makhijafalguni110",
    updated: "2026-12-10T07:20:25Z",
  },

  phases: [
    { id: "P0", name: "Setup", status: "in_progress",
      goal: "Repos, agent team, rules, kanban board",
      deliverables: [
        { text: "Agent team defined (Supervisor + 5 sub-agents)", done: true },
        { text: "Project rules incl. two-lens decision rule (CLAUDE.md)", done: true },
        { text: "Brand & interaction principles (docs/brand.md)", done: true },
        { text: "Repos pushed to makhijafalguni110", done: false },
        { text: "GitHub Projects kanban board", done: false },
      ] },
    { id: "P1", name: "Mission Control", status: "in_progress",
      goal: "This dashboard: every action and decision, with both lenses",
      deliverables: [
        { text: "Overview, timeline, decisions, agents, code, phases views", done: true },
        { text: "Git history collector (real commit data)", done: true },
        { text: "Hosted on Cloudflare Pages", done: false },
      ] },
    { id: "P2a", name: "Build 1", status: "planned",
      goal: "Landing page, Google sign-in + demo OTP, profile, scenario questionnaire", deliverables: [] },
    { id: "P2b", name: "Build 2", status: "planned",
      goal: "Explainable compatibility score, room listings, search, shortlist", deliverables: [] },
    { id: "P2c", name: "Build 3", status: "planned",
      goal: "Masked in-app chat, AI features, polish, security review", deliverables: [] },
    { id: "P3", name: "Mission Control upgrades", status: "planned",
      goal: "Website usage analytics, test & deploy results — added phase by phase", deliverables: [] },
  ],

  agents: [
    { id: "supervisor", name: "Supervisor", model: "main session", role: "Plans, delegates, reviews, logs. Your single point of contact." },
    { id: "product-strategist", name: "Product strategist", model: "opus", role: "Specs, scope, copy; stress-tests decisions through both lenses." },
    { id: "ux-designer", name: "UX designer", model: "sonnet", role: "Flows, design system, satisfying micro-interactions." },
    { id: "frontend-engineer", name: "Frontend engineer", model: "sonnet", role: "Next.js + Tailwind + Framer Motion UI." },
    { id: "backend-engineer", name: "Backend engineer", model: "sonnet", role: "Supabase schema, security rules, auth, chat, matching, AI." },
    { id: "qa-security", name: "QA & security", model: "sonnet", role: "Tests, privacy (DPDP Act), accessibility, performance." },
    { id: "founder", name: "Founder", model: "human", role: "Final say on every decision." },
  ],

  events: [
    { id: "E001", ts: "2026-12-07", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Launch market: Gurugram, not 'all of India'",
      business: "Matching marketplaces only feel alive with density in one area; being nearby lets the team verify flats in person.",
      psychology: "Newcomers to a city have no local network and fear brokers and scams — the moment they value trust most.",
      alternatives: ["Pan-India launch — too thin to feel alive", "North Campus (students only) — PG-heavy, low ability to pay"],
      decidedBy: "founder + supervisor", confidence: "medium", evidence: "Founder chat" },

    { id: "E002", ts: "2026-12-08", phase: "Pre", agent: "founder", type: "decision",
      title: "Audience: students + young professionals seek; owners and room-fillers supply",
      business: "Two-sided marketplace. People who already rent and have an empty room are the easiest first supply — they lose rent every empty month.",
      psychology: "Owners are often older: their flows need large type, few steps, no jargon.",
      alternatives: ["Professionals only (supervisor's earlier recommendation) — founder widened it"],
      decidedBy: "founder", confidence: "medium",
      note: "Risk: three groups can dilute focus. Watch which group actually signs up first.", evidence: "Founder chat" },

    { id: "E003", ts: "2026-12-07", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Colours: terracotta, cream, charcoal, sage",
      business: "A reserved 'trust' colour (sage) makes 'verified' instantly recognisable; red stays free for error messages.",
      psychology: "Terracotta reads 'warm home'. Pure red reads danger or dating — wrong for a safety-sensitive choice.",
      alternatives: ["Red + sage — red–green is hard for ~1 in 12 men with colour blindness", "Red + beige — forgettable, 'property brochure'"],
      decidedBy: "founder + supervisor", confidence: "medium", evidence: "Founder chat" },

    { id: "E004", ts: "2026-12-08", phase: "Pre", agent: "founder", type: "decision",
      title: "Working name: NestIt",
      business: "Blinkit-style structure (word + 'it'), easy to say and spell. Kept as a working name until checked.",
      psychology: "'Nest it' = settle in; warm and active.",
      alternatives: ["Homie — slang may feel casual / male-coded for women users", "Shiftr — weak on the flatmate side"],
      decidedBy: "founder", confidence: "low", evidence: "Founder chat" },

    { id: "E005", ts: "2026-12-07", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Headline: 'Right place. Right people.'",
      business: "Covers both products equally and stretches to PGs later. Needs a plain subheadline because the brand is unknown.",
      psychology: "Parallel rhythm is easy to remember; 'people' signals compatibility, 'place' signals the flat.",
      alternatives: ["'Right flat. Right flatmates.' — leans literal", "'No more flatmate horror stories' — kept for ads only"],
      decidedBy: "founder + supervisor", confidence: "medium", evidence: "Founder chat" },

    { id: "E006", ts: "2026-12-07", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Money later — but never a cut of the deal",
      business: "Once two people swap numbers, rental deals happen off-platform (leakage). Future revenue: paid unlocks before contact + services after the match (rent agreement, verification, bill split).",
      psychology: "Forcing people to stay causes reactance; protecting them (masked contacts, safety tools) makes them stay by choice.",
      alternatives: ["Commission on closed deals — bypassed easily", "Charge from day one — blocks the cold start"],
      decidedBy: "founder + supervisor", confidence: "medium", evidence: "Founder chat" },

    { id: "E007", ts: "2026-12-07", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Matching: scenario questions and a score that explains itself",
      business: "Hard to copy if done well — the questions are the asset, not the swipe.",
      psychology: "People under-report habits like mess or partying (social-desirability bias). Scenarios ('Friday 11pm…') get truer answers; an explained score is trusted more than a bare %.",
      alternatives: ["Direct yes/no habit questions — answers skew", "Unexplained % score — feels fake"],
      decidedBy: "supervisor", confidence: "high", evidence: "Founder chat" },

    { id: "E008", ts: "2026-12-08", phase: "Pre", agent: "supervisor", type: "decision",
      title: "Satisfying UI — but deliberate cards, not swipe-to-connect",
      business: "Smooth, low-friction browsing keeps people on the site; speed must still win.",
      psychology: "Predictable completion (filling rings, settling cards) feels satisfying. Tinder-style swiping feels like dating, which lowers perceived safety.",
      alternatives: ["Tinder-style swipe — dating feel", "Heavy animation — slow on mid-range Android", "Haptics — don't work in iPhone Safari"],
      decidedBy: "supervisor", confidence: "medium", evidence: "Founder's research on satisfying videos; docs/brand.md" },

    { id: "E009", ts: "2026-12-08", phase: "P0", agent: "supervisor", type: "decision",
      title: "Stack: Next.js + Supabase + Cloudflare (all free, commercial use allowed)",
      business: "Zero cost until there are users; Supabase gives login, database, realtime chat and storage in one place.",
      psychology: "A fast site feels trustworthy; slow pages feel like scams.",
      alternatives: ["Vercel Hobby — its free plan forbids commercial use", "Custom backend server — slower to build, costs to host"],
      decidedBy: "founder approved", confidence: "high", evidence: "Founder chat" },

    { id: "E010", ts: "2026-12-08", phase: "P0", agent: "supervisor", type: "decision",
      title: "AI features with Gemini free tier — no personal data ever sent",
      business: "'AI-powered' must be literally true. Real features: match explanations, listing-description helper, suspicious-listing flags.",
      psychology: "For safety choices people trust verified humans more than algorithms — so AI is marketed as convenience, not as the judge.",
      alternatives: ["Paid AI API — breaks 'free'", "No AI — founder wants it", "Send profiles to AI — free tiers may use data; DPDP Act risk"],
      decidedBy: "founder approved", confidence: "medium", evidence: "Founder chat" },

    { id: "E011", ts: "2026-12-08", phase: "P0", agent: "founder", type: "decision",
      title: "Sign-in: full Google sign-in; phone OTP faked for now",
      business: "Real SMS in India costs money and needs DLT registration. Demo OTP keeps the flow testable; swap in real SMS before launch.",
      psychology: "Phone verification still appears in the flow, so the trust signal is designed in from day one.",
      alternatives: ["Real SMS now — cost + paperwork before any users"],
      decidedBy: "founder", confidence: "high", evidence: "Founder chat" },

    { id: "E012", ts: "2026-12-08T14:05:00Z", phase: "P0", agent: "supervisor", type: "decision",
      title: "Agent team: Supervisor + 5 specialists",
      business: "Clear roles stop agents redoing each other's work. Strategist on the strongest model; others on a cheaper one to save usage.",
      psychology: "One point of contact keeps the founder's mental load low.",
      alternatives: ["One agent does everything — no review step", "Many tiny agents — each re-reads context, burns tokens"],
      decidedBy: "supervisor", confidence: "medium", evidence: "NestIt/.claude/agents/" },

    { id: "E013", ts: "2026-12-08T14:08:00Z", phase: "P1", agent: "supervisor", type: "decision",
      title: "Mission Control: a static dashboard fed by a log in the repo + real git history",
      business: "Free, no server, versioned with the work. Git history is an independent check on what the log claims.",
      psychology: "The founder sees decisions and reasons, not raw machine traces.",
      alternatives: ["Hosted AI-tracing tools — extra setup, show low-level traces rather than decisions"],
      decidedBy: "supervisor", confidence: "medium", evidence: "This repo" },

    { id: "E014", ts: "2026-12-08", phase: "P0", agent: "supervisor", type: "decision",
      title: "Kanban: GitHub Projects",
      business: "Free and next to the code, so tasks can link to commits.",
      psychology: "One place to look.",
      alternatives: ["Trello / Notion — another tool to keep in sync"],
      decidedBy: "supervisor", confidence: "high", evidence: "Founder chat" },

    { id: "E015", ts: "2026-12-08T14:10:00Z", phase: "P0", agent: "supervisor", type: "action",
      title: "Created NestIt repo locally: rules, agent team, brand doc",
      files: ["CLAUDE.md", ".claude/agents/*.md (5)", "docs/brand.md", "README.md"] },

    { id: "E016", ts: "2026-12-08T14:14:00Z", phase: "P1", agent: "supervisor", type: "action",
      title: "Built Mission Control v1",
      files: ["index.html", "styles.css", "app.js", "data/mission.js", "scripts/collect-git.mjs"] },

    { id: "E019", ts: "2026-12-10T07:20:25Z", phase: "P1", agent: "supervisor", type: "decision",
      title: "Mission Control redesigned as a plain, dense internal tool",
      business: "An internal dashboard should be fast to scan: tables, a sidebar and a log, not decorative cards.",
      psychology: "Founder said v1 'looked AI-made'. The cream + terracotta card style is a recognisable AI-tool look, so it was replaced with a neutral, conventional layout.",
      alternatives: ["Keep v1 card design — founder rejected it"],
      decidedBy: "founder + supervisor", confidence: "high", evidence: "Founder feedback" },

    { id: "E017", ts: "2026-12-08T14:00:00Z", phase: "P0", agent: "supervisor", type: "issue", status: "open", owner: "founder",
      title: "No access to github.com/makhijafalguni110 from this session",
      detail: "Install the Claude GitHub App on makhijafalguni110, create empty repos 'NestIt' and 'NestIt-mission-control', then tell the Supervisor. Nothing was pushed to any other account." },

    { id: "E018", ts: "2026-12-08", phase: "Pre", agent: "supervisor", type: "issue", status: "open", owner: "founder",
      title: "Name 'NestIt' not checked yet",
      detail: "Check .com/.in domain, Indian trademark search, both app stores and the Instagram handle before investing in the brand." },
  ],
};
