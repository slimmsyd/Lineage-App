# Workstream 3: Posthumous Trigger Mechanics

**Generated:** 2026-05-08 | **Scope:** how Kinnected knows the user died, and how the unlock mechanism stays safe under hostile family conditions (the W1 killer test case).

---

## 1. Executive Summary

- **Ship a hybrid trigger in v1:** *Digital Executor activation + N-of-M family confirmation (≥2 of 3 by default) + 14-day objection window + Kinnected ops review of certified death certificate.* This is one quarter of work, defensible to a skeptic, and survives the hostile-family path.
- **The legal moat is RUFADAA Tier 1.** Kinnected positioned as an "online tool" overrides wills, trusts, and platform Terms of Service — that's a deliberate product decision, not an accident. Build the in-app authorization flow to satisfy RUFADAA's online-tool definition. ([Kitces / Trust & Will summary](https://trustandwill.com/learn/what-is-rufadaa))
- **Reuse `MultiSigLineage.sol` directly.** The N-of-M validator pattern already in the codebase becomes the family-confirmation gate. The contract change is one new function (`initiateDeathTrigger(bytes32 vaultId)`) that writes a pending-state event the existing validator flow can sign.
- **Do NOT build SSA Death Master File (DMF) integration in v1.** Costs ~\$3,200/year in certification + ops, has a 3-year embargo for the affordable tier, and doesn't cover the deaths we'd actually be triggered on (recently bereaved families). It's a future fraud-detection signal, not a primary trigger.
- **Defer pure dead-man's switches (Sarcophagus-style).** Powerful for crypto-natives but UX-hostile for the Kinnected target user. Keep as opt-in for advanced users in v2; never as the default mechanism.

---

## 2. How Competitors Actually Trigger

| Product | Mechanism | Verification | Time-to-unlock | Hostile-family handling |
|---|---|---|---|---|
| **Apple Legacy Contact** ([102631](https://support.apple.com/en-us/102631)) | Pre-designated contacts + access key (out-of-band) | Death certificate (or family certificate in Japan) + access key | "Internal review" — no published SLA | None addressed. *"Any one of them can individually make decisions about your account data after your death, including permanently deleting it"* — first contact to act wins. |
| **Google Inactive Account Manager** ([3036546](https://support.google.com/accounts/answer/3036546)) | **Inactivity timer** — only major auto-trigger in market | Up to 10 contacts; phone-number verification on contact | Inactivity threshold (user-set) → notification → grace → access | Contact phone verification prevents anonymous claim; doesn't model conflict between contacts. Default if no plan: 2-year inactivity → deletion. |
| **Facebook / Meta Memorialization** ([Meta Transparency Center](https://transparency.meta.com/policies/community-standards/memorialization/)) | Memorialize: anyone with proof of death. Delete: immediate family with legal authority. | Memorialize: obituary OR death certificate. Delete: death cert + Power of Attorney / Will / Estate Letter | Hours-days for memorialize; days-weeks for delete | Disputes between Legacy Contact and family resolved by Facebook ops review. Legacy Contact CANNOT log in, read messages, or post. |
| **Trust & Will / GoodTrust / Clocr** | Designated digital executor flow; the executor logs in post-loss with provided credentials | Death certificate upload + ID verification of executor; staff review | Days-weeks per W2 product docs | Disputes default to whatever the user's will / trust says — RUFADAA Tier 2 |
| **Empathy** | Family-activated. *No pre-mortem trigger* — the family logs in fresh post-loss as themselves, not as the deceased. | Care specialist verifies relationship + death | Hours; bundled into insurance claim flow | Empathy is post-loss B2B2C — they don't deal with the trigger; they deal with the aftermath. |
| **Sarcophagus** ([docs.sarcophagus.io](https://docs.sarcophagus.io)) | On-chain time-based "resurrection time"; user must re-sign before deadline | Pure cryptographic — no death verification | Whatever the user sets | None — failure modes include lost recipient pubkey (data unrecoverable) and false trigger if user is incapacitated, not dead. |

**The pattern:** every D2C tool that has an actual trigger uses **manual verification (death certificate + staff review)**. Google is the lone exception with inactivity-based automation — and even Google's automation is generous (multi-month threshold + grace period + notification). Crypto dead-man's switches exist but are hobbyist-grade.

---

## 3. Death Verification Source Landscape

| Source | Coverage | Latency | Cost | API? | Reliability for trigger |
|---|---|---|---|---|---|
| **Certified death certificate (uploaded)** | Universal — issued by every county vital records office | 1–14 days post-death | Free to verify | Manual review | High when certified copy + state seal verified |
| **SSA Limited Access DMF (LADMF)** ([NTIS](https://classic.ntis.gov/products/ssa-dmf/)) | Only deaths reported to SSA via funeral homes for benefit termination — historically misses ~50% of deaths in the year of death | Months (delivered weekly/monthly via NTIS) | **\$2,930/yr cert + \$247/3yr safeguards + \$268 firewall fee** ([NTIS LADMF](https://ladmf.ntis.gov/)) | Bulk file only | Low for *recent* deaths; medium for retrospective fraud-detection |
| **SSA Public DMF** | Same as LADMF after 3-year embargo | 3-year delay | Lower / public | Bulk file | Useless for trigger; useful for old-account cleanup |
| **State vital records APIs** | Source of truth — deaths are recorded *by* states | Days–weeks | Per-record fee, varies (\$10–\$50) | Rare; mostly fax/mail still | Highest accuracy, lowest accessibility. No unified API. |
| **LexisNexis / TLOxp** | Aggregates DMF + obituary scrapes + credit-bureau deceased flags | Days to weeks | Enterprise (\$\$\$); requires permissible-purpose | Yes (REST) | Medium — better than DMF alone, costs are real |
| **USPS NCOA "Deceased" flag** | Mail forwarders flag dead recipients | Months | NCOA license (\$\$) | Bulk file | Low; lagging indicator |
| **Funeral home network attestation (NFDA, SCI, Dignity Memorial)** | Universal-in-theory; no public API exists today | Hours–days | Partner deal required | None public | Highest authority, zero infrastructure today |
| **Obituary scrapes (Legacy.com, newspaper feeds)** | Partial — many deaths never get an obit | Days | Free (scrape) or commercial feed | Yes | Medium; useful as a *signal* not a proof |

**v1 takeaway:** rely on **manual death certificate review by Kinnected ops**. It's slower than automation but accurate, defensible, and matches what every D2C competitor does. Layer LADMF as a *cross-check* in v2 once volume justifies the \$3K/yr cost.

---

## 4. Legal Landscape Brief

**RUFADAA** (Revised Uniform Fiduciary Access to Digital Assets Act) is the operative US law. As of 2026, **47 states have enacted it** ([Trust & Will](https://trustandwill.com/learn/what-is-rufadaa)) — effectively universal coverage. The act creates a strict three-tier hierarchy:

1. **Tier 1 — Online Tool:** instructions a user provides *inside the digital service itself* (Google Inactive Account Manager, Facebook Legacy Contact, Apple Legacy Contact). **Tier 1 overrides everything below it, including the user's will and the platform's Terms of Service.**
2. **Tier 2 — Will / Trust / POA:** if no online tool was used, courts look to estate-planning documents that explicitly grant the fiduciary digital-asset access.
3. **Tier 3 — Default:** the platform's ToS, which historically denied all third-party access.

**This is the legal moat for Kinnected.** Building a RUFADAA-compliant in-app authorization flow turns Kinnected into a Tier 1 online tool. The user's pre-mortem authorization in the app overrides anything in their will and binds the platform to honor the digital executor's access — a substantially stronger legal position than a vault product that just hosts wishes.

**ECPA / SCA carve-out (the gotcha):** Federal Stored Communications Act restricts disclosure of *content of electronic communications* (emails, DMs, chat) even with RUFADAA. Fiduciaries can get **metadata** (account existence, last access, contact lists) freely; **content** requires the *user's specific in-life consent in the online tool*. ([dglegacy.com](https://www.dglegacy.com/what-is-rufadaa/)) Kinnected's authorization UI must include an explicit "yes, I consent to my digital executor reading my messages content under SCA" toggle, distinct from generic vault access. Failing to capture this is a category of risk we can avoid for free.

**Power of attorney does NOT survive death** ([Wikipedia: Power of attorney](https://en.wikipedia.org/wiki/Power_of_attorney)). Both standard and durable POA terminate at the grantor's death; estate administration becomes the executor's responsibility. The W1 "21-year-old POA" scenario was about a *pre-death* POA still being valid against a hostile spouse — different problem. **Kinnected's digital executor authority must therefore flow from the will (RUFADAA Tier 2) or the in-app online tool (Tier 1), never a POA.**

**State variation:** all 47 RUFADAA states implement the same three-tier hierarchy, but state probate codes vary on the digital executor's standing in court (some require petition; some allow direct access). For v1, we ship for the 47-state baseline; multi-state nuances are a v2 concern.

**Privacy:** HIPAA covers protected health information — not directly relevant unless Kinnected stores medical records (we shouldn't). GDPR matters only if EU users — defer until we have a real European user. CCPA / state privacy laws all have post-mortem carve-outs for fiduciary access.

**Honest disclaimers:** We're not lawyers. Section 9 lists the questions a real Kinnected lawyer must answer before launch.

---

## 5. Trigger Mechanism Scoring Matrix

Score each 0 (worst) – 3 (best). Justifications brief.

| Mechanism | Legal defensibility | Abuse resistance | TPR (true positive) | FPR (false positive) | Time happy path | Time hostile path | Dev cost | Ops cost |
|---|---|---|---|---|---|---|---|---|
| **Manual executor + death cert** | 3 (RUFADAA Tier 1) | 2 (cert can be forged but rare) | 3 | 3 (forgery is rare) | 2 (days) | 1 (executor may stall) | 3 (low) | 1 (staff review per case) |
| **N-of-M family multi-sig** | 3 | 3 (M-1 collusion needed) | 2 (family must coordinate) | 3 | 1 (family must coordinate) | 0 (hostile family blocks) | 2 (reuse contract) | 3 (no ops touch) |
| **Inactivity trigger (Google-style)** | 2 (Tier 1 if structured) | 2 (long timer prevents abuse) | 1 (slow — months) | 1 (false-pos risk: jail, coma, sabbatical) | 0 (months wait) | 0 (still months) | 2 | 3 |
| **SSA DMF / LADMF poll** | 3 | 3 (govt source) | 1 (~50% miss rate first year) | 3 (very few false-pos) | 1 (months) | 1 | 1 (\$3K/yr + ETL) | 2 |
| **State registry pull** | 3 | 3 | 3 | 3 | 1 (days–weeks) | 1 | 0 (no API; per-state mail) | 0 (manual) |
| **Funeral home attestation** | 3 | 3 | 3 (if integrated) | 3 | 3 (hours) | 2 (FH may not know dispute) | 0 (no integration today) | 1 (relationship cost) |
| **Crypto dead-man's switch (Sarcophagus)** | 1 (Tier 1 if framed; legal novelty) | 2 (cryptographic but no death proof) | 1 (binary; no signal) | 0 (false-pos high if user incapacitated) | 0 (waits for resurrection time) | 2 (immune to family) | 1 (real crypto work) | 3 |
| **Hybrid: executor + N-of-M + objection window + ops review** | **3** | **3** | **3** | **3** | **2 (days)** | **2 (objection resolves)** | **2** | **2** |

The **hybrid** column is the sum of the best parts of the manual-executor and N-of-M rows, with the addition of an *objection window* that closes the hostile-family loophole. It dominates every individual mechanism. It is the v1 recommendation.

---

## 6. Abuse Vector Analysis

| Attack | Mechanism that defends |
|---|---|
| **Premature trigger — family forges death certificate** | 14-day objection window + Kinnected ops checks state seal & calls issuing county vital records to verify (random sampling, plus mandatory for any objection-flagged cert). Hard to forge a state seal under scrutiny. |
| **Premature trigger — family colludes on multi-sig** | Multi-sig is *only one half* of the trigger. Death certificate + ops review must also pass. Even if 2-of-3 family members collude, the cert verification holds the line. |
| **Locked-out attack — hostile family refuses to validate** | Designated Digital Executor is **independent of multi-sig** in v1. Executor activation alone (with cert + ops review) unlocks the read-only memorial layer; multi-sig is only required for *asset-distribution* actions (heirloom claims, etc.). Hostile family cannot block the executor's read access. |
| **Drift attack — 20-year-old executor designation is now divorced/dead** | Kinnected sends an **annual check-in email** to the user asking *"Is [Executor Name] still your digital executor?"* — single click to confirm, two-clicks to update. Skipping the check for 18 months suspends the designation pending re-confirmation. Same pattern Google uses for IAM (verification reminders). |
| **Race-to-claim — one sibling triggers, drains assets before others know** | Trigger event **fans out an immediate notification** to all designated family-graph members, not just the executor. Plus: Kinnected stores *records* and *instructions*; it does not custody money. The "asset" is the documented inventory + access guidance, not actual funds. The race-to-claim attack defends against itself by Kinnected being a *plan*, not a *vault for cash*. |
| **Unintended trigger — user is alive but inactive (jail, coma, sabbatical)** | Death certificate is the gating proof — no inactivity-only trigger in v1. Ops reviewer sees the cert before unlock. Coma case requires durable POA (separate legal track), not Kinnected. |
| **Forgotten account — user dies, no one knew about Kinnected, vault never unlocks** | Annual check-in email reminds the user to **share Kinnected's existence with their executor** (not the contents — the existence). Empty-promise problem; mitigated but not solved. We deliberately accept this risk for v1; vault contents persist on Arweave indefinitely so late discovery still works. |

The killer test: **can a hostile family lock the rightful executor out, or trigger the vault prematurely?** With the hybrid mechanism, no. The executor's read access flows from the death certificate and ops review independent of multi-sig. The objection window catches premature triggers. Multi-sig only gates the *advanced* asset-claim actions where collusion is contained because content/instructions are already disclosed.

---

## 7. Recommended v1 Architecture

### Pre-mortem authoring (user setup, ~10 minutes)

1. **Designate Digital Executor** (1 person, must accept invite via email). Distinct from will-named executor — this person specifically gets vault read access. Annual re-confirmation required.
2. **Designate 3 family validators** (default N-of-M = 2-of-3) for *advanced* actions — heirloom claim approvals, account-closure execution, posthumous-message release. Reuses `MultiSigLineage.sol` validator role.
3. **Sign RUFADAA online-tool authorization** in-app — explicit checkboxes covering (a) general digital-asset access, (b) content-of-communications consent (SCA waiver), (c) authority to instruct platforms (Google/Apple/Facebook) on user's behalf.
4. **(Optional) Provide a backup-trigger family member** who can initiate the trigger if the Digital Executor is unreachable.

### Happy-path sequence diagram

```
USER (alive)                    KINNECTED                   EXECUTOR              FAMILY VALIDATORS              OPS
  |                                |                           |                         |                          |
  |--pre-mortem setup------------->|                           |                         |                          |
  |   (executor, validators,       |                           |                         |                          |
  |    RUFADAA consent)            |                           |                         |                          |
  |                                |                           |                         |                          |
  | (user dies)                    |                           |                         |                          |
  |                                |                           |                         |                          |
  |                                |<----login + claim trigger-|                         |                          |
  |                                |---upload death cert------>|                         |                          |
  |                                |---fan-out notification--->|                         |                          |
  |                                |   (all family members)    |                         |                          |
  |                                |---queue ops review----------------------------------------------------------->|
  |                                |                           |                         |                          |
  |                                |                           |       <----14-day objection window---->            |
  |                                |                           |                         |                          |
  |                                |<----review cert (state seal, vital records cross-check)-----------------------|
  |                                |---unlock READ-ONLY vault------------>|              |                          |
  |                                |   (executor sees wishes,             |              |                          |
  |                                |    inventory, playbook)              |              |                          |
  |                                |                                      |              |                          |
  |                                |<----claim heirloom (advanced action)-|              |                          |
  |                                |---require N-of-M sign-off--------------------------->|                         |
  |                                |<----2-of-3 sign-----------------------|              |                          |
  |                                |---unlock heirloom claim------------->|              |                          |
```

### Hostile-family path

```
USER (alive)                    KINNECTED                   EXECUTOR              HOSTILE FAMILY                 OPS
  |--setup-as-above-------------->|                           |                         |                          |
  | (user dies)                   |                           |                         |                          |
  |                               |<----executor logs in------|                         |                          |
  |                               |<----uploads cert----------|                         |                          |
  |                               |---notify all family------>|---hostile family hears--|                          |
  |                               |                           |                         |                          |
  |                               |          <----hostile family files objection---->   |                          |
  |                               |---escalate to ops--------------------------------------->                      |
  |                               |---ops requests evidence (alt cert, court letter, etc.)->                       |
  |                               |---resolve in favor of executor (cert is genuine; objection lacks standing)     |
  |                               |---unlock vault----------->|                         |                          |
  |                               |                           |                         |                          |
  |                               |          (hostile family cannot block read access — they CAN block         |
  |                               |          asset-claim actions by refusing to sign multi-sig, but those     |
  |                               |          contents are now visible to the executor anyway)                  |
```

The crucial property: **read access for the Digital Executor does NOT require validator sign-off.** This is intentional. The vault's whole point is *the user's instructions reaching the right person*. Asset-claim actions (heirloom transfers, etc.) DO require sign-off — but by that point the instructions have already been delivered, neutering the worst-case lock-out.

### Required user setup

- 5 minutes: designate Digital Executor (email invite)
- 3 minutes: designate 3 family validators
- 2 minutes: RUFADAA consent screen with the three explicit checkboxes
- Annual: re-confirm executor + validators (one-click email)

### Ops capacity per trigger event

- **First-pass review:** 15-20 minutes per case (cert authenticity + state-seal verification + cross-check against issuing county). Handled by Kinnected support staff trained on death-cert verification (not lawyers).
- **Objection escalation:** 1-2 hours per disputed case, including evidence collection and resolution communication. Probably 5-10% of cases.
- **At 100 trigger events/month:** ~30 hours/month of ops time = 0.2 FTE. Affordable.
- **At 1,000 trigger events/month:** ~300 hours/month = 1.8 FTE. Time to layer in LADMF as cross-check.

### Edge-case decision tree

```
Is the death cert state-sealed and verifiable?
├── YES
│   ├── Any objections filed within 14 days?
│   │   ├── YES → escalate to ops; resolve based on evidence
│   │   └── NO  → unlock at day 15
│   └── (Path)
└── NO
    ├── Is alternate proof available (obit + ID + death-bed photo)?
    │   ├── YES → 30-day extended review + executor must provide additional evidence
    │   └── NO  → reject; refund any concierge fees
```

### Reuses of existing Lineage-App infra

- **`smart-contracts/contracts/MultiSigLineage.sol`** → N-of-M validator gate for advanced actions. Add one function: `initiateDeathTrigger(bytes32 vaultId, address[] calldata validators)`.
- **`frontend/app/api/models/Workspace.ts`** → extend `members[].role` enum with `digital_executor` and `family_validator`.
- **`frontend/app/api/lib/authOptions.ts`** → add post-loss session class that scopes the executor's access to read-only vault routes; no PII writes.
- **NextAuth + nodemailer** → fan-out trigger notifications + objection-window emails.
- **Pinata + Arweave pipeline** → store certified death cert + RUFADAA consent record (immutable + tamper-evident).
- **Cradle-to-Grave Life Clock** → repurpose as the conversion CTA for the executor-designation flow ("You have 4,200 days. Spend 10 minutes setting up your Digital Executor.").

New components needed (small):
- `frontend/app/api/models/DigitalExecutor.ts` (model)
- `frontend/app/api/models/DeathTrigger.ts` (state machine: pending_cert → review → objection_window → unlocked / rejected)
- `frontend/app/executor-onboarding/` (the one-screen consent + RUFADAA flow)
- Ops review console (internal admin route, not user-facing)

---

## 8. What to Defer to v2

| Mechanism | Why deferred |
|---|---|
| **SSA LADMF integration** | \$3,200+/yr fixed cost, ~50% miss rate in first year of death; not worth it under 1K trigger events/month |
| **State registry direct pulls** | No unified API; 50 different processes; pure ops cost with no scale leverage |
| **Funeral home network partnerships** | Highest-quality signal but requires NFDA / SCI relationship — sales motion, not engineering |
| **Inactivity-only trigger** | False-positive risk too high (jail, coma, sabbatical). Use as a *signal* in v2 to nudge users to refresh their plan, not as a primary trigger. |
| **Pure crypto dead-man's switch (Sarcophagus-style)** | Powerful for crypto-natives; alienating for the bereaved-family target user. v2 opt-in for advanced users only. |
| **Multi-state checklist generation in real time** | Start with one state's death-cert verification; layer states as users surface there. |
| **EU GDPR compliance** | Defer until first European user; no infrastructure exists today |
| **Automated executor identity verification (KYC-style)** | Out-of-band email verification + phone is enough for v1 trust; full ID verification adds friction |

---

## 9. Open Questions for Legal Review

A Kinnected lawyer must answer these before launch. None are blockers; all are non-negotiable.

1. **RUFADAA online-tool definition compliance.** What specific UX elements (consent language, distinct-from-ToS positioning, version history) does our jurisdiction's RUFADAA implementation require for Kinnected to qualify as a Tier 1 online tool? Is there reported case law where an app claimed Tier 1 status and was demoted by a court?
2. **SCA / ECPA content carve-out.** Is our explicit in-app checkbox sufficient consent to disclose content of communications under 18 U.S.C. § 2702? Or does it require notarization?
3. **Liability allocation.** If we wrongly unlock a vault because we accepted a forged death cert, what's our liability? E&O insurance need? Disclaimer language?
4. **Executor authority across state lines.** If the user dies in California but their executor lives in Florida, whose state probate rules govern Kinnected's release decision? Is there a venue-selection clause we should include in the consent?
5. **Cross-border (Canada/UK/EU) users.** What additional steps are required for non-US users to qualify under their local digital-asset laws?
6. **Minors and dependents.** If a beneficiary is a minor, does the vault unlock to a guardian? Who decides — court or executor?
7. **Annual re-confirmation legal weight.** Does a user's annual click-through "yes my executor is still X" extend the original RUFADAA authorization, or is each click a fresh authorization? Affects how we surface stale designations.
8. **Death cert verification standard.** Is there a published standard (e.g. NAPHSIS) for what constitutes valid verification of a state-issued death certificate? What's the minimum we must do to be reasonable?
9. **Ops staff scope.** What licensing (notary? CDP? something else?) does our ops review team need to hold to legally make these determinations in court-defensible form?
10. **Data retention post-trigger.** RUFADAA grants access to the executor; how long must we preserve the underlying records, and when can we delete them?

---

*Sources cited inline. All accessed 2026-05-08.*
