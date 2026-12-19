# Incola

**Right place. Right people.** Verified flats and compatible flatmates in Gurugram. No brokers.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000 — works in demo mode without any keys
```
Real sign-in and database: `docs/setup/supabase-google.md`. Go live: `docs/setup/deploy-cloudflare.md`.

## Talk to the AI team
Open this folder in Claude Code (`claude` in a terminal here, or pick this repo in Claude Code on web/desktop).
It reads `CLAUDE.md` and acts as the **Supervisor**; it delegates to the agents in `.claude/agents/`:
product-strategist · ux-designer · frontend-engineer · backend-engineer · qa-security.

## What's where
| Path | What |
|---|---|
| `src/` | Website (Next.js) |
| `supabase/migrations/` | Database + security rules |
| `docs/product/`, `docs/design/`, `docs/qa/` | Strategy, designs, QA reports |
| `mission-control/` | Telemetry dashboard: every agent action and decision |
