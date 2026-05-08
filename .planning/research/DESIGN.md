# Kinnected — Designer Handoff (DESIGN.md)

**For:** Freelance UX/UI designer joining the project cold
**Companion to:** [MVP-SPEC.md](MVP-SPEC.md) (engineering spec — read for context only)
**Generated:** 2026-05-08
**Stack baseline:** Next.js 13.5, Tailwind, Radix UI, shadcn/ui, framer-motion, Lucide. You are *augmenting* an existing app, not designing greenfield.

---

## 1. Project Brief

**One sentence:** Kinnected is the protection layer for what happens to your accounts, wishes, and family when you die — set up while you're alive, used by your family for decades after.

**Headline tagline:**
> *"You have 4,200 days. Spend 30 minutes making sure your kids don't spend 325 hours on the phone — and don't get sued by your siblings."*

**The single hardest creative call you have to get right:** Kinnected is a death-planning product, but **it must not feel like a death-planning product**. The Reddit data underneath this brief shows users are drowning in *paperwork pain* and *family conflict* — not contemplating mortality. The product is **protection**, not **acceptance**. Avoid funereal imagery, religious symbolism, hourglass/skull metaphors. The user is a 52-year-old marketer thinking about her kids' college tuition, not a 90-year-old in a hospice bed.

**What you're walking into:** an existing Next.js application that started as a memory/NFT vault and is pivoting hard into a closure-inventory + family-fraud-prevention product. The repo is internally called Lineage-App; the product is Kinnected. Most of the existing UI surface is being re-thought, but the component stack (Tailwind, Radix, shadcn) stays. You are not starting from a blank page — you are remixing a partially-built product.

**What we are NOT:**
- Not a funeral-home referral. Not a will-writing service (we link out to Trust & Will / GoodTrust). Not a memorial-photo album (memories happen as a *byproduct*, never the headline). Not a crypto product (the user never sees a wallet, never hears the word "blockchain," never installs a browser extension).

**What we are:**
- A protection product. A practical-paperwork product. A "the kids won't get sued" product. A "Mom thought about everything you'd need to know" product.

---

## 2. Personas

### Persona 1 — Sarah (52) — Primary user

| | |
|---|---|
| **Age / role** | 52, married, two kids (18 + 22), works in marketing at a regional firm |
| **Tech comfort** | High. Uses 1Password, Google Workspace, has tried Notion. Has never minted an NFT. Knows what Bitcoin is; doesn't own any. |
| **Net worth** | ~$850K (mostly home equity + 401k) |
| **Devices** | iPhone 14, MacBook Air, occasionally an iPad on the couch |
| **When she signs up** | Sunday evening, on her phone, after hearing about her friend whose dad died with no will |
| **Primary motivation** | Protect her kids from her brother (who's the executor of *their mother's* estate and is currently being sued by their other siblings) |
| **Top 3 pains** | (1) "I've been meaning to" for 5 years. (2) Doesn't know which of *her own* subscriptions her kids would have to cancel. (3) Hates lawyer offices and pre-need funeral salesmen. |
| **What she fears** | That her family will fight over her stuff. That her kids will spend their inheritance on probate lawyers. That she'll be the one who "didn't get around to it." |
| **What she wants from Kinnected** | Email signup, no wallet to install, finish initial setup in under 30 minutes, can come back monthly to add things, doesn't talk down to her, doesn't bury her in jargon. |
| **Accessibility** | Reading glasses for fine print. Wants 16px+ body text. Generally good vision but tired by end of day. |

**Sarah's pain in her own words** (verbatim from Reddit):
> *"My brothers think my parents had \$300,000 or so when Dad died. They didn't. They want to sue me to get what they believe is their inheritance."* — [r/EstatePlanning, 813](https://www.reddit.com/r/EstatePlanning/comments/1gqnaqt/siblings_planning_on_suing_me_for_an_estate_that/)

This is what Sarah is trying to prevent for her own kids.

### Persona 2 — Marcus (49) — The Digital Executor

| | |
|---|---|
| **Age / role** | Sarah's husband. Insurance underwriter. Designated executor in her will and on Kinnected. |
| **Tech comfort** | Medium. Uses what Sarah sets up. Will not configure anything himself. |
| **When he uses Kinnected** | The day after Sarah dies. He has never logged in before, possibly hasn't even heard of the product since signing the consent two years ago. |
| **Primary goal** | Know what to do. Not be blindsided. Not get sued by Sarah's sister. Pay for the funeral without raiding his retirement. |
| **Top 3 pains** | (1) Doesn't know which accounts exist. (2) Doesn't know Sarah's email password. (3) Will be in active grief while doing all of this. |
| **What he fears** | Doing the wrong thing. Missing a deadline. Discovering Sarah had wishes he didn't know about. |
| **What he wants from Kinnected** | The first screen he sees should explain *what's happening* and *what to do next* in plain English. Big buttons. Phone support if available. |
| **Accessibility** | Recently lost his wife. Concentration is shot. Easy to confuse. Wants permanence (won't have the energy to redo a step). |

**Marcus's emotional reality** (Reddit verbatim):
> *"I had no idea the amount of work that had to be done to settle an estate AND I AM THE LAWYER IN THE FAMILY"* — Cole Bozic, via Diane Tarantini's blog

> *"It's months upon months of phone calls, returning calls, getting to the right department, and signing papers, all while contending with intense emotions"* — David Kessler, via Empathy

### Persona 3 — Family Validators (3 people)

| | |
|---|---|
| **Who** | Sarah's two adult kids + her sister. Listed as 2-of-3 validators. |
| **Their role** | Co-sign Sarah's account recovery if she ever locks herself out, and co-sign asset-claim actions after she dies. They are the anti-fraud layer. |
| **Tech comfort** | Mixed. Daughter (22): high. Sister (54): medium. Son (18): high but careless. |
| **Engagement pattern** | Get an email when Sarah signs them up. Click "yes I accept." Never log in again unless something happens. Maybe a yearly re-confirm email. |
| **Primary fear** | Being asked to do something complicated they don't understand. |
| **What they want from Kinnected** | Be reachable on the first try. Recognize Kinnected's emails years after the fact. One-click sign-offs. Never required to remember Kinnected exists. |

### Persona 4 — Bereaved Family at Trigger Time

| | |
|---|---|
| **Who** | Marcus + Sarah's kids + Sarah's sister + a hostile estranged brother who heard about her death and is suspicious of Marcus. |
| **Setting** | Marcus opens Kinnected on his phone in the airport, flying to be with his daughter. Sarah's brother opens it in his car after hearing the news. |
| **Emotional state** | Acute grief. Phone-call exhaustion. Adrenaline. Some are suspicious of others. |
| **Primary need** | Access Sarah's wishes. Figure out funeral. Close 30+ accounts. Not war with each other. |
| **What they want from Kinnected** | A read-only surface that shows them what to do, in what order, for the next 90 days. Clear language. Non-judgmental tone. Big tap targets. Works on their phone in line at the funeral home. |

**Their reality** (Reddit verbatim):
> *"My siblings went to my fathers home and took literally everything out of it. I knew there was a last will because he told me there would be one before dying but I have not been notified by anyone."* — [r/EstatePlanning, 223](https://www.reddit.com/r/EstatePlanning/comments/1fnzo4e/siblings_took_everything_out_of_the_house_mo/)

> *"Psycho MIL sent certified mail demanding cash that my FIL brought to our house while he died on hospice at our residence"* — [r/EstatePlanning, 296](https://www.reddit.com/r/EstatePlanning/comments/1e05dpe/psycho_mil_sent_certified_mail_demanding_cash/)

The hostile-family path is a real UI scenario. Not an edge case.

---

## 3. User Flows in Narrative Form

### 3.1 First-time onboarding — Sarah signs up on a Sunday evening

Sarah is sitting on her couch on a Sunday evening. Her friend Karen called earlier — Karen's dad just died with no will, and the family is already fighting. Sarah types `kinnected.life` into Safari on her iPhone.

The page loads. There's a big number animating in front of her — *4,317 days*. Underneath: "That's roughly how long you have left, on average. Want to make sure your kids don't spend 325 hours of those days on the phone after you're gone?" There's a single button: "Protect my family." She taps it.

She enters her birthday and email. A magic link arrives in 8 seconds. She taps it. Now she's at step 1: "Who do you trust?" The screen explains: pick three people who can vouch for you if you ever lock yourself out, and who can confirm your wishes after you're gone. She types Marcus's email, her sister Lisa's, her daughter Emma's. The form animates a soft confirmation each time.

Step 2 asks her to start an inventory. The screen says, "Where do you keep things?" She declines the 1Password offer (too much for tonight) and types five accounts she can think of from memory: Wells Fargo checking, her work 401k, Netflix, Spotify, the gym. She'll come back later. Step 3 prompts her: "What do you want?" She records a 60-second voice memo on her phone — "Marcus, I want cremation, the song at my service should be Tom Petty's 'Wildflowers,' and please give my engagement ring to Emma." Step 4 names Marcus as her digital executor. He'll get an email tomorrow morning. Step 5 shows her a one-time recovery code. She saves it to 1Password.

She lands on a dashboard: "You're protected. Add more anytime." Total time: 19 minutes. She closes the laptop and goes to bed feeling like she did something hard and good.

**Screens involved:** Home, Email signup, Magic-link landing, Onboarding 1-5, Dashboard
**Emotional arc:** anxious → curious → committed → relieved → quietly proud
**Key UI moments:** the days-remaining hero animation, the validator-invitation form (she's typing trusted-people emails on her phone — must be effortless), the recovery-code one-time reveal (must feel weighty without being scary)
**Design tensions:** must feel hopeful not morbid; must feel competent not bureaucratic; must feel personal not corporate. Sunday-evening-on-the-couch energy, not lawyer's office energy.

### 3.2 Daily/weekly engagement — Sarah comes back

Three weeks later Sarah remembers that she has a pension from her last job that she forgot to add. She opens Kinnected on her laptop. The dashboard shows her vault is 23% complete (gentle progress, not pushy). She clicks "Inventory," types in the pension provider, sets her son Liam as the beneficiary by drag-and-dropping his name from the family-graph sidebar. Done in 45 seconds.

Two months later her father dies. She records a 90-second life-event video — "Today my dad died, I want my kids to know what he meant to me." Kinnected files it under "Life events" without making her think about which folder.

A year later, an annual email arrives: "Are Marcus, Lisa, and Emma still your trusted three?" She clicks "Yes, all good" from the email itself. Done.

**Emotional arc:** brisk competence; never a heavy lift; the product never asks her to grieve.

**Design tension:** progress completion needs to feel reassuring without becoming a manipulative streak/gamification mechanic. This is not Duolingo. We do not punish abandonment.

### 3.3 Recovery — Sarah loses her phone in Lisbon

Sarah loses her phone and her laptop dies on day 3 of vacation. She borrows her sister-in-law's iPad and opens Kinnected. She taps "I lost access." The screen explains: she'll need to verify identity (selfie + government ID), then her three trusted people will be notified to confirm.

She uploads her passport photo. Her three validators get a calm email: "Sarah is requesting account recovery. She's saying she lost her phone. Please confirm by video call with her, then approve." Two of them (Marcus, Lisa) hop on a quick FaceTime, see her face, click approve. Within 90 minutes Sarah is back in.

**Design tension:** the moment of being locked out is panicky. Every screen needs to project calm and competence. No red error states. No countdown timers. "We've got this. Here's what's happening and how long it'll take."

### 3.4 Death trigger — happy path

Sarah dies. Marcus is in the airport on the way to be with his daughter. He gets an email from Kinnected: "We're so sorry. Here's what to do next." He taps it. The screen recognizes him immediately (he's the named executor). It asks for one thing: a photo or PDF of Sarah's death certificate, and an explanation of what happened (or "I'd rather not say"). He uploads.

The next screen tells him: "We'll review the certificate. We've notified your family. The vault opens for you on June 7 (14 days from today). In the meantime, here's what you'll find inside, and here's the immediate-72-hour checklist Sarah set up for you." Two items: secure the house, pay the funeral home with Sarah's life insurance (she pre-loaded the policy details).

Two weeks later the vault opens. He sees Sarah's voice memo first. He cries. Then he sees the inventory: 47 accounts, each with a "close this account" button that generates a state-specific death-cert letter. He taps Netflix. It's done in 4 minutes.

**Emotional arc:** pure shock → guided → seen → operational
**Design tension:** the trigger landing page is the most emotionally important screen in the entire product. It must hold a grieving man with a calm hand. Reference: how Apple's "Find My" handles the lost-AirPods case — calm, factual, never panicking the user.

### 3.5 Death trigger — hostile family path

Same setup, but Sarah's estranged brother Tom has heard about her death. Two days into the 14-day window he files an objection: "The certificate is forged. Marcus is gold-digging." Kinnected's ops team calls the issuing county, confirms the cert is real, dismisses the objection, and tells Tom: "We've reviewed your concern. The cert is verified. The vault will proceed to unlock. You may contest in probate court if you wish."

The vault opens. Marcus sees Sarah's wishes. Tom can also log in (he's family) and see the wishes too — which is by design, because Sarah wanted everyone to know she chose cremation. What Tom *cannot* do is block Marcus from claiming Sarah's heirloom watch. That requires 2-of-3 validator signatures (Marcus, Lisa, Emma), which Tom is not part of.

**Design tension:** the objection-window UI must feel **trust-building, not adversarial**. We are not encouraging family conflict; we are making sure the right people get the right information. Language matters: "raise a concern" not "file a dispute"; "we'll review" not "we'll arbitrate."

### 3.6 Concierge upgrade — DFY purchase

Marcus, six weeks after Sarah's death, realizes he's overwhelmed. He hasn't been able to face the inventory. He sees a banner: "Want us to do this for you? \$300 for a 60-minute call where we walk you through every account closure and file the letters for you." He taps Stripe Checkout, pays, picks a Calendly slot for Thursday at 2pm.

Thursday's call is gentle. The Kinnected ops person has Sarah's vault open. They do the closure paperwork together. Marcus exhales.

**Design tension:** the DFY upsell can never feel exploitative. It must read as "we're here if you need us," never "you're failing without us."

---

## 4. Information Architecture

```
KINNECTED (logged-out)
├── /                                Home — Cradle-to-Grave hero, headline pitch, signup CTA
├── /how-it-works                    Marketing — protection-first framing, no jargon
├── /pricing                         Tier comparison
├── /faq                             Includes "Is this on the blockchain?" → "Your wishes survive even if Kinnected doesn't"
├── /article/*                       SEO closure-pain stories
└── /signup                          Email signup → magic link → Privy embedded wallet (invisible)

KINNECTED (logged-in as primary user — Sarah)
├── /dashboard                       Vault completeness, next-best-action, life-clock widget
├── /vault                           Unified Vault tab (collapses memory/timeline/recent/starred/trash)
├── /wishes                          Final wishes editor (text + audio + video)
├── /inventory                       Account inventory (Pro feature) — list + grid views
├── /beneficiaries                   Asset → person map; drag-drop interface
├── /family                          Family graph (formerly /familyTree); secondary tab
├── /validators                      Manage validators
├── /executor                        Manage digital executor
├── /playbook                        State-specific closure playbook (Pro)
├── /billing                         Stripe-managed
├── /settings                        Account, notifications, recovery code regenerate
└── /help                            Inline guidance + ops contact

KINNECTED (logged-in as validator — dormant most years)
├── /accept-invitation               One-screen accept/decline
├── /recovery-request                Co-sign someone's recovery
└── /trigger-confirm                 Co-sign asset-claim actions

KINNECTED (logged-in as bereaved/executor — POST-TRIGGER, separate IA)
├── /trigger                         Cert upload + status
├── /vault (read-only)               Sarah's wishes, inventory, playbook
├── /playbook (executor view)        90-day timeline, next-action queue
├── /accounts                        Closure list with state-specific cancel buttons
├── /heirlooms                       Asset-claim flow (requires multi-sig)
└── /support                         DFY upgrade entry point

KINNECTED (internal — admin)
├── /admin/ops                       Death-cert review console
├── /admin/triggers                  All open triggers across users
└── /admin/objections                Disputed cases
```

**The "everything is a card" pattern:** when a Pro user has 47 accounts in their inventory, list views become unmanageable. Every account is its own card with: institution logo, last-4 identifier, monthly auto-pay amount, beneficiary name, closure-method icon, and a "..." menu. The Vault, Beneficiaries, and Memories surfaces all use the same card primitive with different fields. This is the most-used component in the app.

---

## 5. Screen Inventory + Priority

| # | Screen | Phase | Complexity | Status | Priority | Notes |
|---|---|---|---|---|---|---|
| 1 | Home (logged-out) | v0 | M | rewrite | 1 | Cradle-to-Grave hero is existing; copy is new |
| 2 | Signup / magic link | v0 | S | new | 1 | Privy email magic-link; visual: single field |
| 3 | Onboarding 1: Validators | v0 | M | new | 1 | Three email entry fields with confirmation |
| 4 | Onboarding 2: Inventory starter | v0 | M | new | 1 | Manual entry only in v0 |
| 5 | Onboarding 3: Wishes record | v0 | L | new | 1 | Audio recording UI in v0.5; text-only in v0 |
| 6 | Onboarding 4: Executor | v0 | M | new | 1 | One-person designation + RUFADAA consent |
| 7 | Onboarding 5: Recovery code | v0 | S | new | 1 | One-time reveal; must feel weighty |
| 8 | Dashboard | v0 | L | modify | 1 | Existing /dashboard route; new widgets |
| 9 | Vault tab | v0 | L | new | 1 | Card-grid; the unified surface |
| 10 | Wishes editor | v0 | M | new | 1 | Rich text in v0; +audio/video in v0.5 |
| 11 | Inventory list | v0 | L | new | 1 | The headline differentiator |
| 12 | Account card detail | v0 | M | new | 1 | Drill-down from inventory |
| 13 | Validator accept screen | v0 | S | new | 1 | One-screen yes/no |
| 14 | Executor accept screen | v0 | M | new | 1 | RUFADAA consent + role explainer |
| 15 | Trigger landing (executor) | v0 | XL | new | 1 | Most emotionally important screen |
| 16 | Cert upload | v0 | M | new | 1 | Drag-drop or photo capture |
| 17 | Trigger status (waiting) | v0 | M | new | 1 | The 14-day window UX |
| 18 | Bereaved-vault read view | v0 | L | new | 1 | Mobile-first |
| 19 | Admin ops console | v0 | L | new | 1 | Internal-only; lower fidelity OK |
| 20 | Pricing | v0 | M | rewrite | 2 | Tier comparison table |
| 21 | FAQ | v0 | M | rewrite | 2 | Includes blockchain/permanence question |
| 22 | Settings | v0 | M | new | 2 | Email, validators, executor, recovery |
| 23 | Family graph (visual) | v0 | M | modify | 2 | Existing /familyTree; demoted but kept |
| 24 | Recovery flow start | v0 | M | new | 2 | "I lost access" — calm and clear |
| 25 | Identity proof upload | v0 | M | new | 2 | Selfie + ID |
| 26 | Validator co-sign UI | v0 | S | new | 2 | Email link → one-click |
| 27 | Beneficiary drag-drop | v0.5 | L | new | 2 | The asset → person map |
| 28 | 1Password import wizard | v0.5 | M | new | 2 | OAuth flow |
| 29 | Audio/video wish recorder | v0.5 | L | new | 2 | In-browser recording |
| 30 | AI-generated playbook | v0.5 | L | new | 2 | State-specific instructions |
| 31 | DFY purchase + Calendly | v0.5 | S | new | 2 | Stripe → Calendly handoff |
| 32 | Lifetime tier upgrade | v0.5 | S | new | 3 | Standard upgrade UI |
| 33 | Annual re-confirm email | v0.5 | S | new | 3 | One-click yes from email |
| 34 | Heirloom claim UI | v1 | M | new | 3 | Multi-sig flow visualization |
| 35 | Obituary publish | v1 | M | new | 3 | Family editorial UI |
| 36 | Final messages timeline | v1 | M | new | 3 | Time-released messages |
| 37 | Help / inline guidance | v0 | M | new | 3 | Tooltips + side panels |
| 38 | Empty states (all surfaces) | v0 | M | new | 2 | Critical for new users |
| 39 | Error states (network, etc.) | v0 | M | new | 2 | Calm, never red-alert |
| 40 | Loading states | v0 | S | new | 3 | Reassuring, not anxious |

**Priority 1 = must design before v0 alpha launch (8-week window).** That's screens #1–19. Approximately 19 screens in 4 weeks of design work.

---

## 6. Five Priority Screens — Full Creative Brief

### Screen 1: Home (logged-out)

**Purpose:** convert a Sunday-evening visitor who heard about us from a friend into someone who taps "Protect my family."

**Who's looking at it:** Sarah, 52, on her phone, after Karen called about Karen's dad. She has 4 minutes before dinner.

**Emotional state of viewer:** anxious-curious. Slightly guilty for having put this off. Open to a clear answer; closed to a sales pitch.

**Information hierarchy:**
1. The Cradle-to-Grave Life Clock animation (visceral, undeniable)
2. The headline tagline (the 4,200 days / 325 hours / not get sued line)
3. Single CTA — "Protect my family"
4. Below the fold: 3 proof points (RUFADAA-compliant, family-validator anti-fraud, free trigger always)
5. Footer: pricing, FAQ, how-it-works

**Required UI elements:**
- Large numerical animation (the days counter)
- Single primary button
- Trust marks (RUFADAA-compliant badge, family-graph pictograph, clock-survives-50-years pictograph)
- Optional: muted background photo of a family at a kitchen table (NOT at a graveside; NOT a couple looking at the sunset; NOT generic stock photography)

**Copy/voice notes:**
- Use first-person plural sparingly ("we'll handle it" yes; "we believe in legacy" no)
- The headline is exact: *"You have 4,200 days. Spend 30 minutes making sure your kids don't spend 325 hours on the phone — and don't get sued by your siblings."*
- Body copy is concrete, never abstract. Numbers and named things. "Cancel 47 subscriptions" beats "tie up loose ends."

**What it must NOT do:**
- No funeral imagery. No candles. No flowers (especially lilies). No silhouette of a person walking into the sunset. No gravestones (yes this needs to be said). No religious symbols of any kind.
- No "your legacy" framing as the lead. Legacy is an outcome, not a hook.
- No pricing on the home page — pricing has its own page.
- Do not mention blockchain, NFTs, crypto, Solana, Web3, or wallets. Even the words "permanent" or "immutable" should be used carefully — "still authoritative in 50 years" works; "blockchain-anchored" does not.

**Reference inspirations:**
- **Wealthfront** for calm-financial-product hero treatments
- **Calm** for breathing-room whitespace and gentle transitions
- **Wirecutter** for "we did the homework so you don't have to" credibility
- **Ten Thousand Coffees** for warm-but-serious type
- The existing Lineage-App **Cradle-to-Grave popup** animation — the Life Clock is already designed; the Home page should make it the hero, not a popup

### Screen 2: Onboarding Step 1 — Validator Designation

**Purpose:** capture three trusted-people emails before showing the rest of the product. This is the load-bearing onboarding step — without three validators, the recovery and trigger systems don't function.

**Who's looking at it:** Sarah, 19 minutes into her Sunday-evening signup.

**Emotional state:** committed. Past the curiosity threshold; willing to do work; will abandon if the form is annoying.

**Information hierarchy:**
1. Step indicator: "Step 1 of 5"
2. Plain-English explainer: "Pick three people you trust. They'll vouch for you if you ever lose access, and they'll confirm your wishes after you're gone."
3. Three email-entry fields with optional name fields
4. A muted explanation of *why three* and *who works best* (sibling, adult child, close friend, NOT spouse-only)
5. Continue button

**Required UI elements:**
- Step progress (5 dots or "1 of 5")
- 3 email + name pairs
- Inline validation (real email, no duplicates)
- Subtle animation when an email validates (a soft check, not a celebration)
- "Why three?" expandable info panel (don't make it a modal)

**Copy/voice notes:**
- "Pick three people you trust" — direct. No "your most beloved companions" garbage.
- "They'll vouch for you" — competent verb.
- Below the fields: "We'll email them tomorrow morning. They don't need to do anything until you ask."

**What it must NOT do:**
- Not require Sarah to know everyone's email perfectly typed. Allow her to send herself a "you can fill these in later" partial save (but warn that recovery won't work until 3 are confirmed).
- Not call validators "guardians" (legal term), "trustees" (legal term), or "co-signers" (financial term).
- Not use the word "death" on this screen.

**Reference inspirations:**
- **Slack**'s workspace-invite flow — multiple email fields, fast typing
- **Notion**'s share-with-members UI
- **Apple**'s Family Sharing setup — calm, clear, family-positive

### Screen 3: Dashboard

**Purpose:** the home base for Sarah's monthly return visits. Shows progress, next-best-action, and the small ongoing maintenance tasks.

**Who's looking at it:** Sarah, three weeks in, on her laptop, in 45-second visits.

**Emotional state:** brisk competence. Wants to add one thing and leave.

**Information hierarchy:**
1. Vault completeness (a soft progress bar — e.g. 23%; gentle, not punishing)
2. Next-best-action card: "Add your pension — most people forget this"
3. Recent activity (3 items max)
4. Quick links: Add account, Add wish, View family
5. Small Cradle-to-Grave widget (the days counter, persistently in corner)
6. Annual re-confirm prompts when due

**Required UI elements:**
- Progress visualization (filled circle or bar — NOT a skeleton with tasks-remaining-list)
- Next-best-action card (ONE prominent card, not a feed)
- Activity log (read-only, last 3 items)
- Persistent days-remaining widget (small, never alarming)

**Copy/voice notes:**
- "23% complete" not "you have 77% of work left"
- "Most people forget this" beats "you have not yet completed"

**What it must NOT do:**
- Do not gamify. No streaks. No badges. No "level up." This is not Duolingo.
- Do not nag. If Sarah has been gone 90 days, do not show 12 incomplete tasks. Show 1.
- Do not show the days-remaining number in a giant face-of-the-screen way; that was the home-page job. Here it's a small persistent reminder.

**Reference inspirations:**
- **Stripe** dashboard's "next thing to do" cards
- **Mint** (RIP) for personal-finance dashboard density
- **Notion**'s "today" view for chosen-by-the-user simplicity

### Screen 4: Inventory List

**Purpose:** the headline differentiator. Sarah lists every account / subscription / credential / utility. Marcus uses this list post-trigger to close everything.

**Who's looking at it:** Sarah pre-mortem (additive); Marcus post-trigger (executive); Kinnected ops during DFY (entry).

**Emotional state:**
- Sarah: methodical. Like sorting a junk drawer. Slightly satisfying.
- Marcus: overwhelmed. Each row is a phone call he doesn't want to make.

**Information hierarchy:**
1. Filter/search bar (institutions, categories, monthly cost)
2. Card grid (default) or table (toggle) — each account is one card
3. Per-card: institution name + logo, last-4 identifier, monthly auto-pay $, beneficiary name pill, closure-method icon
4. Totals row at top: "47 accounts · $487/month auto-paying"
5. Add Account button (sticky)
6. Empty state: "Start small. List one account."

**Required UI elements:**
- Card primitive (the most-reused component in the app)
- Multi-axis filter (category × beneficiary × closure-method)
- Bulk actions (post-trigger only): "Generate close-letter for all banks"
- Logo lookup (Clearbit-style; degrade gracefully to monogram)
- "Imported from 1Password" badge (v0.5+)

**Copy/voice notes:**
- Sarah-mode microcopy: "Add an account" / "Edit"
- Marcus-mode microcopy: "Close this account" / "Already closed"
- Empty state Sarah: "Start with your bank. You can add more anytime."
- Empty state Marcus: "Sarah didn't list any accounts here. We'll help you discover them anyway."

**What it must NOT do:**
- Do not show the full account number ever. Last 4 only.
- Do not use red for "auto-paying" (it's not a problem; it's a fact).
- Do not let Sarah's view and Marcus's view diverge in a way that confuses the design system. Same component; different mode flag.

**Reference inspirations:**
- **1Password** vault list (this is the closest existing analog)
- **Mint** account list
- **Notion** database card view
- **Linear**'s issue triage view for the Marcus-post-trigger close-out workflow

### Screen 5: Trigger Landing (Executor's view, post-loss)

**Purpose:** the most emotionally important screen in the entire product. Marcus opens this in the airport the day after Sarah dies. It must hold him.

**Who's looking at it:** Marcus, in shock, on his phone, between flights.

**Emotional state:** acute grief. Operating at 30% cognitive capacity. Possibly crying. Possibly angry. Will close any tab that asks for too much.

**Information hierarchy:**
1. Acknowledgment: "We're so sorry, Marcus. Sarah set this up because she wanted to make this easier for you."
2. What happens next: 3 simple steps, illustrated. (Upload cert → 14-day review → Vault opens.)
3. The 72-hour checklist Sarah pre-wrote (or Kinnected-defaulted): "Right now, do these 2 things." (e.g., "Secure the house," "Pay the funeral home using Sarah's life-insurance policy — details inside.")
4. Single action: "Upload death certificate"
5. Below the fold: "Need help? Talk to a person." (DFY upgrade or human-support hand-off)

**Required UI elements:**
- Soft headline using Marcus's name
- 3-step illustrated flow (NOT a progress bar — this needs to feel narrative)
- 2-item action card
- Single primary button
- Phone/email support visibility

**Copy/voice notes:**
- Use Sarah's name explicitly. Use Marcus's name explicitly. This is personal, not a template.
- "We're so sorry" — say it once, sincerely.
- "Sarah set this up because she wanted to make this easier for you." — this is the emotional turning point. The user feels held, not handled.
- No exclamation points. No emojis. No emoji-style icons (Lucide icons set to a soft weight only).

**What it must NOT do:**
- No countdown timer to vault unlock. The 14-day window is described in plain text ("the vault opens June 7"), not as a ticking clock.
- No funeral-home referrals. (Kinnected does NOT have funeral partnerships in v1; v1.5 maybe.)
- No "your loved one" or "the deceased." Use Sarah's name.
- No legal disclaimers above the fold.

**Reference inspirations:**
- **Apple** "Find My" lost-AirPods state — calm, factual, never panicking
- **Calendly**'s confirmation screens — soft, narrative
- **Headspace** onboarding's "we're here for you" tone (without the cloying)
- **Empathy's** post-loss UI (read their concierge interface for tone reference; we are explicitly going calmer)

---

## 7. Tone of Voice + Copywriting Principles

**Voice attributes:**
- **Competent** — like a wedding planner who has done 200 of these and is unflappable
- **Calm** — never panicking the reader, even when the reader should
- **Plainspoken** — no jargon, no euphemisms, no legalese. Subjects do verbs.
- **Warm-but-not-saccharine** — we acknowledge feelings, we do not perform them
- **Never preachy** — no "your legacy is precious," no "honoring those we love"
- **Never euphemistic** — "Sarah died" beats "Sarah passed away"

**10 sample copy snippets:**

| Context | Copy |
|---|---|
| Primary CTA, home | **Protect my family** |
| Onboarding step 1 button | Pick my three |
| Empty inventory state (Sarah) | Start with your bank. You can add more anytime. |
| Recovery-code reveal | This is your one-time recovery code. Save it somewhere you'll find it in 20 years. |
| Validator invitation email subject | Sarah Smith named you as someone she trusts |
| Validator invitation email body | Sarah set up Kinnected — a small protection for her family. She named you as one of three people she trusts. There's nothing to do today. We may email you years from now if Sarah locks herself out, or after she dies. Click here to acknowledge. |
| Executor onboarding email body | Sarah named you as her Digital Executor. That's the person she chose to handle her wishes if she dies. We'd like you to acknowledge that role. (You're not signing up for anything. There's nothing to do today.) |
| Trigger initiated, all-family fan-out | We've received notice that Sarah Smith has died. The 14-day review period for her vault has begun. If you have concerns, you can raise them here. The vault will open for Marcus on June 7. |
| Vault unlocks email | The vault is ready. Sarah's wishes, her account list, and the next steps are inside. |
| DFY upsell, post-trigger | If this is too much to do alone, we can help. \$300 for a 60-minute call where we walk you through every account closure. |

**Words / phrases to avoid (literal blacklist):**
- "passing" / "passed away" / "passed" → use "died"
- "loved one" → use the person's name, or "your family member"
- "in their time of need" → never. It's a cliché.
- "legacy" as primary framing → can appear in body copy once
- "memorial" as primary framing → reserve for the byproduct/result
- "estate planning" → use "what happens to your stuff"
- "end of life" → use "after you're gone" or just "after"
- "transition" / "journey" / "move on" → these are euphemisms. Don't.
- "celebrate the life" → never
- "honor" as a verb → reserve for after-trigger family-facing messages, never marketing
- "your final wishes" — okay; "your last wishes" — slightly worse; "your dying wish" — never
- "rest in peace" / "RIP" → never on Kinnected surfaces

**Words / phrases that work:**
- "protect" / "protection"
- "your family"
- "before, during, after"
- "what happens next"
- "step by step"
- "we've got you" (sparingly — once per session)
- "still authoritative in 50 years"
- "Sarah set this up because…"
- "the kids don't have to figure it out"
- "your three trusted people"

---

## 8. Visual + Emotional Tone References

### Take from these (5-7 references)

| Reference | What we take |
|---|---|
| **Apple Health** | Calm-blue palette, never alarming. Data presented without dread. |
| **Wealthfront** | Hero treatments for financial-but-emotional products. Big-number animation done right. |
| **Calm** | Breathing-room whitespace. Generous line-heights. Soft transitions. |
| **Notion** | Density when needed (the inventory). Card primitives. Database flexibility. |
| **Linear** | Clean keyboard-driven inventory triage (for Marcus's post-trigger close-out flow) |
| **Stripe** dashboard | "Next thing to do" UX. Pragmatic. Never gamified. |
| **Apple Find My** | The "lost" state — calm, factual, never panicking the user. Reference for trigger landing. |

### Anti-references — do NOT feel like these

| Anti-reference | Why we avoid |
|---|---|
| **Cake** (joincake.com) | Funeral-home aesthetic. Soft browns. Lilies. We are not a funeral product. |
| **Trust & Will** | Lawyer-document gravitas. Black + gold. We are not a legal product. |
| **Empathy** post-loss UI | They're great but they're a B2B2C grief concierge. We're a pre-mortem protection product. Different brand position. |
| **DignityMemorial** | Pure funeral-home sales funnel. Avoid. |
| **Everplans** | Sleepy SaaS gray. Forgettable. |
| **Ancestry.com** | Family tree as decorative genealogy. We are not genealogy; the graph is plumbing. |

### Specific visual moves to AVOID

- No skulls
- No hourglasses (the Cradle-to-Grave Life Clock is the *only* time-passing motif allowed; do not echo it elsewhere as decoration)
- No doves
- No silhouettes-walking-into-sunset
- No black-and-white photography
- No funereal grays / muted plums / "sympathy card" palettes
- No religious symbols (cross, star, om, crescent — none)
- No flowers, especially lilies
- No candles
- No clocks counting down
- No "loading…" animations that look like sand falling
- No serif "elegant" type for headlines (we are plainspoken, not elegant)

### Color directional brief

**Warm but serious.** Think Apple Health blue + a competent neutral + one accent for action.

- **Primary (trust + calm):** a confident blue. Not navy (too corporate), not teal (too tech-bro), not sky (too SaaS-default). Aim for the Apple-Health blue-greens or a slightly desaturated Patagonia blue.
- **Neutral (paper):** warm off-white background; warm gray text. Avoid pure white (cold) and pure black (severe).
- **Accent (action):** one warm accent for CTAs — perhaps a soft coral or amber. Used sparingly.
- **Status colors:** muted. Even errors should not be alarm-red. Think Apple's system colors, dialed down a notch.
- **Dark mode:** required. Warm dark, not pitch black. Sarah uses her phone in bed.

**Designer to propose 2–3 directions in the kickoff.**

### Typography directional brief

- **System-stack-friendly:** Inter, system-ui, or a paid alternative (Söhne, GT America, Untitled Sans) that ships well across devices
- **Headlines:** geometric or humanist sans, never serif (we are plainspoken, not literary)
- **Body:** 16px minimum (this is a 50+ user; larger comfortable defaults). Generous line-height (1.6+).
- **Numerical** type for the days-remaining counter and inventory totals: tabular figures, large weight contrast available
- **No display-script fonts.** No "elegant cursive."

### Iconography

**Lucide is already in the stack.** Designer should design within the Lucide library — pick a consistent weight (1.5px or 2px stroke), do not introduce a second icon set. If a custom icon is genuinely needed (the family-graph visualization, the validator-trio glyph), it should match Lucide's stroke language.

---

## 9. Accessibility Requirements

- **WCAG 2.2 AA minimum** across all surfaces
- **Tap targets 48px minimum** (50+ user, possibly arthritic — be generous)
- **Font size minimum 16px body**, scalable up to 200% without breaking layout
- **High contrast mode support** — test with macOS / iOS contrast settings
- **Screen reader semantics for emotional content** — the validator-invitation email, the trigger landing page, the recovery flow must read coherently in VoiceOver. Test by listening with eyes closed.
- **Reduced-motion support** for the Cradle-to-Grave animation — provide a static fallback (the days number, no animation)
- **Two-handed phone use assumption** — do not place primary CTAs in the top corners; bottom-third placement preferred
- **Form fields** must work on iOS Safari with autofill (1Password, iCloud Keychain) without breaking
- **Color is not the only signal** — every status indicator pairs color with icon and label
- **Generous error tolerance** — typos, mis-clicks, "I meant the other one" recoverable in one tap
- **Read-only modes** for the bereaved-family / executor view must work with screen-zoom up to 400%

---

## 10. Mobile vs Desktop Priority

| Surface | Priority |
|---|---|
| **Home / marketing** | Mobile-first. Most signups will come from a phone after hearing about Kinnected from a friend. |
| **Onboarding wizard** | Mobile-first. Must complete in 18 minutes on a phone. |
| **Validator accept screens** | Mobile-first. Validators get the email, click on phone, accept on phone. |
| **Dashboard** | Responsive. Sarah uses both. |
| **Inventory list** | **Desktop-first.** Volume of data; bulk operations; keyboard shortcuts (Pro tier). Mobile is read-only-friendly. |
| **Wishes editor (text + audio + video)** | Mobile-first for recording (camera + mic); desktop-first for review/editing. |
| **Trigger landing (executor)** | **Mobile-first.** Marcus opens this in an airport. |
| **Bereaved-vault read view** | **Mobile-first.** Used in hospital waiting rooms, funeral home parking lots. |
| **Admin ops console** | Desktop-first. Internal tool. |
| **Family graph visualization** | Desktop-first. Mobile gets a list view. |

**Native iOS/Android apps:** deferred to v1.5+. Web-first for v0–v1.

---

## 11. Component Inventory

### Existing primitives (shadcn/ui, already in the codebase)

- Button
- Card
- Dialog (modal)
- Form (with react-hook-form + zod validation)
- Input / Textarea
- Tabs
- Toast (notifications)
- Dropdown menu
- Avatar
- Progress (linear bar)
- Sheet (side drawer)
- Tooltip
- Accordion
- Alert / AlertDialog
- Badge
- Calendar / DatePicker
- Checkbox / Radio
- Select
- Separator
- Skeleton (loading)
- Slider
- Switch

**The designer works within these primitives unless absolutely necessary.** Custom components should always start with a Radix/shadcn primitive underneath.

### New components the designer needs to design

| Component | Purpose | Complexity |
|---|---|---|
| **AccountInventoryCard** | The most-used component in the app — institution + identifier + auto-pay + beneficiary | M |
| **ValidatorTrioCard** | Visualizes the three trusted people; status (pending / active / suspended) | M |
| **CradleToGraveLifeClock** | Hero animation (existing in code, may need design polish) | L |
| **FamilyGraphCanvas** | Visual family graph (demoted from front door but still needs design) | XL |
| **RecoveryCodeDisplay** | One-time reveal screen; must feel weighty | M |
| **DeathTriggerWizard** | Multi-step executor flow with emotional pacing | XL |
| **ObjectionWindowExplainer** | The 14-day window — calm, trust-building, NOT a countdown timer | L |
| **MemoryArtifactCard** | The byproduct memories — photos, voice memos, life events | M |
| **BeneficiaryDragDrop** | Asset → person mapping interface (v0.5) | L |
| **PlaybookTimeline** | 90-day post-trigger timeline for the executor | L |
| **OpsReviewConsole** | Internal-only; lower fidelity OK | L |
| **EmptyState** primitive | Reused across all surfaces; designer should design 5–6 variants | M |
| **ErrorState** primitive | Calm, never red-alert | S |
| **TrustMark** primitive | RUFADAA-compliant badge, family-graph pictograph, etc. | S |
| **DaysRemainingPill** | Persistent small widget for dashboard | S |

### The "everything is a card" pattern

When users have 47 accounts in their inventory, list views become unmanageable. **Every domain object — account, beneficiary, memory, validator, executor — uses a card primitive.** Different fields, same skeleton. The designer should design this card primitive with three sizes (compact, default, expanded) and treat it as the most reusable element in the app.

---

## 12. Open Design Questions (designer to answer)

1. **Family graph visualization:** does the family graph appear as a tree (vertical generations), a constellation (radial nodes), a list (people with relationship pills), or a hybrid? What works on mobile?
2. **Cradle-to-Grave Life Clock placement:** is this the home page hero, a deeper-funnel CTA inside onboarding, a persistent dashboard widget — or all three? If all three, how do we calibrate intensity at each surface so it doesn't become a gimmick?
3. **Inventory account states:** how do we visualize "this account is open and auto-paying \$15/mo" vs "Sarah designated a beneficiary" vs "this account has been closed (post-trigger)" — without using red?
4. **Trigger landing page tone:** calm-and-instructional (Apple-Find-My direction) or warm-and-supportive (Calm direction)? They're different brands. Pick one and commit.
5. **The objection window UI:** is it a clear timeline ("opens June 7"), a trust-builder ("here's what's happening, here's why"), or both? Does it have any visual countdown at all? Recommendation: zero countdown visuals — just dates.
6. **Permanence narrative without blockchain:** how do we communicate "this is permanent and survives Kinnected" without ever saying the word blockchain? Suggested copy line: *"Your wishes are still authoritative in 50 years — guaranteed by physics, not by us."* Designer to propose icon + visual treatment.
7. **Days-remaining tone:** is the days-remaining number a *celebration* of time we have ("4,200 days to live well") or a *reminder* of finitude ("4,200 days, then nothing")? Which serves the protection-not-acceptance frame better?
8. **Cards vs tables for inventory:** v0 default — cards for browse, tables for triage? Or one default with a toggle? Most users will be Sarah-mode (browse); Marcus-mode (triage) is bursty.
9. **Empty states tone:** Sarah's empty inventory ("nothing here yet") versus Marcus's empty inventory post-trigger ("Sarah didn't list any accounts — let's discover them") — same component, different mode. How does the design system express that without two components?
10. **Validator state in family graph:** when a user looks at their family-graph tab, validators are visually distinct from non-validators. How? Pill? Border? Annotation? Don't make it look like ranking.
11. **Persona shift in the same product:** Sarah-mode (planning) and Marcus-mode (executing) are the same UI in different moods. Does the entire color/typography system shift, or just the messaging? Recommendation: same system, microcopy and icon density change.
12. **DFY upsell placement:** where does the \$300 Done-For-You offer surface? Banner? Dedicated card? Settings page? It must feel like an offer, never a prompt. What about post-trigger when the executor is overwhelmed?

---

## 13. Deliverables From Designer

| # | Deliverable | Format | Timing |
|---|---|---|---|
| 1 | Wireframes for 19 v0 priority screens | Figma | Week 1–2 |
| 2 | High-fidelity mockups for the 5 priority screens | Figma | Week 2–3 |
| 3 | Component library matching shadcn primitives | Figma library | Week 1–4 (parallel) |
| 4 | Design tokens (colors, typography, spacing, radius) translatable to Tailwind config | JSON / Figma variables | Week 2 |
| 5 | Copy strings for top 20 user-facing messages | Markdown or Notion | Week 3 |
| 6 | Brand guidelines doc (1–2 pages) | PDF | Week 2 |
| 7 | Empty / error / success / loading states for each priority screen | Figma | Week 2–3 |
| 8 | Mobile + desktop specs for each priority screen | Figma | Week 1–3 |
| 9 | Accessibility annotations (focus order, ARIA labels, screen-reader copy) | Figma comments | Week 3 |
| 10 | Motion specs (the Cradle-to-Grave Life Clock, transitions, micro-interactions) | Lottie or Figma + descriptions | Week 4 |

---

## 14. Constraints + Non-Negotiables

- **Existing tech stack** — Next.js 13.5 + Tailwind + Radix + shadcn + framer-motion + Lucide. Designer must produce work that translates cleanly. Not a Figma-fantasy that engineering can't ship.
- **Blockchain is invisible.** Never mention it. Never imply it visually. The "your wishes survive 50 years" claim is communicated without crypto language.
- **Hostile-family path is a real UI scenario.** The objection-window flow must work when Sarah's brother is suspicious of Marcus.
- **Free trigger always.** No paywalls in the bereaved-family / executor flow. Pricing UI must respect this rule.
- **Cradle-to-Grave Life Clock stays.** It's an existing feature and the conversion CTA. Designer integrates gracefully — does not redesign it from scratch unless requested.
- **No funeral imagery anywhere.** Repeated for emphasis.
- **The product is for 45–65-year-olds with assets.** Not for 25-year-olds. Not for 85-year-olds in hospice. Design choices that serve the middle-aged user.
- **The product is web-first responsive.** No native app design in v0–v1.
- **Augment, do not replace.** The Lineage-App codebase has many existing surfaces (familyTree, profile, dashboard, cradle-to-grave-popup). The designer's first instinct should be to remix these, not redraw them.

---

## 15. Timeline Expectations + Engagement Model

| Milestone | Timing |
|---|---|
| **Kickoff + brief review** | Week 0 |
| **Brand directional explorations (3 directions)** | End of week 1 |
| **Component library v1** | End of week 2 |
| **Wireframes for v0 priority screens (#1–19)** | End of week 2 |
| **High-fidelity mockups for the 5 priority screens** | End of week 3 |
| **All v0 alpha screens delivered** | End of week 4 |
| **Polish + handoff** | Week 4–5 |

**Engagement model:** project-based, not hourly. Fixed scope = "v0 alpha design package as defined above." Hourly extension after v0 ships (~10 hrs/week for v0.5 work).

**Engineering availability:** weekly review call to flag implementation friction early. Designer is welcome to attend an engineering standup if helpful.

**Tools:** Figma (primary), shadcn/ui as the component primitive reference, Lucide for icons, Loom for async walkthroughs.

---

*This document is a living brief. The locked architectural decisions in [MVP-SPEC.md](MVP-SPEC.md) are non-negotiable; the design directions in this doc are the designer's to interpret, push back on, and improve. The hardest creative call is in §1 (protection-not-acceptance framing); the most-used component is the AccountInventoryCard; the most emotionally important screen is the Trigger Landing.*
