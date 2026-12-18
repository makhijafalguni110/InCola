# NestIt Builds 2–3 — Design Spec (v1)
Owner: ux-designer · Date: 2026-12-18 · Reuses `build1-spec.md` tokens, fonts, Button, Chip, CostCard, VerifiedBadge, ProgressRing, SupportSheet. **Change:** primary CTA fill is now `#B84C33` (AA with white text); hover `#9E402A`. Everything else unchanged.

**Global rules.** Mobile-first (4-col, 16px gutters), desktop 12-col, max 1120px. Motion 150–300 ms, `opacity`/`transform` only; reduced-motion = instant state change or 100 ms fade, fills jump. Cards use 1px borders, no shadow. Every state has text, never colour alone. Skeletons = paper blocks (no shimmer under reduced motion). Network errors: "Couldn't load this. Check your connection." + "Try again". Never any paid or promoted placement; no "Featured", no ads, ranking is explainable.

## 1. `/flats`
**Mobile order:** (1) H1 "Verified flats in Gurugram" + count line "14 verified. Every one visited by us." (2) Search box "Search sector or area" (48px, clear ×). (3) FilterBar: horizontally scrolling chips: Sector, Budget, Room/Whole flat, Gender preference; each opens a bottom Sheet; "Filters · 3" count; "Clear all". (4) Sort select. (5) Card list, 1 col. **Desktop:** filters in a 280px left rail (always open), results 2-col grid, sort top-right.
**Filters.** Sector: multi-select with search, count "2 selected". Budget: RangeSlider ₹5,000–₹50,000 step 1,000, label "₹12,000 – ₹20,000 all-in", results update in place (debounced 120 ms; cards re-flow with 200 ms opacity/translateY 8px; count announces via `aria-live=polite`: "9 flats"). Type: segmented "Room in a flat | Whole flat | Both". Gender preference: "Women only | Men only | Any" (helper: "Shows listings that suit your preference.").
**Sort:** "Best fit for you" (default if questionnaire done, else "Newest verified"), "Lowest all-in cost", "Newest verified". Under the select, one line: "Sorted by fit to your budget, sectors and preferences. Nobody pays to rank higher."
**ListingCard** (see §9): see components. Fit reason line per card in Best-fit sort: "Fits: within your ₹18,000, Sector 45, 8 min to metro."
**States.** Loading: 4 skeleton cards. Empty (filters): "No verified flats match yet." + "We add flats every week. Widen your budget or sectors." + buttons "Clear filters", "Tell us what you need" (SupportSheet). Zero supply: "We're adding our first flats in Sector 45 and 56. Check back soon, or talk to us." Error: as global. Slider keyboard: arrows ±1,000, shift ±5,000.

## 2. `/flats/[id]`
**Order (mobile):** (1) Back link "All flats". (2) Gallery placeholder (4:3, swipe, "1 / 6", captions e.g. "PHOTO: bedroom, taken by Aman"; thumbnails on desktop 7/5 split with sticky side panel). (3) Title "Room in 3BHK, Sector 45" + sector line + "Sample" tag if demo. (4) VerifiedBadge. (5) Rule banner (paper, left 3px ink rule, shield icon): **"Never pay token money before you've seen the flat."** (6) Why it fits you. (7) CostCard (full). (8) Room & terms list. (9) What we checked. (10) Actions. **Desktop:** the side panel holds price, CTAs, banner.
**What we checked:** expandable (grid-rows 200 ms), summary "25 checks done · tap to see". Groups from admin checklist (§7) with ✓ lines, e.g. "Owner's ID and ownership papers seen", "Rooms measured by us", "Main-door and bedroom locks work", "Costs confirmed with owner". Footer "Verified 12 Dec 2026 by Aman. Valid until 12 Jun 2027."
**CostCard fields (all required, none blank):** Rent; Security deposit (₹ and "= 2 months' rent"; neutral flag "More than 2 months" if over); Maintenance (₹ or Included, who pays); Electricity (separate meter / prepaid ₹/unit / included up to N units / fully included, plus backup charge); Water; Internet; Cook/maid; Brokerage "₹0" with sage tick; One-time costs; Lock-in; Notice period. Top: "≈ ₹18,400 / month all-in", "≈ ₹52,800 to move in". "How we work this out" expands the sum.
**Room & terms:** Room size "11 × 10 ft · 110 sq ft · ₹127/sq ft"; Furnishing; Lock-in "6 months"; Notice "1 month"; Available from "1 Jan 2027".
**Why it fits you:** 3–4 lines, each with icon + text ("Within your budget: ₹18,400 vs ₹20,000", "In your preferred Sector 45", "Fits your gender preference"). Logged-out/no questionnaire: "Answer 12 questions to see why this fits you."
**Actions:** primary "Request a visit" (full width, sticky bottom on mobile). Secondary "Message host" only if the listing has a host account (else hidden, no disabled button). Tertiary: shortlist heart + "Save", text link "Report this listing".
**Request-visit Sheet:** title "Request a visit"; "Preferred time" (date chips next 7 days + time chips Morning / Afternoon / Evening, or "Any time"); "Note (optional)" 200 chars; button "Send request". Confirmation (check draws 250 ms): "Request sent. NestIt will call you within 2 hours (10am–8pm, Mon–Sat) to confirm a time." + "We don't come along on visits. Call us anytime." Error: "We couldn't send that. Try again." (keeps inputs).
**Report Sheet:** radio "Not as shown / Asked for token money / Seems to be a broker / Other" + note; confirm "Thanks. We'll check this within 24 hours."
**Loading:** skeleton gallery + rows. Not found / expired: "This flat is no longer listed." + "See other flats".

## 3. `/people`
**Order:** H1 "People who fit how you live"; one-line explainer under it: "Compatibility is based on 12 everyday situations." (with "How it works" popover). Grid 1-col mobile / 2-col desktop of PersonCards. **Empty (questionnaire not done):** "Finish the 12 questions to see matches." + primary "Finish questions" (resumes at next unanswered). Empty (done, none): "No matches yet. We're growing the list." Loading: 3 skeletons. Respect gender preference; never show full name, photo optional.
**PersonCard** content: ring "82%" (fills on view, 300 ms stroke), "Riya", "Product designer · Sector 45, 56", "Budget ₹15,000–₹20,000", then top-3 reasons (see ReasonList), buttons "Message" (primary) and heart shortlist. Card taps through to `/people/[id]`.

## 4. `/people/[id]`
**Order:** back; header (ring large 80px, first name, occupation, sectors, budget, move-in month); "Based on 12 everyday situations" line; optional AI sentence in paper box labelled small ink-2 "Summary by NestIt AI" (only when generated; generated from anonymised answers, never names); three groups:
- **You match on** (check icon): "You both sleep before midnight."
- **Close enough** (tilde icon): "You like quiet weekdays; they're fine with occasional music."
- **Talk about this first** (speech-bubble icon): "You differ on guests. Ask each other how often feels right." Group intro: "Differences aren't dealbreakers. They're good things to talk through."
Actions: "Message" (primary), shortlist, "Report / block" in overflow menu. Loading: skeleton; error: global; if profile hidden/blocked: "This profile isn't available."

## 5. `/shortlist`
Tabs "Flats (3)" | "People (2)" (underline moves 200 ms). Each item = compact card with "Remove" (undo toast 5 s: "Removed. Undo"). Empty: Flats "Nothing saved yet. Tap the heart on a flat to keep it here." + "Browse flats"; People likewise.
**Compare (flats):** checkboxes "Compare" on each; bar "Compare 2 (select 2–3)" enabled at ≥2, "Max 3" at 4th. **Desktop:** CompareTable, columns = flats, sticky first column of row labels. **Mobile:** swipeable columns, each 80% width with scroll-snap, sticky row-label chips repeated inside each column, dots indicator "1 of 3". Rows: All-in monthly, Move-in cost, Rent, Deposit, Maintenance, Electricity, Water, Internet, Cook/maid, Brokerage, Room size, ₹/sqft, Lock-in, Notice, Available from, Verified date. Lowest value per row gets a "Lowest" text tag plus bold (not colour alone).

## 6. `/messages` and `/messages/[id]`
**List:** rows 72px: avatar initial, masked name ("Riya · flatmate" / "Host of Room in Sector 45"), last message preview, time, unread dot (terracotta) + sr text "Unread". Empty: "No messages yet. Find a flat or person you like and say hello." Loading skeleton rows.
**Thread:** header: back, masked identity (first name + role; "Number hidden"), overflow "Report / Block". Under header, **RevealPanel** (collapsible): "Your number stays hidden until you both choose to share." Button "Share my number". Chips: "You shared", "They shared", "Numbers visible" (each with icon; the state reached shows a check). Tap opens confirm Sheet: "Share your number with Riya? They'll only see it once you've both agreed." Buttons "Share my number" / "Not now". When both: numbers appear with 250 ms fade; chip "Numbers visible"; "Hide again" not offered in v1.
**Composer:** bottom, textarea + send (48px). Sending: bubble greyed "Sending…"; failed: "Not sent. Tap to retry." If message contains phone/email before both agreed: not sent, inline under composer, `aria-live`: "Looks like there's a phone number or email in this message. For your safety, numbers stay hidden until you both tap Share. Remove it to send." The detected text is underlined; nothing is logged as a violation.
**Safety tips card** (pinned once at top of new threads, dismissible, reopen via "Safety tips"): "Meet in daylight, in a public place first." · "Tell a friend where you're going." · "Never pay token money before you've seen the flat." · "Call NestIt anytime: we'll pick up." (tel link).
**Report/block Sheet:** reasons + "Block" with "They won't be able to message you." Blocked thread shows "You blocked this person." + "Unblock".
Realtime: new bubble slides 8px + fade 150 ms. Offline banner "You're offline. Messages will send when you're back."

## 7. `/admin` (founders only; non-admin gets 404-style "Page not found")
Phone-first: bottom tab bar (Listings, Visits, Reports), 48px targets, large type, one-handed forms, drafts auto-saved every field change ("Saved" text).
**Listings table:** mobile = rows as cards; desktop = table. Columns: Title, Status (Draft / Live / Hidden / Expired chip with text), Verified date, Expires (red-text label "Expires in 12 days" under 30 days, with icon), Flags count. "New listing" primary.
**Form (grouped accordions, each shows "3 of 8 done"):** **Basics** (title, sector, type, host account optional, available from, "Sample listing" toggle). **Full cost** — every field required, red "Required" under blanks, Publish disabled until complete (valid answers include "Included in rent" / "Not applicable"). **Room** (L × W ft → size and ₹/sq ft computed live, furnishing, lock-in, notice, gender preference). **Photos** (camera upload only, caption required, "Main photo", GPS-stamped note).
**"Write description with AI":** secondary button; loading "Drafting…" (disabled); result drops into textarea marked "AI draft. Edit before saving."; sends only non-personal flat facts (never owner name or phone). Error: "AI is unavailable. Write it yourself."
**"Check listing":** button runs checks; **FlagList** result: severity High (stop, icon octagon), Medium (triangle), Low (info circle) + text, e.g. "High: Deposit is more than 2 months", "Medium: no bathroom photo", "Low: description under 40 words". Zero flags: "No flags found."
**Verification checklist (25, tick each; progress ring "11 / 25"):**
- *Identity & papers (6):* Owner ID seen (masked Aadhaar/PAN/DL); Face and name match; Ownership proof seen; Electricity bill in same name; Sublet permission (if room host); Owner consent notice ticked.
- *Photos & measurements (7):* Photos taken by us, geo-stamped; Living room; Each bedroom; Bathroom; Kitchen; Each room measured L×W; Entrance and building.
- *Safety & utilities (8):* Main-door lock; Bedroom lock; Water pressure and geyser; Power backup; Lift working; Fire extinguisher/exits; Damp or seepage checked; Mobile signal.
- *Cost confirmation (4):* Rent confirmed; Deposit and maintenance confirmed; Electricity and water rules confirmed; Owner agrees "no token before visit".
**Mark verified** enabled at 25/25 and cost card complete: confirm Sheet "Mark verified by Aman today? Valid for 6 months (until 18 Jun 2027)." Records date + verifier (signed-in founder); badge appears live. Expired = auto-hidden.
**Visit requests queue:** card: seeker first name, flat, preferred time, note, call status chips "To call / Called / Confirmed / Couldn't reach", "Call now" (tel), SLA text "Due in 1h 20m" (turns "Overdue" text + icon). **Reports queue:** reason, listing, age, actions "Hide listing", "Dismiss", "Ban host"; hide happens within 24 h.

## 8. Header nav (signed-in app header)
Desktop: wordmark left; links Flats, People, Shortlist, Messages (unread dot), Profile; "Admin" link only if `is_admin`. Mobile: bottom tab bar (5 tabs, 56px, icon + label, active = ink underline 2px) in same order; Admin sits inside Profile menu. Unread dot: 8px terracotta with sr text "New messages". Active tab change: underline translateX 200 ms. "Talk to us" pill lifts above bottom bar.

## 9. New components
| Component | Props | States |
|---|---|---|
| `ListingCard` | `listing`, `fitReason?`, `sample?`, `shortlisted`, `onToggle` | default, hover (border ink), loading skeleton, shortlisted. Layout: photo placeholder 4:3 with caption; sector; **all-in ₹/month (display 32px)**; "₹52,800 to move in"; "11×10 ft · ₹127/sq ft"; VerifiedBadge (date + name); FitChip "Good fit · within budget, your sector" (check icon; "Partly fits · over budget by ₹1,400" uses minus icon); "Sample" tag top-left. Heart: pop scale 1→1.25→1 in 250 ms with fill; 44px hit area; reduced = instant fill. `aria-pressed` |
| `PersonCard` | `person`, `score`, `reasons[3]`, `shortlisted` | default, loading, in-view ring fill (once, 300 ms) |
| `ReasonList` | `items: {kind: same\|close\|differ, text}[]` | icons: check (same), tilde (close), speech bubble (differ); each has sr label "You match / Close / Talk about" |
| `FilterBar` | `filters`, `onChange`, `count` | collapsed chips (mobile), rail (desktop), applied count, clear |
| `RangeSlider` | `min`, `max`, `step`, `value`, `onChange` | 44px thumbs, focus ring, live label, `aria-valuetext` "₹12,000" |
| `Sheet` | `open`, `title`, `onClose`, `children`, `footer?` | bottom sheet mobile, centered 480px desktop, 250 ms slide, Esc/outside-tap close, focus trap, drag-handle |
| `ChecklistGroup` | `title`, `items`, `checked`, `onToggle`, `readOnly?` | collapsed/open, "n of m", all-done check |
| `ChatBubble` | `side`, `text`, `time`, `status: sending\|sent\|failed` | mine ink fill + white text; theirs paper + ink; failed shows retry |
| `RevealPanel` | `youShared`, `theyShared`, `onShare` | none, you only, they only, both; chips always visible |
| `FlagList` | `flags: {severity, text}[]` | empty, loading, with flags sorted High first |
| `CompareTable` | `flats` (2–3), `mode: table\|swipe` | sticky labels, lowest tag, snap scrolling |
