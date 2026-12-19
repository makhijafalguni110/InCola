# Incola — Problems → Solutions (v1)

Owner: product-strategist · Date: 2026-12-10 · Status: proposal for founder review
Inputs: founder field research (9 problems), OYO verification notes, CLAUDE.md.
Rule: every number below is either cited or marked **(judgement)**. "Not measured yet" means exactly that.

---

## 1. Positioning

For students and young professionals moving to or within Gurugram, **Incola is the only place where every flat and room has been physically visited by us before it goes live** — photos we took ourselves, rooms we measured, papers we checked, and the full monthly cost written out before you ever talk to anyone. Big portals (NoBroker, Housing, MagicBricks, 99acres) cover all of India and rely mostly on self-posted listings and remote checks, so fake photos, broker-posted "owner" ads and hidden charges slip through — their own review pages carry a steady stream of such complaints ([NoBroker complaint](https://www.consumercomplaints.in/nobroker-fraud-listings-money-scam-c3298644), [Housing complaint](https://www.consumercomplaints.in/housing-com-fake-owner-and-brokers-listed-c3274765)); WhatsApp/Facebook groups are free but unverified, unsearchable and full of brokers. Incola trades breadth for certainty: **one city, fewer listings, every one real, ₹0 brokerage, and a human who answers.** (Complaint volume is anecdotal, not a measured rate.)

---

## 2. "Incola Verified" — OYO's model adapted for rentals

### 2.1 What we check

| Check | How (now, manual) | What we store | Later (scaled) |
|---|---|---|---|
| **Owner identity** | Owner shows **masked Aadhaar** (only last 4 digits visible, per [UIDAI](https://www.uidai.gov.in/283-faqs/aadhaar-online-services/e-aadhaar/1887-what-is-masked-aadhaar.html)) or PAN/DL in person; we match face + name. | Name, doc type, "verified by X on date". **Never the Aadhaar number or a copy of the Aadhaar.** | DigiLocker / Aadhaar offline (QR / paperless e-KYC) via a provider that is a registered OVSE ([UIDAI OVSE FAQ](https://uidai.gov.in/images/FAQ_OVSE.pdf)). |
| **Right to rent** | Owner: sale deed / allotment letter / latest MCG property-tax receipt **and** an electricity bill in the same name. Spare-room tenant: their registered rent agreement + written owner permission to sublet (WhatsApp/ signed note). | Doc type, name match yes/no, date seen. We **look, don't keep**, unless owner consents to a redacted copy. | Property-tax / registry lookups where public; owner uploads with auto-redaction. |
| **On-site inspection** (checklist) | 25-point checklist on phone (Google Form): locks on main door + bedroom, water pressure/geyser, power backup, fire extinguisher/exits (if society), lift, furniture list as-is, damp/seepage, mobile signal, distance to metro/Rapid Metro measured on Maps. | Checklist answers, inspector name, date. | Same checklist, done by trained part-time verifiers paid per visit. |
| **Photos** | **Only Incola-taken photos** on a free GPS-camera app (date + geo stamp burned in). Owner photos never used as main images. | Photos with EXIF + stamp. | Owner self-onboarding with in-app camera only (no gallery upload) + AI screening for reused/AI-generated images. |
| **Room sizes** | Laser tape (≈₹1,000–1,500 one-time, judgement) or tape measure; each bedroom L×W in feet, carpet-area estimate. | Size per room; ₹/sq ft computed. | Same, by verifiers. |
| **Bank account** | Not needed now (no money flows to owners). | — | Penny-drop validation when we pay out (e.g. for services). |

**Consent (DPDP Act 2023):** before the visit, owner gets a one-screen notice in plain Hindi + English: what we collect, why, how long, how to delete; they tick consent. Seekers get the same at sign-up. Deletion on request within a fixed period. (Exact DPDP Rules interaction with Aadhaar not researched — get a lawyer's 30-min review before launch; judgement.)

### 2.2 Who, how long, how many

- **Who:** both founders. One does visits, the other back-office (calls, publishing) on alternating days. (judgement)
- **Per listing:** ~15 min phone pre-screen (asks the 10 cost-card fields + "are you the owner?") → ~45 min on site → ~20 min publishing. Plus travel. (judgement, not measured yet)
- **Throughput:** clustering visits by sector, one person can do ~4 visits on a field day. With 2–3 field days per week across both founders: **~10–15 verified listings/week** realistic while also building the product. (judgement; measure actual in week 1 and update)
- **Badge shown:** "Incola Verified · visited 12 Dec 2026 · by Aman" — date and human name, not just a tick.

### 2.3 Expiry, re-verification, fakes

| Event | Rule |
|---|---|
| Listing age | Auto-hides after **30 days** unless owner confirms "still available" (one-tap WhatsApp link). |
| Verification validity | **6 months**; re-visit if relisted after that or if the tenant changes. (judgement) |
| Mystery check | Founder calls ~1 in 10 live listings posing as a seeker: same price? same flat? asks for token? (later: routine audits by verifiers) |
| Seeker report "not as shown" | Listing hidden within 24 h pending re-check. |
| Proven fake / broker posing as owner / token demanded before visit | Permanent ban of phone number + name; listing removed; seekers who contacted them get a warning message. |

---

## 3. The 9 problems

| # | Problem | Root cause | Incola solution | MVP (now) | Later | Business lens | Psychology lens |
|---|---|---|---|---|---|---|---|
| 1 | Fake / AI photos, ad ≠ flat, no papers | Portals let anyone upload anything; no one visits | Incola Verified (§2) | Manual visits, our own geo-stamped photos, doc sighting | Verifier network, AI photo screening, in-app camera only | Verification is the moat big portals can't cheaply copy at depth in one city | Seeing a named human + date ("visited 12 Dec by Aman") is more believable than a generic tick; reduces fear of being cheated (loss aversion) |
| 2 | No single place with all suitable options | Supply scattered across portals, groups, brokers | One Gurugram-only site for flats **and** rooms **and** flatmates, with filters that matter to this segment (budget all-in, metro distance, gender preference, food) | Few-but-real listings; honest count ("14 verified rooms in Sector 45") | Saved searches + alerts | Can't win on breadth early; win on **liquidity in 3–5 sectors** first (cold-start) | Fewer, trusted options lower choice overload; honest "we have 14" beats 4,000 doubtful ones |
| 3 | Maintenance, deposit, electricity rules unclear | Fields optional on portals; brokers benefit from vagueness | Mandatory Total Cost of Living card (§4) | Card required to publish; collected on pre-screen call | "Compare 3 flats by monthly total" view | Unique, cheap to build, directly answers a researched pain | Hidden costs found late feel like a loss; showing the all-in number up front removes surprise |
| 4 | Brokers push what pays them most | Broker incentive = commission, not fit | No brokers; ranking by fit to seeker's stated needs + **explainable** match ("within your ₹18k all-in, 8 min to metro") | Simple sort: all-in cost, distance, verified date. **No paid boosts.** | Scenario-based flatmate matching | Never take paid ranking — it recreates the broker problem and kills trust | Explanations make the system feel on the user's side; hidden ranking feels manipulative |
| 5 | Room size doesn't justify price | Sizes never stated or exaggerated | Measured size per room + ₹/sq ft vs. sector median | Show measured L×W and ₹/sq ft | Median comparison once data exists (≥20 listings/sector) | Data no competitor has = defensible content and SEO | Concrete numbers ("11×10 ft") beat adjectives ("spacious"); anchoring against median aids judgement |
| 6 | High brokerage | Broker is the gatekeeper; ~1 month's rent is customary in Delhi NCR ([Housing.com](https://housing.com/news/what-are-the-brokerage-charges-for-renting-a-flat-in-india)) | **₹0 brokerage, always.** Money later from small paid unlock + post-match services | Free during launch | Paid contact unlock (well below 1 month's rent) | No deal commission → no incentive for parties to leak off-platform to dodge it | "₹0 brokerage" is a concrete, easy-to-repeat saving; a small unlock vs a month's rent feels like a gain |
| 7 | Token money before anyone checks the flat | Pressure tactic; seeker fears losing the flat | Rule: **no token before visit**; owners agree to it at onboarding; "Never pay before you see it" banner; seekers book visits via us | Owner pledge + ban if broken; WhatsApp visit scheduling by founders | Refundable token held in escrow (needs payment licence/partner — later) | Avoids handling money (regulatory, trust risk) until ready | Scarcity pressure ("3 others want it") is a known tactic; naming it and giving a rule restores control |
| 8 | Brokers don't respond | No accountability; responsiveness not measured | MakeMyTrip-style help: call, WhatsApp, email, with a **visible promise** (below) | WhatsApp Business (free) + one phone + email | Shared inbox, ticketing, part-time support | Fast human help is a differentiator 2 people can deliver at small scale | A promised, shown response time reduces anxiety; meeting it repeatedly builds trust (predictable completion) |
| 9 | 5–6 brokers list the same flat | No unique property ID; brokers compete for same stock | One listing per verified property; address + owner phone dedupe; owner-only posting | Manual dedupe at verification (same society + flat no. + owner phone) | Automatic duplicate detection + image hash | Clean inventory = better seeker experience and cheaper verification | One listing, one price, one contact removes "which one is real?" confusion |

### 3.1 Support for #8 — how 2 founders staff it

- **Channels:** WhatsApp Business (free, labels + quick replies), one dedicated SIM for calls, support@ email (free Google/Zoho tier).
- **Hours:** 10:00–20:00, Mon–Sat; Sunday WhatsApp only. (judgement — matches when seekers visit flats)
- **Promise shown in UI:** "We reply on WhatsApp within **2 hours** (10am–8pm). Missed our call? We call back the **same day**." Outside hours: auto-reply with next-open time.
- **Roster:** founder on "field day" is not on support; the other is. Weekly swap.
- **Measure:** log first-response time in a sheet from day 1; if median > promise for 2 weeks, **lower the promise** rather than miss it. (Breaking a stated promise hurts more than a modest one — judgement.)

---

## 4. Total Cost of Living card (mandatory)

No listing can be published with any field empty. "Not applicable" and "Included in rent" are valid answers; blank is not.

| Field | Format | Notes |
|---|---|---|
| Rent | ₹/month | Per room for shared; per flat for whole |
| Security deposit | ₹ and "= N months' rent" | Central Model Tenancy Act caps residential deposits at 2 months ([PRS](https://prsindia.org/billtrack/the-model-tenancy-act-2021)); **Haryana adoption status unclear** — sources conflict ([commoner-law](https://commoner-law.com/india/housing-rights/tenant-rights/haryana)). We show N months and flag "> 2 months" neutrally; no legal claim. |
| Maintenance | ₹/month or Included | Who pays (tenant/owner) |
| Electricity | One of: separate meter (govt rate) / prepaid sub-meter at ₹__/unit / included up to __ units / fully included | Plus power-backup charge if any |
| Water | Included / ₹__/month / tanker extra | |
| Internet | Included (speed) / ₹__ / not installed | |
| Cook / maid | Available ₹__/month / not arranged | |
| Brokerage | **₹0** (fixed, not editable) | |
| Lock-in | months | |
| Notice period | months | |
| One-time costs | Rent-agreement/registration, police-verification help | Tenant police verification via Haryana's HarSamay portal is commonly required in Gurugram ([MyGate](https://mygate.com/blog/tenant-police-verification-in-gurgaon/)); we link the process. |

**Shown at top of every card:** "≈ ₹X / month all-in" and "≈ ₹Y to move in" (deposit + first rent + one-time). Calculation shows its working on tap.

---

## 5. MVP features (ranked)

| Priority | Feature | Reason |
|---|---|---|
| Must | Verified listing pages with Incola photos, measured rooms, badge with date + name | Core promise (#1, #5) |
| Must | Mandatory cost card | #3 and the "₹0 brokerage" story |
| Must | Search/filter: all-in budget, sector, room vs. flat, gender preference, metro distance | #2 |
| Must | Contact masked until both agree; visit request via Incola | Trust principle; controls #7 |
| Must | Support widget: WhatsApp/call/email + shown response time | #8 |
| Must | Report listing ("not as shown" / "asked for token" / "is a broker") | Feeds §2.3 enforcement |
| Must | Owner onboarding = phone call + visit (no self-serve form needed) | Older owners; we fill data for them |
| Should | Seeker profile + shortlist / pass cards | Retention; later matching |
| Should | Flatmate profiles with scenario questions + explained match | Differentiator, but needs supply first |
| Should | "Still available?" 30-day WhatsApp ping to owners | Freshness |
| Later | Paid contact unlock | Only after liquidity; charging before value hurts trust |
| Later | Post-match services (agreement drafting, police-verification help, movers, cleaning) | Revenue without commission |
| Later | AI photo screening, owner self-onboarding | When volume exceeds manual capacity |
| Later | Escrowed token | Needs payments partner + legal review |

**Deliberately NOT building yet:** mobile apps; other cities; PGs/hostels and buying/selling; in-app payments; reviews/ratings of people (defamation + fake-review risk); paid boosts/featured listings; any "AI-powered" claim beyond what literally uses AI; broker accounts of any kind.

---

## 6. Top 5 risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| 1. Verification can't scale | 10–15/week (judgement) caps supply | Focus 3–5 sectors near offices/colleges; batch visits by society; start with spare-room supply (one visit = one live listing fast); later per-visit paid verifiers with the same checklist |
| 2. Cold-start supply | Seekers leave if they see 5 listings | Don't open seeker search city-wide; open sector-by-sector only when ≥ N live (set N after first month); seed via founders' networks, society WhatsApp groups (with RWA permission), office/college groups |
| 3. Brokers posing as owners | Destroys the core promise | Ownership doc + electricity bill name match; phone dedupe across listings; mystery calls; permanent ban; one listing per phone unless verified multiple properties |
| 4. Leakage after contact | Once phone is shared, no revenue | No deal commission (nothing to dodge); charge for unlock *before* contact and for services *after*; deliver ongoing value (agreement, verification help) |
| 5. Legal / data exposure (DPDP, Aadhaar, deposit claims, physical safety on visits) | Small team, no legal staff | Store minimum data; never Aadhaar number; consent screens; no legal claims on deposit caps; founders visit in pairs or share live location; one paid-later lawyer review before launch (judgement) |

---

## 7. Decision Records

```
DECISION: Physically verify every listing before it goes live (Incola Verified); no unverified listings at launch.
AGENT: product-strategist
BUSINESS LENS: Verification is the one thing national portals can't match at depth in a single city; it directly kills #1, #9 and broker infiltration. Costs supply speed — accepted.
PSYCHOLOGY LENS: Fear of being cheated is the dominant emotion in the research; a dated, named visit is concrete proof and lowers perceived risk, especially for women and first-time movers.
ALTERNATIVES REJECTED: Mixed verified/unverified listings — dilutes the promise; document-only remote checks — does not catch ad≠flat.
EVIDENCE: Founder field research (problems 1, 7, 9); OYO research notes; complaint pages linked in §1.
CONFIDENCE: high
```
```
DECISION: Never store Aadhaar numbers or copies; sight masked Aadhaar/PAN in person, store only outcome; DPDP consent screen before collecting anything.
AGENT: product-strategist
BUSINESS LENS: Aadhaar data handling is regulated (OVSE rules) and a breach would be fatal for a trust brand; minimum data = minimum liability.
PSYCHOLOGY LENS: Older owners are wary of handing over ID; "we only look, we don't keep" lowers reactance.
ALTERNATIVES REJECTED: Photocopy collection — legal + breach risk; full e-KYC now — cost and OVSE obligations premature.
EVIDENCE: https://www.uidai.gov.in/283-faqs/aadhaar-online-services/e-aadhaar/1887-what-is-masked-aadhaar.html ; https://uidai.gov.in/images/FAQ_OVSE.pdf
CONFIDENCE: medium (DPDP Rules detail not researched; lawyer review recommended)
```
```
DECISION: Total Cost of Living card is mandatory; no listing is published with a blank field; brokerage fixed at ₹0.
AGENT: product-strategist
BUSINESS LENS: Cheap to build, directly answers problem #3, creates comparable data competitors lack.
PSYCHOLOGY LENS: Surprise costs are felt as losses; an upfront all-in number removes them and reduces cognitive load of comparing flats.
ALTERNATIVES REJECTED: Optional fields — owners skip them (the status quo problem).
EVIDENCE: Founder research problem #3; https://housing.com/news/hidden-costs-tenants-incur-when-renting-a-property
CONFIDENCE: high
```
```
DECISION: Show deposit as "N months' rent" and flag >2 months neutrally, without claiming it is illegal in Haryana.
AGENT: product-strategist
BUSINESS LENS: Haryana's adoption of the Model Tenancy Act is unclear; a wrong legal claim creates liability and owner conflict.
PSYCHOLOGY LENS: A neutral comparison still anchors seekers on fair norms without making owners defensive.
ALTERNATIVES REJECTED: Hard cap at 2 months — loses supply and may not be law; no flag — wastes useful info.
EVIDENCE: https://prsindia.org/billtrack/the-model-tenancy-act-2021 ; https://commoner-law.com/india/housing-rights/tenant-rights/haryana
CONFIDENCE: medium
```
```
DECISION: Human support via WhatsApp/call/email, 10am–8pm Mon–Sat, with a 2-hour WhatsApp reply and same-day callback promise shown in the UI; lower the promise if missed rather than hide it.
AGENT: product-strategist
BUSINESS LENS: Responsiveness is a differentiator two founders can deliver at low volume on free tools; measured from day 1.
PSYCHOLOGY LENS: A visible, kept promise turns anxiety into predictability; a broken promise damages trust more than a modest one.
ALTERNATIVES REJECTED: 24×7 — unsustainable for 2 people; no stated SLA — loses the trust benefit; chatbot-only — repeats "nobody answers".
EVIDENCE: Founder research problem #8; judgement on hours.
CONFIDENCE: medium
```
```
DECISION: No paid ranking or featured listings; sort only by seeker fit with an explanation.
AGENT: product-strategist
BUSINESS LENS: Paid placement recreates problem #4 and erodes the trust moat; revenue comes from unlocks + services instead.
PSYCHOLOGY LENS: Users who sense hidden promotion distrust all results; explained ranking feels on their side.
ALTERNATIVES REJECTED: Owner boosts — easy money, but undermines positioning.
EVIDENCE: Founder research problem #4; CLAUDE.md §3 (scores explain themselves).
CONFIDENCE: high
```
```
DECISION: Free for seekers at launch; introduce paid contact unlock only after a sector reaches liquidity; never take deal commission.
AGENT: product-strategist
BUSINESS LENS: Charging before there is enough supply kills conversion; commission invites leakage. Unlock-before-contact is collectable.
PSYCHOLOGY LENS: Paying before seeing value triggers reactance; a small fee vs. ~1 month's brokerage is framed as a saving.
ALTERNATIVES REJECTED: Paywall from day 1 — low trust, low volume; commission — leakage.
EVIDENCE: https://housing.com/news/what-are-the-brokerage-charges-for-renting-a-flat-in-india ; founder business model brief.
CONFIDENCE: medium
```
```
DECISION: No token money before a visit, enforced by owner pledge + ban; Incola does not handle money yet.
AGENT: product-strategist
BUSINESS LENS: Handling deposits needs payments partner and legal review; a rule + enforcement is free and solves most of #7.
PSYCHOLOGY LENS: Naming the pressure tactic and giving a clear rule restores the seeker's sense of control.
ALTERNATIVES REJECTED: Escrow now — regulatory and build cost too high for 2 founders.
EVIDENCE: Founder research problem #7.
CONFIDENCE: medium
```
```
DECISION: Launch sector-by-sector (3–5 sectors) and start supply with people renting out a spare room, not city-wide.
AGENT: product-strategist
BUSINESS LENS: Liquidity in a small area beats thin coverage; verification capacity (~10–15/week, judgement) forces focus.
PSYCHOLOGY LENS: A full-looking small market feels alive (social proof); an empty city-wide map feels dead.
ALTERNATIVES REJECTED: All Gurugram at once — verification can't keep up; owners-first — slower, harder sell.
EVIDENCE: CLAUDE.md §2 (spare-room supply easiest); judgement on capacity.
CONFIDENCE: medium
```

---

### Open questions for founders
1. Which 3–5 sectors first? (needs your field knowledge of where seekers cluster)
2. Budget for a 30-min lawyer review (DPDP + Aadhaar + tenancy wording) — ₹0 budget may require a pro-bono/legal-aid contact.
3. Confirm a fixed visit-safety rule (go in pairs / share live location).
