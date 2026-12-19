# NestIt · Mission Control

The observability dashboard for NestIt. It shows every action and decision the AI agents
made (with the business and psychology reasoning behind each one), real git history, and phase progress.

- **Data:** `data/mission.js` (the log, written by the Supervisor) and `data/git.js` (generated from real git history).
- **Refresh git data:** `node scripts/collect-git.mjs ../NestIt .`
- **Run locally:** open `index.html` in a browser. No build step and no server needed.
- **Host for free:** Cloudflare Pages → connect this repo → framework "None", build command empty, output directory `/`.

Rule: only real events are logged. A date with no time means the exact time was not recorded.
