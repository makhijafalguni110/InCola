# NestIt Build 1 — Design Spec (v1)
Owner: ux-designer · Date: 2026-12-18 · Stack: Next.js App Router, Tailwind v4 (`@theme`), Motion · Questions: `src/content/questions.ts`

## 1. Visual direction
**Feel:** a well-run property office, not a startup template. Flat white and paper-grey surfaces, near-black ink, hairline borders, large type, real photographs. Terracotta appears only on the single primary action per view and on small brand marks. Sage appears only on "verified / matched".

**Avoid (founder feedback "looked AI-made"):** cream page backgrounds, soft-shadow rounded cards everywhere, gradient blobs, emoji or clip-art icons, centred-everything layouts, three-identical-feature-cards rows.
**Do instead:** left-aligned asymmetric layouts; sections separated by 1px rules and background steps (white / paper), not boxes; cards only where a thing is a real object (a cost card, an answer option); line icons (Lucide, 1.5px stroke) used sparingly; every image a real photo (placeholder = grey block with a caption describing the photo to be taken, e.g. "PHOTO: founder measuring a bedroom with a laser tape, Sector 45 flat").

**Fonts (next/font/google):** Display `Bricolage Grotesque` (600/700, headlines only) · Text `Public Sans` (400/500/600). Set `display: 'swap'`, subset `latin`. Rupee glyph renders in both.

**Tokens** (put in `globals.css` under `:root`, mirrored in Tailwind `@theme`):

| Token | Value | Use |
|---|---|---|
| `--c-bg` | `#FFFFFF` | page |
| `--c-paper` | `#F4F4F2` | alternate sections, inputs |
| `--c-ink` | `#16181A` | text (≈17:1 on white) |
| `--c-ink-2` | `#5A5F63` | secondary text (≈6.4:1) |
| `--c-line` | `#E1E2DF` | 1px borders |
| `--c-accent` | `#C4553A` | brand mark, links hover, focus ring |
| `--c-accent-btn` | `#B24A31` | primary button fill, white text (≥5:1; plain #C4553A is 4.5:1, too marginal for 16px text) |
| `--c-verified` | `#A3B18A` | verified fill (ink text on it) |
| `--c-verified-ink` | `#4A6137` | verified icon/text on white |
| `--c-error` | `#B3261E` | errors only |
| `--font-display` / `--font-text` | Bricolage / Public Sans | |
| `--t-xs…--t-4xl` | 13 / 15 / 17 / 20 / 24 / 32 / 44px (mobile); display steps up to 64px ≥1024px | Body is 17px (owners read too). Line-height 1.5 text, 1.1 display |
| `--r-sm` / `--r-md` | 4px / 8px | No radius above 8px except pills (chips, badge) `999px` |
| `--sp-*` | 4, 8, 12, 16, 24, 32, 48, 80 | Section padding 48 mobile / 80 desktop |
| `--shadow-sheet` | `0 -8px 24px rgb(22 24 26 / .12)` | **Only** SupportSheet and dropdowns. Cards use borders, no shadow |
| `--tap` | 48px | min touch target (above the 44px rule) |

Focus ring: 2px `--c-accent` + 2px white offset. Layout max width 1120px; 4-col mobile grid with 16px gutters, 12-col desktop.

## 2. Pages
Motion global: 150–300 ms, `ease-out`; only `opacity` and `transform` (cheap on mid-range Android). `prefers-reduced-motion`: replace all movement with an instant state change or a 100 ms opacity fade; progress fills jump to value. Use Motion's `useReducedMotion`.

### 2.1 Landing page (`/`)
1. **Header** (sticky, white, 1px bottom rule): wordmark "NestIt" left; mobile right: "Sign in" text link; desktop: links "How it works", "Verification", "For owners", then "Sign in" and primary button "Get started".
2. **Hero.** H1: **"Right place. Right people."** Sub: "Verified flats and flatmates in Gurugram. Every flat visited by us. ₹0 brokerage." Primary button: "Get started". Secondary text link: "See how we verify". Beneath on mobile (beside on desktop, 7/5 split): real photo placeholder "PHOTO: a founder and an owner at the door of a verified flat". Overlaid small VerifiedBadge: "Visited 12 Dec 2026 · by Aman" (sample, labelled as example in caption). Trust strip under CTA, plain text, hairline separators: "₹0 brokerage · Full monthly cost shown up front · Real people on call".
3. **"Every flat visited by us."** Sub: "Before a flat goes live, one of us goes there. We take the photos, measure the rooms and check the papers. You only see flats we have seen." Three numbered steps in a vertical list (no cards): 1 "We meet the owner and check their ID and ownership papers." 2 "We take every photo ourselves and measure each room." 3 "We check locks, water, power and the lift, then publish with the date and our name." Footnote, honest: "We don't come along on your visits. For any visit, call us and we'll pick up." Photo strip: 3 placeholders (laser tape on a wall; checklist on a phone; main-door lock).
4. **"The full monthly cost, before you call."** Left: copy "No surprises on deposit, maintenance or electricity. Every listing shows all of it." Right: CostCard preview (sample, tagged "Example"): ≈ ₹18,400 / month all-in · ≈ ₹52,800 to move in · Rent ₹14,000 · Deposit ₹28,000 (2 months) · Maintenance ₹2,200, tenant pays · Electricity: prepaid meter, ₹8 / unit · Brokerage ₹0. Link "How we work this out" expands working (accordion, 200 ms height via grid-rows).
5. **How it works** — tabs/segmented control "I'm looking" | "I'm renting out" (default looking; on desktop show both columns, no tabs). Looking, 4 steps: "Tell us what you need" · "Answer 12 short questions about daily life" · "See flats and people that fit, with reasons" · "Visit, then decide. No token before you see it." Owners / room-hosts, **3 steps, 20px text, one button**: "1. Call or message us." · "2. We visit your flat and check the papers." · "3. We list it. You meet people we've matched." Button: "Talk to us about my flat" (opens SupportSheet).
6. **Matching teaser.** H2: "Match on how you live, not how you say you live." Body: "Instead of 'do you smoke?', we ask what you'd do on a Friday night. Then we show why two people fit." Show one OptionCard demo (static): scenario "It's Friday 11pm. What's happening in your flat?" and a sample explanation line below: "You both sleep before midnight. You differ on guests." Button: "Try the questions".
7. **Human support block** (paper background). H2: "Stuck? Talk to a person." Sub: "10am–8pm, Monday to Saturday. We reply within 2 hours." Three rows with 48px tap targets: "Call us" (tel), "WhatsApp us" (wa.me), "Email us" (mailto). Phone/email values from env config; show "Number coming soon" if unset.
8. **Footer** (ink background, white text): wordmark, "Gurugram only, for now.", links Privacy, Terms, Report a listing, Contact, support hours. Line: "NestIt is in early testing. Listings are added by our founders after a visit."

Image states: placeholder grey `--c-paper` with caption; real images `loading=lazy` (hero eager), fixed aspect ratio (no layout shift). Error: image hidden, caption stays.

### 2.2 Sign-in (`/sign-in`)
Single column, max 400px. H1 "Sign in to NestIt". Sub "No password needed." Primary full-width: "Continue with Google". Divider "or". Label "Phone number" with fixed "+91" prefix, input `inputmode=tel` 10 digits; button "Send code". After send: 6 single-digit OTP boxes (one input with `autocomplete=one-time-code`, visual boxes), "Verify" button, "Resend code in 30s". Small note, ink-2: "Demo: use code 123456". Legal line: "By continuing you agree to our Terms and Privacy Policy."
States: sending (button shows spinner, disabled); wrong code: "That code isn't right. Try again." (error colour, box shake 200 ms translateX ±4px, none under reduced motion); invalid number: "Enter a 10-digit mobile number." Google fails: "Couldn't sign in with Google. Try again or use your phone."

### 2.3 Onboarding (`/onboarding`)
Top bar: back arrow, ProgressBar of 4 steps; no header nav. One decision per screen; "Continue" is sticky at bottom on mobile; answers saved per step (resume on return).
- **Step 1 — role.** H1 "What are you here for?" OptionCards (single select): "Looking for a flat" · "Looking for a flatmate" · "Both" · "I have a room in my flat" · "I own a flat to rent". Owners get the large-type variant (same screen) and after Continue go to "Thanks. We'll call you to set up your listing. Enter your number to confirm." plus the Talk to us button; no questionnaire for owners.
- **Step 2 — basics.** H1 "A few basics." Fields: "Your name"; "I am a" segmented: Student / Professional / Other; "Gender" (Woman / Man / Other) and "I'd like flatmates who are" (Women / Men / Any) with helper: "Many people feel safer choosing this. It's only used for matching and is never shown on your profile." Budget "Monthly budget, all-in": dual-handle range slider ₹5,000–₹50,000, step 1,000, live label "₹12,000 – ₹20,000"; "Preferred sectors" multi-select chips (search box + chips, max 5, e.g. Sector 14, 29, 45, 56, DLF Phase 2…) with count "2 of 5"; "Move-in month" select of next 6 months + "Flexible".
  Errors inline, under field: "Please add your name." Never blocks on optional (sectors optional).
- **Step 3 — questions.** Intro line once: "12 quick scenarios. No right answers." One question per screen: ProgressRing top-right "3 of 12" with filled arc; scenario in display font; 3–4 OptionCards; selecting an option highlights it, then auto-advances after 250 ms (back button always available; selection can be changed). Below options: nothing else (no skip clutter), small link "Skip this one" (counts as unanswered, noted in summary). Transition: outgoing card fades 150 ms, incoming slides 12px up and fades in 200 ms.
  Completion: after Q12, ring fills to full, 250 ms scale 1→1.04→1 settle, check mark draws (stroke), text "All 12 done." Then auto-continue after 800 ms (button "See my summary" visible immediately).
- **Step 4 — done.** H1 "You're all set, {name}." Sub "Here's how you live, in short." LifestyleSummary: up to 6 chips (ink-outlined pills, e.g. "Sleeps before midnight", "Quiet weekdays", "Tidy daily", "Okay with occasional guests", "Cooks at home", "Splits bills evenly"), derived from answers (see `lowLabel`/`highLabel`). Note: "You can change any answer in your profile." Buttons: "See flats and people" (primary), "Edit answers" (text).
  Loading: chips skeleton (paper blocks, no shimmer under reduced motion). Error saving: "We couldn't save that. Check your connection and try again." with Retry; answers kept in local storage.

### 2.4 Profile (`/profile`)
Header block: avatar (initial in ink circle if no photo), name in display font, "Student · Sector 45" line, PhoneVerified badge ("Phone verified", sage) with masked number "+91 ••••• ••123". Sections separated by rules: **Basics** (role, occupation, gender preference, budget, sectors, move-in) each row label/value with "Edit" text link opening the matching onboarding step in a bottom sheet; **How I live** (lifestyle chips, "Retake the 12 questions" link); **Privacy** line: "Your phone and email are hidden until you both agree to connect." Button "Edit profile" (secondary outline). Empty (no questionnaire yet): "Add how you live to get better matches." + primary "Answer 12 questions". Loading: skeleton rows.

### 2.5 Persistent "Talk to us"
Fixed bottom-right (mobile: bottom-right, 16px inset, above safe area), ink pill, white text "Talk to us", 48px high, phone line icon. On owner screens text is 18px. Hidden while the keyboard is open in forms (visualViewport check). Opens SupportSheet. Never overlaps sticky Continue: on onboarding it moves to the header as an icon-only "Help" action.

## 3. Components
| Component | Props | States / notes |
|---|---|---|
| `Button` | `variant: primary\|secondary\|ghost\|danger`, `size: md\|lg`, `loading`, `href?`, `icon?` | default, hover (fill darkens to `#9E402A`), pressed (translateY 1px, 100 ms), focus ring, disabled (ink-2 on paper), loading (spinner, label kept). Min height 48, lg 56. One primary per view |
| `VerifiedBadge` | `date: string`, `verifier: string`, `size?` | sage pill, shield-check line icon, text "NestIt Verified · {date} · {verifier}". Never shown without a real date and name. Tap reveals "What we checked" popover |
| `CostCard` | `allIn`, `moveIn`, `rows: {label,value,note?}[]`, `example?` | collapsed (top two figures + 3 rows) / expanded working; brokerage row always "₹0" with sage tick; `example` shows "Example" tag. 1px border, `--r-md` |
| `ProgressBar` | `value`, `max` | for onboarding steps; fill animates `scaleX` 250 ms; role=progressbar with aria-valuenow |
| `ProgressRing` | `value`, `max`, `size=56`, `label?` | SVG arc 4px stroke accent on paper track; label "3 of 12" in centre; completion state shows check, sage |
| `OptionCard` | `label`, `selected`, `onSelect`, `size: md\|lg`, `multi?` | full-width, min 56px, 1px border; selected = 2px ink border + filled radio mark (terracotta dot); pressed feedback <100 ms; role radio/checkbox, arrow-key navigable |
| `SupportSheet` | `open`, `onClose` | mobile bottom sheet, desktop right popover 360px. Title "Talk to us", sub "10am–8pm, Mon–Sat. We reply within 2 hours.", rows Call / WhatsApp / Email, each 56px. Slide-up 250 ms; outside-tap/Esc closes; focus trapped; closed-hours (outside 10–8 or Sunday) banner: "We're closed now. Leave a message and we'll reply by 12pm tomorrow." (verify wording against actual hours before launch) |
| `Header` | `variant: marketing\|app\|minimal`, `user?` | marketing sticky; app has avatar menu (Profile, Sign out); minimal (onboarding) has back + progress only |
| `Footer` | none | as 2.1 item 8 |
| `Chip` | `label`, `onRemove?`, `selected?` | pill, used in sectors and lifestyle summary |

Accessibility: AA contrast, all text ≥15px, visible focus, labels not placeholders, errors announced via `aria-live=polite`, never colour alone for state.
