# QA and security report: Builds 1-3 (+ Block feature)

Method: SQL migrations 0001-0003 applied to a local Postgres 16 with a stubbed Supabase `auth` schema, RLS exercised as `authenticated` with three users. App tested in demo mode with Playwright (360px and 1280px, plus 360px with reduced motion). The Supabase-mode UI and real Realtime were NOT tested (no Supabase project available).

## Findings

| # | Severity | Finding | Where | Status |
|---|----------|---------|-------|--------|
| 1 | IMPORTANT | Contact masking bypass. These slipped through the message trigger: `98765.43210`, `98765_43210`, `98765/43210`, `(98765) 43210`, `+91(98765)43210`, `098765-43210`, `9.8.7.6.5.4.3.2.1.0`, `98765four3210`, spelled-out digits, Devanagari and full-width digits, `name at gmail dot com`, `name(at)gmail.com`. Reproduced in SQL. Already blocked: `9 8 7 6 5 4 3 2 1 0`, `+91-98765 43210`, `name@gmail.com`. | 0002_listings_matching_chat.sql `guard_message_contacts` (regex) | FIXED: `contact_in_text()` in 0003 (normalises, then matches); mirrored in `src/lib/contact-guard.ts`; 2 new tests |
| 2 | IMPORTANT | `start_conversation` let any signed-in user open a chat with any profile UUID, including people who set `discoverable = false`, and attach any listing id. | 0002 `start_conversation` | FIXED in 0003 (partner must be discoverable, a live listing's host, or an existing chat; blocked pairs refused; unrelated listing id dropped) |
| 3 | IMPORTANT | Missing safety feature: Block. | - | FIXED: `blocks` table (own-only RLS), `is_blocked_between`, message trigger, `match_candidates` and `my_conversations` filter, demo-mode equivalent, `BlockSheet` in chat menu and person page |
| 4 | IMPORTANT | "Verified" not enforced in the database: an admin update could set `verified_at` without the 25 checklist ticks. In Supabase mode `adminVerifyListing` did not check the ticks either (only the UI button did). | 0002 `listings`; `src/lib/data/admin.ts` | FIXED: trigger `guard_listing_verified` (needs >= 25 true checklist items); client check added |
| 5 | IMPORTANT | `/api/ai/explain-match` was callable by anyone, anonymously (free Gemini quota drain). | `src/app/api/ai/explain-match/route.ts` | FIXED: requires sign-in in Supabase mode (`requireUserResponse`) |
| 6 | IMPORTANT | 360px: on `/flats/[id]` the Save and Report row could not be scrolled clear of the fixed "Request a visit" bar plus bottom nav (heart overlapped the bar at the page end; Playwright could not click it). | `src/app/flats/[id]/page.tsx` (`pb-28`) | FIXED (`pb-44`); heart now clickable at page end |
| 7 | IMPORTANT | Visit requests could be inserted for any listing id (drafts, hidden); no length limits at DB level. | 0002 `visits_insert_own` | FIXED in 0003 (listing must be visible under listings RLS; length limits) |
| 8 | MINOR | `phone_e164` / `phone_verified` are client-writable (documented as demo OTP). `revealed_contact` can therefore return an unverified number. Must be moved server-side before real SMS. | 0001 note | OPEN (known, deferred) |
| 9 | MINOR | Still slips through: `9876,543210` (comma), social handles (`@name` on insta, `t.me/x`), numbers split by 4+ separator chars. | `contact_in_text` | OPEN |
| 10 | MINOR | No self-service account/data deletion (DPDP erasure right); no delete policy on `profiles`. | 0001 | OPEN |
| 11 | MINOR | No rate limit on messages, reports, visit requests, shortlist writes. | - | OPEN |
| 12 | MINOR | Public listing policy exposes `host_profile_id`, `checklist`, `verified_by` columns to anon. | 0002 `listings_public_live` | OPEN (use a view or column grants) |
| 13 | MINOR | Form field borders (`--c-line` #e1e2df on white = 1.30:1, field fill #f4f4f2) fail WCAG 1.4.11 (3:1) for input boundaries. | `globals.css`, many `border-line` inputs | OPEN |
| 14 | MINOR | `sanitizeForAI` strips phones/emails but listing descriptions can still contain an owner's name; the admin form warns but does not enforce. | `src/lib/ai/gemini.ts` | OPEN |
| 15 | MINOR | A blocked sender sees "You can't message this person." (reveals the block). Chosen over silent drop so the sender is not left guessing. | `Thread.tsx` | OPEN (design call) |
| 16 | MINOR | Contact reveal cannot be withdrawn (no delete on `contact_reveals`). | 0002 | OPEN |

## Verified OK (no issue)

- RLS enabled on all tables. A user reads only their own profile, answers, shortlists, visits; reports readable by admin only. `is_admin` change from the app raises an error; inserted profiles get `is_admin = false`. `brokerage = 0` is a CHECK constraint. Message `sender_id` spoof rejected. Non-admin cannot insert listings or update visit status.
- `match_candidates` returns first name, occupation, role, sectors, budget, gender prefs and answers only: no phone, no full name. `revealed_contact` returns null until both people revealed. All security-definer functions set `search_path = ''`; execute revoked from public/anon.
- AI routes: Gemini receives only dimension/same-close-differ, structured listing facts and sanitised title/description. `GEMINI_API_KEY` is server-only; `NEXT_PUBLIC_` is used only for the two Supabase vars. Admin routes return 401/403 correctly in Supabase mode.
- XSS: no `dangerouslySetInnerHTML` / `innerHTML` anywhere in `src`. React escapes user text.
- DPDP: consent checkbox is required before any profile save (verified in browser: "Please tick the box to continue."), `consent_at` is NOT NULL.
- Contrast (from tokens): ink on white 17.80, ink-2 on white 6.46, ink-2 on paper 5.86, white on CTA #b84c33 5.10, CTA hover 6.52, accent text on paper 4.63, error on white 6.54, verified-ink 6.87. All >= 4.5:1.
- Keyboard: every main page tab-reachable; focus ring visible on all tabbed elements; all buttons, links, inputs have accessible names; one h1 per page; no console errors. Reduced-motion run at 360px: flow passes, no errors.

## Functional flow (demo mode)

Onboarding, People (scores and reasons), chat (phone blocked, dotted-phone blocked, reveal), Block (menu, confirm, hidden from People and Messages), Flats filters (slider 10 -> 6 results, all 6 within the 20,000 all-in filter), flat detail cost card, visit request, shortlist compare, admin (cost card, Check listing, 25 ticks, Mark verified, listing appears in /flats): 21/21 pass at 360px, 1280px and 360px reduced-motion.
