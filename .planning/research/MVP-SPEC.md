# Kinnected MVP Specification

**Generated:** 2026-05-08 | **Status:** Engineering-ready, pending legal review
**Pivot from:** Lineage-App (Polygon + memory-NFT vault)
**Synthesizes:** [W1 pain points](01-pain-points.md) · [W2 competitor matrix](02-competitor-matrix.md) · [W3 trigger architecture](03-posthumous-trigger-options.md)

---

## 1. Vision + Thesis

**Kinnected protects families from the 325-hour post-loss paperwork hell** — with N-of-M validator anti-fraud, a Digital Executor flow, and 50-year-survivable wishes. Memories accrue as a byproduct of doing the work.

**Headline pitch:**
> *"You have 4,200 days. Spend 30 minutes making sure your kids don't spend 325 hours on the phone — and don't get sued by your siblings."*

### What it is

A consumer SaaS for end-of-life planning that combines:

- **Closure-inventory + practical playbook** (the headline differentiator) — every account, every subscription, every credential, every beneficiary, mapped pre-mortem, with a one-click executable post-loss closure flow keyed to the user's state
- **Final wishes vault** (text + audio + video) — with cryptographic anchoring on Solana + Arweave so it's authoritative in 2068, not just 2026
- **Family graph + multi-sig anti-fraud** — N-of-M family validators must agree to release assets, preventing the W1-documented siblings/ex-spouses/trustees fraud patterns
- **Memory archive** as the natural exhaust of the planning work — every photo, voice memo, beneficiary designation, life event automatically becomes the most complete memorial any family will ever have, without the user ever having "made a memorial"

### Who it's for

- **Primary:** US adults 45–65 with assets, dependents, and either a complicated family structure (blended, estranged, hostile-in-law potential) or a desire to spare their kids the 13-month estate-settlement nightmare
- **Secondary:** Adult children helping aging parents (50+ taking over for 75+)
- **Not for:** Crypto-native power users (we're invisible-blockchain). Pure document-vault customers (use Everplans). Pure legal-doc customers (use Trust & Will — we can integrate later).

### Why it exists (the wedge)

Per [W2](02-competitor-matrix.md): pre-mortem and post-mortem are still mostly separate companies. **Empathy** owns post-loss bereavement (1 in 5 US life-insurance claims) but their pre-loss LifeVault is a doc dump. **Trust & Will** owns legal docs but has no family graph. **Cake** built the canonical EOL checklist and got absorbed. **Lantern** is being decommissioned 2025-09-01.

Kinnected wins by being the only product where **a user-while-alive builds a family graph + media archive + final wishes + closure inventory in one place, then becomes the system the family logs into after they die** — and where the on-chain layer does load-bearing work for the *50-year delivery window* that no centralized SaaS can promise.

### Why blockchain (the timeline thesis)

Death-planning has a **30–50 year delivery window** between authoring and execution. In that span, most SaaS companies will die or pivot. **Polygon → Solana** because Solana's cost-per-tx (~$0.00025), Squads multi-sig program, and Bubblegum compressed NFTs match a "many small writes, decades-long horizon" workload. Arweave holds the actual content; Solana is the consensus layer for the multi-sig + audit trail. The user never sees a wallet UI — Privy embedded keypair lives in a TEE behind their email signup.

The marketing line is **not** "we're on-chain." It's:
> *"Your wishes are still authoritative in 50 years — guaranteed by physics, not by us."*

---

## 2. Personas

### Persona 1 — Primary user (Sarah, 52)

**Profile:** 52, married, two kids (18 + 22), $850K net worth (mostly home + 401k), works in marketing. Tech-comfortable: 1Password user, Google Workspace, has tried Notion. Not crypto-native — knows what Bitcoin is, doesn't own any.

**Goals:** make sure her kids don't drown in paperwork; prevent her brother (the executor of their mother's estate, currently being sued by their other siblings) from ever happening to her family; document where everything is so her husband isn't blindsided.

**Pain:** has been "meaning to" for 5 years. Trust & Will quoted her $159 for the will but doing nothing about *which subscriptions to cancel* or *which life-insurance policies exist where*. Doesn't trust funeral homes' pre-need products (sales motion, not user-owned).

**UX expectations:** email signup, no wallet to install, can finish initial setup in under 30 minutes, can come back monthly to add things. Explains things to her like she's not stupid but doesn't bury her in jargon.

### Persona 2 — Digital Executor (Marcus, 49)

**Profile:** Sarah's husband. Designated executor in her will and on Kinnected. Less tech-engaged than Sarah (uses what she sets up). Will be the person logging in *the day after she dies*.

**Goals:** know what to do; not be blindsided; avoid being sued by the kids' guardians or her sister; pay for the funeral without raiding his own retirement.

**Pain:** doesn't know which accounts exist; doesn't know her email password; doesn't know where the will is filed; will be in active grief while doing all of this.

**UX expectations:** the executor flow must be operational by someone who hasn't been in the app before. Email-based onboarding from scratch. Big buttons. State-specific guidance. Phone support via DFY upgrade.

### Persona 3 — Family Validators (3 people)

**Profile:** Sarah's adult kids + her sister. Have Kinnected accounts (free), are listed as 2-of-3 validators, can co-sign recovery and asset-release actions.

**Goals:** confirm Sarah's wishes are honored; protect each other from fraud; keep the family relationships intact through the process.

**Pain:** won't open the app in normal times; need to be reachable via email *years* after they signed up; need a clear UI when they're in the middle of grief.

**UX expectations:** dormant for years, then activated by email — must be reachable on the first try. One-click sign affirmations. Cannot require remembering Kinnected exists.

### Persona 4 — Bereaved family at trigger time

**Profile:** Marcus + the kids + Sarah's sister + an estranged sibling who heard about the death and is suspicious.

**Goals:** access Sarah's wishes; figure out funeral; close 30+ accounts; settle the estate without family war.

**Pain:** acute grief; phone-call exhaustion; competing claims; legal complexity; deadline pressure (cremation in days, taxes in months).

**UX expectations:** the trigger flow must hold up under hostile-family conditions. Read access to Sarah's wishes happens *before* asset-release multi-sig because W3 confirmed: the worst-case lockout is hostile family blocking the executor from even *seeing* what Sarah wanted.

---

## 3. Core User Flows

### 3.1 First-time onboarding (Sarah signs up)

```
SARAH                    KINNECTED                 PRIVY              SQUADS              EMAIL
  |                          |                       |                   |                   |
  |--lands on /-------------->|                       |                   |                   |
  |<--Cradle-to-Grave Life Clock animates "4,200 days left"               |                   |
  |--clicks "Protect my family"->|                    |                   |                   |
  |--enters birthday + email---->|                    |                   |                   |
  |                          |--magic-link-->|        |                   |
  |<--magic link in email----|                       |                   |                   |
  |--clicks magic link------>|                       |                   |                   |
  |                          |--create wallet------->|                   |                   |
  |                          |<--Solana keypair------|                   |                   |
  |                          |   (in TEE; user sees nothing)             |                   |
  |<--/onboarding step 1: "Who do you trust?"                            |                   |
  |--enters 3 family member emails-->|                |                   |                   |
  |                          |--invite emails---------------------->|    |                   |
  |<--/onboarding step 2: "Show me where you keep things"                |                   |
  |--connects 1Password (Pro) OR types 5 accounts manually-->|           |                   |
  |<--/onboarding step 3: "What do you want?"                            |                   |
  |--records 60-second voice wish-->|                  |                   |                   |
  |                          |--upload to Arweave-->|                    |                   |
  |<--/onboarding step 4: "Who's in charge after you?"                    |                   |
  |--names Marcus as Digital Executor + RUFADAA consent-->|              |                   |
  |                          |--invite Marcus------------------------>|  |                   |
  |<--/onboarding step 5: "Save your recovery code" (one-time display)   |                   |
  |--saves to 1Password------>|                       |                   |                   |
  |<--/dashboard "You're protected. Add more anytime."                    |                   |
  |                          |                       |                   |                   |
  |  [validators receive invites async; accept their own free-tier accounts]                |
```

**Time budget:** 18 minutes for the median user. We measure abandonment per step and tune.

### 3.2 Daily/weekly engagement (Sarah comes back)

```
- New subscription? → /inventory → "Add account" → autofills from 1Password sync
- Big life event (kid graduates, parent dies, divorce)? → /vault → "Life event" → records 90-second video
- Wants to update beneficiaries? → /beneficiaries → drag-and-drop linking to family-graph nodes
- Heirloom photo? → /vault → "Heirloom" → upload + designate beneficiary + chain-of-custody mints to Bubblegum
- Annual: email re-confirms validators + executor are still trusted → one-click yes
```

Each action = a Bubblegum compressed NFT (~$0.00005 each) + a MongoDB row. The user sees a clean Vault tab; the chain layer is invisible.

### 3.3 Recovery flow (Sarah loses her phone + email)

```
SARAH                    KINNECTED                  VALIDATORS         SQUADS
  |                          |                          |                   |
  |--browser: "I lost access"->|                        |                   |
  |<--/recovery → enter email + verify identity         |                   |
  |--proves identity (selfie + gov ID + profile match)->|                   |
  |                          |--notify validators----------->|              |
  |                          |    "Sarah requests recovery; please verify"  |
  |                          |                          |--validate (video |
  |                          |                          |   call w/ Sarah, |
  |                          |                          |   confirm match) |
  |                          |<--2-of-3 sign------------|                   |
  |                          |--rotate Privy key-------|                   |--Squads tx
  |<--new login via new email-|                        |                   |
  |--sets new email + 2FA----|                        |                   |
```

**Fallback:** if validators are unreachable (default-of-life), Sarah uses the printed recovery code from onboarding to authorize a Kinnected-mediated reset (still requires identity proof to ops; we cannot unilaterally reset).

### 3.4 Death trigger — happy path

```
EXECUTOR (Marcus)        KINNECTED                   OPS              VALIDATORS         FAMILY
  |                          |                          |                   |                |
  |  (Sarah dies)             |                          |                   |                |
  |--logs in / claim trigger->|                          |                   |                |
  |--uploads cert.pdf-------->|                          |                   |                |
  |                          |--queue for ops review--->|                   |                |
  |                          |                          |--verify state seal|                |
  |                          |                          |--cross-check vital records         |
  |                          |<--cert authentic---------|                   |                |
  |                          |--notify all family-------|------>|---------->|                |
  |                          |    "14-day objection window opens"           |                |
  |  ... 14 days, no objection ...                                                            |
  |<--vault unlocks READ-ONLY-|                          |                   |                |
  |    (wishes, inventory, playbook, validators are visible to executor)                     |
  |                          |                          |                   |                |
  |--claim heirloom (advanced)->|                       |                   |                |
  |                          |--Squads tx-->|           |                   |                |
  |                          |    require 2-of-3 sign   |                   |                |
  |                          |<--validators co-sign-----|------|---------->|                |
  |                          |--unlock heirloom claim-->|                   |                |
```

### 3.5 Death trigger — hostile family path

```
EXECUTOR                KINNECTED                  OPS                HOSTILE SISTER
  |                          |                          |                       |
  |--uploads cert + activates|                          |                       |
  |                          |--notify all family------>|---------------------->|
  |                          |                          |                       |--files objection
  |                          |<--objection received-----|<----------------------|   "cert is forged"
  |                          |--escalate to ops--------->|                       |
  |                          |<--ops requests evidence (cert provenance)        |
  |--provides issuing county phone + reference          |                       |
  |                          |--ops cross-checks--------|                       |
  |                          |<--cert verified genuine--|                       |
  |                          |--objection dismissed------|---------------------->|
  |                          |    (sister can appeal in court but Kinnected   |
  |                          |     proceeds based on its own determination)    |
  |<--vault unlocks READ-ONLY (executor can read wishes — sister cannot block)
  |                          |                          |                       |
  |  [if sister is one of the validators and refuses to sign asset-claims,    |
  |   the heirlooms stay locked but the wishes are already disclosed —        |
  |   neutering the worst-case lockout]                                       |
```

This is the W3 design's load-bearing property: **read access is decoupled from validator sign-off**. Hostile family can block heirloom *transfers* but cannot block the executor from *seeing* the wishes.

### 3.6 Concierge upgrade (DFY purchase)

```
SARAH                    KINNECTED              STRIPE              OPS
  |                          |                        |                   |
  |--clicks "Done For Me $300"->|                    |                   |
  |                          |--create checkout->|                       |
  |<--Stripe Checkout--------|                        |                   |
  |--pays-------------------->|                        |                   |
  |                          |<--webhook: paid--------|                   |
  |                          |--book Calendly slot----------------------->|
  |<--email: "Your kickoff is Thursday 2pm"          |                   |
  |  (60-min call w/ ops)     |                        |                   |
  |                          |    [ops fills in inventory + wishes +     |
  |                          |     validators + executor with Sarah]     |
  |<--email: "Your vault is set up. Review here:"    |                   |
```

---

## 4. Data Models

All Mongoose schemas in `frontend/app/api/models/`. Solana on-chain state references are stored as pubkeys/signatures only; canonical content lives on Arweave.

### 4.1 `Vault` (new — `frontend/app/api/models/Vault.ts`)

```ts
{
  _id: ObjectId,
  userId: ObjectId,                    // ref User
  workspaceId: ObjectId,               // ref Workspace (the user's family unit)
  status: 'draft' | 'active' | 'triggered' | 'unlocked' | 'archived',
  tier: 'free' | 'pro' | 'lifetime' | 'dfy',
  squadsMultisigPubkey: string,        // the Squads vault for this user (Solana base58)
  arweaveTxId: string | null,          // pointer to canonical wishes (set on first publish)
  privyWalletAddress: string,          // user's embedded Solana pubkey
  rufadaaConsent: {
    accepted: boolean,
    acceptedAt: Date,
    sca_content_consent: boolean,      // explicit ECPA/SCA opt-in (W3 §4)
    version: string,                   // "rufadaa-v1.0"
    arweaveTxId: string                // immutable consent record
  },
  triggerEnabledAt: Date | null,       // null until validators + executor accept
  triggerCompletedAt: Date | null,
  createdAt: Date,
  updatedAt: Date
}
```

### 4.2 `Wishes` (new — `frontend/app/api/models/Wishes.ts`)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  sections: [{
    type: 'text' | 'audio' | 'video',
    label: string,                     // e.g. "Funeral wishes", "Final message to spouse"
    content: string | null,            // markdown for text
    mediaUrl: string | null,           // Pinata gateway URL
    arweaveTxId: string | null,        // immutable copy
    createdAt: Date,
    updatedAt: Date
  }],
  serviceWishes: {
    disposition: 'burial' | 'cremation' | 'donation' | 'undecided',
    religious: string | null,
    music: string[],
    readings: string[],
    dressCode: string | null,
    flowersOrCharity: { mode: 'flowers' | 'charity', charityName?: string }
  },
  finalMessages: [{                    // time-released or trigger-released
    recipientFamilyMemberId: ObjectId,
    mediaType: 'text' | 'audio' | 'video',
    contentRef: string,                // Arweave txId
    releaseAt: 'on_trigger' | 'on_date',
    releaseDate: Date | null
  }],
  lastPublishedToArweaveAt: Date | null
}
```

### 4.3 `AccountInventory` (new — `frontend/app/api/models/AccountInventory.ts`)

The headline differentiator. Pro tier feature.

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  accounts: [{
    _id: ObjectId,
    category: 'bank' | 'credit' | 'subscription' | 'utility' | 'social' |
              'email' | 'employer' | 'pension' | 'insurance' | 'crypto' |
              'health' | 'gov' | 'loyalty' | 'other',
    institution: string,               // "Wells Fargo", "Netflix"
    accountIdentifier: string,         // last 4 of acct, username, etc. — never full PAN
    autoPayAmount: number | null,      // for ranking dollar drag of inaction
    autoPayCadence: 'monthly' | 'annually' | 'one_time' | null,
    closureMethod: {
      type: 'web' | 'phone' | 'mail' | 'in_person' | 'unknown',
      url: string | null,
      phone: string | null,
      requiredDocs: string[]           // e.g. ["death certificate", "letters testamentary"]
    },
    beneficiaryDesignationId: ObjectId | null,  // ref BeneficiaryDesignation
    notes: string,
    importedFrom: '1password' | 'bitwarden' | 'manual' | 'dfy',
    discoveredAt: Date,
    closedAt: Date | null,             // post-trigger only
    closedBy: ObjectId | null          // ref User (executor)
  }],
  importJobs: [{
    source: '1password' | 'bitwarden',
    status: 'queued' | 'running' | 'complete' | 'failed',
    accountsAdded: number,
    runAt: Date
  }]
}
```

### 4.4 `BeneficiaryDesignation` (new)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  assetType: 'account' | 'property' | 'heirloom' | 'wish',
  assetRef: ObjectId,                  // polymorphic ref
  primaryBeneficiaryId: ObjectId,      // ref FamilyRelationship
  contingentBeneficiaryIds: ObjectId[],
  share: number | null,                // percentage if split
  conditions: string | null,           // free text e.g. "if Sarah graduates college"
  requiresMultisigRelease: boolean,    // true for high-value items
  bubblegumAssetId: string | null,     // compressed NFT pointer for chain-of-custody
  createdAt: Date,
  updatedAt: Date
}
```

### 4.5 `Obituary` (new — published as Metaplex Core asset on trigger)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  draftMarkdown: string,               // user-authored or AI-assisted
  photos: ObjectId[],                  // refs MemoryArtifact
  serviceDetails: {                    // populated by family post-trigger
    date: Date | null,
    location: string | null,
    livestreamUrl: string | null
  },
  metaplexCoreAssetPubkey: string | null,  // set on publish (post-trigger)
  publishedAt: Date | null
}
```

### 4.6 `DigitalExecutor` (new)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  designeeUserId: ObjectId | null,     // null until they accept
  designeeEmail: string,
  designeeFullName: string,
  relationship: string,                // "Spouse", "Adult child", "Sibling"
  invitedAt: Date,
  acceptedAt: Date | null,
  rufadaaAcknowledgedAt: Date | null,
  scope: {
    canReadWishes: boolean,            // true (always for executor)
    canTriggerDeath: boolean,          // true
    canRequestAssetRelease: boolean,   // true (subject to multi-sig)
    canEditWishes: boolean             // false in v1
  },
  reConfirmAt: Date,                   // annual re-confirm deadline
  status: 'pending' | 'active' | 'suspended' | 'replaced'
}
```

### 4.7 `FamilyValidator` (new)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  validatorUserId: ObjectId | null,    // null until accept
  validatorEmail: string,
  validatorFullName: string,
  relationship: string,
  squadsMemberPubkey: string | null,   // their Privy pubkey added to the Squads multisig
  invitedAt: Date,
  acceptedAt: Date | null,
  reConfirmAt: Date,
  status: 'pending' | 'active' | 'suspended' | 'removed'
}
```

The Squads multisig itself enforces N-of-M. Default config: 2-of-3 from this list.

### 4.8 `DeathTrigger` (new — state machine)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  initiatedBy: ObjectId,               // ref User (digital executor)
  state: 'pending_cert' | 'ops_review' | 'objection_window' |
         'escalated' | 'unlocked' | 'rejected',
  certUpload: {
    pinataIpfsHash: string,
    arweaveTxId: string,               // immutable copy
    issuingState: string,
    issuingCounty: string,
    decedentDob: Date,
    decedentDod: Date,
    sealVerified: boolean | null,
    countyVerified: boolean | null,
    opsReviewerId: ObjectId | null,
    opsReviewedAt: Date | null,
    opsNotes: string
  },
  notificationFanout: [{
    recipientUserId: ObjectId,
    sentAt: Date,
    channel: 'email' | 'sms'
  }],
  objectionWindow: {
    opensAt: Date,
    closesAt: Date,                    // +14 days
    objections: [{
      filedBy: ObjectId,                // ref User
      filedAt: Date,
      reason: string,
      evidenceRefs: string[],
      resolvedAt: Date | null,
      resolution: 'dismissed' | 'upheld' | null
    }]
  },
  unlockedAt: Date | null,
  arweaveAuditTxId: string | null      // immutable record of trigger event
}
```

### 4.9 `RecoveryRequest` (new — state machine for live-user recovery)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  state: 'pending_identity' | 'awaiting_validators' | 'rotating_key' |
         'completed' | 'rejected',
  identityProof: {
    selfieUrl: string,
    govIdHash: string,                 // hash, not raw image after verification
    verifiedAt: Date | null
  },
  validatorSignOffs: [{
    validatorUserId: ObjectId,
    signedAt: Date,
    method: 'video_call' | 'in_person' | 'declined'
  }],
  squadsRotationTxSig: string | null,
  newPrivyWalletAddress: string | null,
  completedAt: Date | null
}
```

### 4.10 `MemoryArtifact` (new — the byproduct)

```ts
{
  _id: ObjectId,
  vaultId: ObjectId,
  source: 'wish_recording' | 'heirloom_photo' | 'life_event' |
          'inventory_attachment' | 'obituary_photo' | 'other',
  mediaType: 'photo' | 'video' | 'audio' | 'document',
  pinataIpfsHash: string,
  arweaveTxId: string,                 // permanent
  bubblegumAssetId: string,             // compressed NFT pubkey
  caption: string,
  takenAt: Date | null,                // for life-event date
  taggedFamilyMemberIds: ObjectId[],
  visibility: 'private' | 'family' | 'public_after_death',
  createdAt: Date
}
```

### 4.11 Extensions to existing models

| Existing model | Path | Change |
|---|---|---|
| `User` | `frontend/app/api/models/User.ts` | Add `privyId: string`, `embeddedSolanaPubkey: string`, `recoveryCodeHash: string`, `vaultId: ObjectId` |
| `Workspace` | `frontend/app/api/models/Workspace.ts` | Extend `members[].role` enum: add `'digital_executor'`, `'family_validator'`. Add `multisigConfig: { threshold: number, totalMembers: number }` |
| `FamilyRelationship` | `frontend/app/api/models/FamilyRelationship.ts` | Add `isBeneficiary: boolean`, `isExecutor: boolean`, `isValidator: boolean` denormalized flags for fast lookup |
| `Invitation` | `frontend/app/api/models/Invitation.ts` | Add invitation `kind: 'workspace_member' \| 'digital_executor' \| 'family_validator' \| 'beneficiary_only'` |

---

## 5. System Architecture

```
                                 USER (browser)
                                       |
                                       v
+------------------------------------------------------------------------+
|                       Next.js 13.5 App Router                          |
|  /                  /onboarding         /vault         /inventory      |
|  /wishes            /playbook           /executor      /validators     |
|  /trigger           /admin/ops          /familyTree    /dashboard      |
|  /cradle-to-grave   (legacy: hidden)                                   |
+------------------------------------------------------------------------+
   |              |              |              |              |
   v              v              v              v              v
[Privy SDK]  [Solana       [Metaplex     [Squads       [Stripe.js]
             web3.js +      Umi SDK]      SDK]
             wallet
             adapter]
   |              |              |              |              |
   v              v              v              v              v
+------------------------------------------------------------------------+
|                          Backend (Next.js API + FastAPI)               |
|  /api/auth/*         /api/vault/*          /api/inventory/*            |
|  /api/wishes/*       /api/trigger/*        /api/recovery/*             |
|  /api/admin/ops/*    /api/import/1password /api/import/bitwarden       |
|  /api/cradle-to-grave (existing)           /api/playbook/generate      |
|                                                                        |
|  FastAPI: /generate-payment-link  /generate-closure-playbook           |
|           (LangChain/LangGraph agents)                                 |
+------------------------------------------------------------------------+
   |              |              |              |              |
   v              v              v              v              v
[MongoDB]   [Pinata]      [Arweave]      [Solana RPC]   [Stripe]
 - vault     - CDN for      - perm         - Helius       - subs
 - users     memory         storage         devnet         - DFY
 - inventory artifacts      for wishes,     mainnet         charges
 - triggers                 cert,
 - recoveries               consent
```

**Auth recommendation:** **Privy replaces NextAuth as the primary auth layer.** NextAuth's existing routes (`frontend/app/api/auth/*`) are deleted in v0. Privy's React SDK handles email + Google login + embedded wallet creation in one integration. The `User` Mongoose model is keyed by Privy's `did` (decentralized identifier). The existing Google OAuth setup is moved into Privy's config (Privy can wrap Google, Apple, email magic-link).

**Backend extension:** `backend/main.py` (FastAPI) gets a new `/generate-closure-playbook` endpoint that uses LangChain + LangGraph (already installed) to generate state-specific account-closure instructions. The existing Stripe payment-link agent stays untouched. Lambda packaging stays.

**Storage tiers:**
- **MongoDB** — operational state, user profiles, lists, search
- **Pinata IPFS** — CDN-served memory media (photos, videos)
- **Arweave** — permanent layer: every wishes publish, every cert upload, every RUFADAA consent acceptance, every trigger event. These are the records that must survive Kinnected dying.
- **Solana mainnet** — Squads multisig state + Bubblegum compressed NFT tree (chain-of-custody for memories + heirlooms)

**Email/SMS:**
- **nodemailer + SMTP** (existing) for invitations, objection-window notifications, annual re-confirm
- **Twilio** (new dependency) for SMS validator notifications at trigger time (email-only fan-out is too unreliable when the validator is in a foreign airport)

---

## 6. Smart-Contract Architecture

**Goal:** zero custom Anchor programs in v1. Map every smart-contract need to Squads or Metaplex.

| Need | Solution | Custom code? |
|---|---|---|
| N-of-M family validator multisig | **Squads Protocol v4** ([squads.so](https://squads.so), [docs](https://docs.squads.so)) — audited, used by Solana DAOs | No |
| Death-trigger state machine on chain | **Off-chain state in MongoDB + Arweave audit trail.** Squads handles the "vault unlocks on signatures" mechanic; the state machine lives in Kinnected's backend. | No |
| Heirloom chain-of-custody | **Metaplex Core** asset for canonical heirlooms ([developers.metaplex.com/core](https://developers.metaplex.com/core)) | No |
| Memory artifact provenance (every photo) | **Bubblegum compressed NFT** ([developers.metaplex.com/bubblegum](https://developers.metaplex.com/bubblegum)) — fractions of a cent per mint | No |
| Obituary as a published artifact | **Metaplex Core** asset, minted to the family's Squads multisig at trigger | No |
| RUFADAA consent record | **Arweave permanent record + Solana memo program tx** referencing the Arweave txId | No |
| Recovery key rotation | **Squads `member_change` instruction** | No |

**Result:** zero custom Anchor programs in v1. The entire smart-contract surface is third-party audited code. The single biggest engineering win of the Solana pivot.

If a v1.5 use case demands it (e.g. on-chain-verifiable state machine for the trigger), we'll spec a minimal Anchor program at that point. **For v1: nothing.**

---

## 7. UI Surface Map

| Status | Route | Purpose |
|---|---|---|
| ✅ Keep + light edits | `/familyTree` | Visual family graph; no longer the front door, but stays as a "family overview" tab |
| ✅ Keep | `/profile` | User profile |
| ✅ Keep | `/dashboard` | Main authenticated landing |
| ✅ Keep | `/cradle-to-grave-popup` | Conversion CTA (existing) |
| ✏️ Rewrite | `/` (home) | New copy: "You have 4,200 days. Spend 30 minutes…" + Cradle-to-Grave hook + signup CTA |
| ✏️ Rewrite | `/article` | New marketing/SEO content built around closure-pain stories |
| ✏️ Rewrite | `/documentation` | Docs for new product surface |
| 🆕 New | `/onboarding` | 5-step signup wizard (validators → inventory → wishes → executor → recovery code) |
| 🆕 New | `/vault` | The unified Vault tab (collapses `/timeline`, `/recent`, `/starred`, `/trash`) |
| 🆕 New | `/wishes` | Wishes editor (text + audio + video) |
| 🆕 New | `/inventory` | Account inventory + 1Password/Bitwarden import |
| 🆕 New | `/playbook` | State-specific closure playbook (Pro) |
| 🆕 New | `/executor-onboarding` | Standalone flow for designated executors to accept role |
| 🆕 New | `/validators` | Validator management; their accept/decline flow |
| 🆕 New | `/trigger` | Death-trigger initiation flow (executor-only) |
| 🆕 New | `/recovery` | Live-user recovery flow |
| 🆕 New | `/admin/ops` | Internal ops console for cert review (gated) |
| 🆕 New | `/billing` | Stripe-managed Pro / lifetime / DFY upgrades |
| ❌ Cut from nav | `/legacyNFT` | Demoted; route survives for crypto-native power users at `/legacy-mint` (renamed). Most of the 2,421-LOC component becomes dead code; refactor in v1.5. |
| ❌ Delete | `/community-lore` | Replaced with `/obituary` (Metaplex Core asset). |
| ❌ Delete | `/buildingANewWorldOrder` | Old marketing page, off-thesis |
| ❌ Delete | `/memoriesThatLastForGenerations` | Old marketing page, off-thesis |
| ❌ Delete | `/timeline` | Collapses into `/vault` |
| ❌ Delete | `/recent` | Collapses into `/vault` |
| ❌ Delete | `/starred` | Collapses into `/vault` |
| ❌ Delete | `/trash` | Collapses into `/vault` |
| ❌ Delete | `/role-selection` | Replaced by onboarding step 1 + 4 |
| ❌ Delete | `/shared` | Off-thesis |
| ❌ Delete | `/invite` | Replaced by `/validators` and `/executor-onboarding` |

**Net:** ~10 deletions, 11 new routes, 4 rewrites, 4 keeps. UI surface area stays roughly constant; concentration shifts from memory-vault pages to planning-flow pages.

---

## 8. Trigger Ops SOP

**Staffing model:** 1 part-time ops reviewer at v0 (50 alpha users → ~0 trigger events expected). Scale to 0.2 FTE per 100 trigger events/month per [W3 §7](03-posthumous-trigger-options.md). Targeted hire at 500 active vaults.

**Per-event time budget:** 15–20 min first pass; 1–2 hours for objection escalation (~5–10% of cases).

### First-pass review checklist (15-20 min)

1. **Visual seal check** — confirm raised state seal or watermark per state's death certificate format (NAPHSIS reference library).
2. **State seal verification** — match issuing state seal to NAPHSIS template.
3. **County vital records cross-check** — call the issuing county (or use online verification portal where available) to confirm the cert serial number.
4. **Decedent identity match** — DOB, full legal name match against Kinnected user profile.
5. **Death cert format integrity** — check for signs of digital alteration (font inconsistency, layer artifacts in PDF, inconsistent paper fold lines).
6. **RUFADAA Tier 1 confirmation** — verify the user's `rufadaaConsent` was accepted at vault creation (sets our legal posture).
7. **Communication trigger** — fan-out notification to all family members + validators + executor with 14-day objection window.

### Escalation criteria

- Cert fails any visual or seal check
- DOB or name mismatch (>1 character difference)
- Objection filed within 14-day window
- Decedent shows recent activity in account (last login <72 hours before cert date)
- Multiple trigger initiations in <24 hours (suggests fraud attempt)

**Escalation procedure:** lead ops + outside counsel (retained on flat $X/mo basis, TBD in legal review). Pause unlock pending resolution. Communicate transparently with all parties.

### Communication templates

- **Trigger initiated** email/SMS to family: *"We've received notice that [Sarah Smith] has passed. The 14-day review period for her Kinnected vault has begun. If you have concerns, you can file an objection here: [link]. The vault will unlock for the designated executor on [date+14]."*
- **Vault unlocked** email to executor: *"The vault is now available. Review wishes here: [link]. Asset claims that require family co-signing are listed on your dashboard."*
- **Objection received** to executor: *"An objection has been filed. We're reviewing the evidence and will respond within 5 business days."*
- **Objection dismissed** to objector: *"We've reviewed your objection and dismissed it because [reason]. The vault will proceed to unlock. You may contest this in probate court if you believe Kinnected has erred."*

---

## 9. Pricing + Payment Integration

### Stripe products

| Product | Price ID (provision) | Frequency | Features |
|---|---|---|---|
| Free | `kinnected_free` | n/a | Vault, validator setup, 1 trigger, manual ops |
| Pro Annual | `kinnected_pro_annual` | $79/yr recurring | All free + inventory automation + playbook + priority ops |
| Pro Lifetime | `kinnected_pro_lifetime` | $249 one-time | Same as Pro Annual + lifetime access; cap at 1,000 customers |
| DFY | `kinnected_dfy_setup` | $300 one-time | 60-min ops kickoff call + ops fills in vault |

**FastAPI agent flow** (`backend/main.py`): the existing `/generate-payment-link` endpoint takes a tier string and produces a Stripe Checkout URL via LangChain + Stripe Agent Toolkit (already in `requirements.txt`).

### Lifetime tier cap enforcement

- Single source of truth: a `LifetimeCounter` collection in MongoDB with atomic increment
- On Stripe webhook receipt of successful `kinnected_pro_lifetime` charge: increment counter
- Once counter == 1000, dynamically remove the price from the `/billing` page UI and reject Stripe webhooks with a refund
- Counter visible internally on `/admin/ops` dashboard

### Free-tier flag

- `User.tier = 'free' | 'pro' | 'lifetime' | 'dfy'`
- Pro features (inventory automation, playbook, priority ops) check `tier !== 'free'` server-side
- DFY users get `tier = 'dfy'` flag *plus* their underlying Pro tier (DFY is an add-on, not a replacement)

### Upgrade flow

1. User on Free clicks "Upgrade" anywhere (dashboard banner, locked feature)
2. Redirect to `/billing` → Stripe Checkout
3. Stripe webhook → backend updates `User.tier`
4. User re-signs into the app → all Pro features unlock

### Dunning policy

- Pro Annual fails to renew → 30-day grace period with banner ("update payment method")
- After grace: tier downgrades to Free; vault content is preserved; Pro features lock; **the trigger is still free** (per locked decision #10)
- No vault deletion on dunning. Ever.

---

## 10. Migration Plan from Existing Polygon Codebase

Concrete file-by-file actions. Engineering team can grep-and-execute.

### Delete

| Path | Reason |
|---|---|
| `smart-contracts/` (entire dir) | All 4 Solidity contracts replaced by Squads + Metaplex. Archive to `archive/smart-contracts-polygon/` for historical reference, then delete from main branch. |
| `frontend/app_backup/` | Already-known dead duplicate (per CONCERNS.md). |
| `prisma/` | Empty schema, MongoDB is primary. |
| `frontend/app/community-lore/` | Replaced by `/obituary`. |
| `frontend/app/buildingANewWorldOrder/` | Off-thesis marketing. |
| `frontend/app/memoriesThatLastForGenerations/` | Off-thesis marketing. |
| `frontend/app/timeline/`, `/recent/`, `/starred/`, `/trash/` | Collapse to `/vault`. |
| `frontend/app/role-selection/`, `/shared/`, `/invite/` | Replaced. |
| `frontend/app/api/auth/` (NextAuth routes) | Replaced by Privy. |
| `frontend/numberlines.py`, `octaltodecimal.py` | Random Python files in frontend (per CONCERNS.md), unrelated. |
| `lambda_package/` | Move to `backend/lambda/`; current placement is confusing. |

### Replace

| Path | New target |
|---|---|
| `frontend/utils/contract.ts` (ethers.js) | `frontend/utils/solana.ts` (`@solana/web3.js` + Squads SDK + Metaplex Umi) |
| `frontend/contexts/Web3Modal.tsx` | `frontend/contexts/PrivyProvider.tsx` (wraps app in Privy auth + embedded wallet) |
| `frontend/lib/networks.ts` (EVM chains) | `frontend/lib/solana-clusters.ts` (devnet/mainnet via Helius RPC) |
| Wagmi/ethers/viem in `frontend/package.json` | Remove. Add `@privy-io/react-auth`, `@sqds/multisig-sdk`, `@metaplex-foundation/umi`, `@metaplex-foundation/mpl-core`, `@metaplex-foundation/mpl-bubblegum` |

### Modify

| Path | Change |
|---|---|
| `frontend/app/api/models/User.ts` | Add Privy fields (see §4.11) |
| `frontend/app/api/models/Workspace.ts` | Extend role enum (see §4.11) |
| `frontend/app/api/models/FamilyRelationship.ts` | Add denormalized flags (see §4.11) |
| `frontend/app/api/models/Invitation.ts` | Add `kind` enum (see §4.11) |
| `frontend/app/page.tsx` | Rewrite home page copy + Cradle-to-Grave hero |
| `frontend/app/layout.tsx` | Replace NextAuth provider with Privy provider |
| `middleware.ts` | **Fix existing syntax error** (CONCERNS.md) and update for Privy session |
| `frontend/app/api/lib/user-utilis.js` | **Fix broken `query` import** (CONCERNS.md) — these files probably get rewritten anyway |
| `frontend/next.config.js` | Add Privy + Solana domains to allowed image sources |
| `backend/main.py` | Add `/generate-closure-playbook` endpoint; keep `/generate-payment-link` |

### Keep

| Path | Reason |
|---|---|
| `frontend/lib/ardriveUtils.ts` + `lib/arweave/uploadService.ts` | Still the canonical Arweave path. **Replace `execSync` shell calls with `child_process.spawn`** to fix injection (CONCERNS.md). |
| `frontend/lib/dbConnect.ts` | MongoDB connection — works fine. |
| `frontend/app/familyTree/page.tsx` | Demoted from front door but kept as a tab. |
| `frontend/app/legacyNFT/page.tsx` | Hidden from nav, route survives at `/legacy-mint` for crypto-native power users. Refactor or delete in v1.5. |
| `frontend/components/ui/` (shadcn/radix) | All component primitives stay. |
| `frontend/app/api/cradle-to-grave/route.ts` | The hook. Untouched. |
| `frontend/app/api/media/upload/route.ts` | Generalize to handle Vault attachments. |
| `backend/main.py` LangChain agent | Stripe agent still works. |

### Honest cost-of-pivot

- **~1,500–2,500 LOC of Solidity contracts + tests** thrown out (smart-contracts/)
- **~600 LOC of ethers.js integration** in `frontend/utils/contract.ts` thrown out
- **~200 LOC of Wagmi/Web3Modal config** thrown out
- **Polygon Amoy testnet deployment artifacts** abandoned
- **~1–3 weeks of prior dev work** sunk

What we get:
- Zero custom Anchor programs (everything via Squads + Metaplex)
- Better wallet UX (Phantom Embedded via Privy)
- ~1000× cheaper per-tx writes (Solana vs Polygon)
- Compressed NFTs unlock the "every memory is its own provenance record" architecture cheaply
- Less custom contract code to maintain forever

---

## 11. Phase Plan

### v0 — Private Alpha (50 invited users, target: 8 weeks)

**In:**
- Privy auth + embedded Solana wallet (no user-visible wallet UI)
- Onboarding wizard (5 steps): validators → inventory (manual entry only, no 1Password import) → wishes (text only, no audio/video) → executor → recovery code
- Vault dashboard
- `/wishes` text editor
- `/inventory` manual entry (no automation)
- `/validators` accept-decline flow
- `/executor-onboarding` accept flow
- `/trigger` flow (manual ops review)
- `/admin/ops` console (single-user gated)
- Squads multisig integration (2-of-3 default)
- Arweave + Pinata + MongoDB storage tiers
- Cradle-to-Grave Life Clock (existing)
- Stripe Free + Pro Annual ($79/yr) tiers — no lifetime, no DFY yet
- nodemailer email fan-out for invitations + objection window

**Out (defer to v0.5+):**
- 1Password / Bitwarden import
- Audio/video wishes
- AI-generated closure playbook
- Compressed NFT minting for memories
- Public marketing site (alpha is invite-only)
- Lifetime tier
- DFY tier
- SMS notifications

**Success criteria:**
- 50 alpha users complete onboarding (≥80% complete-rate from signup)
- 0 broken triggers in real-world testing (simulated death cert uploads)
- Privy embedded wallet works for >95% of users without seed-phrase recovery
- Median onboarding time <25 min
- Validator + executor invitation acceptance rate >70%

### v0.5 — Public Beta (target: 1,000 users, +12 weeks after v0)

**Add:**
- 1Password import (OAuth-based)
- Bitwarden import (CLI-based)
- Audio/video wishes recording (in-browser, uploads to Pinata + Arweave)
- AI-generated closure playbook (LangChain agent on FastAPI; state-aware for top 5 states: CA, NY, TX, FL, IL)
- Bubblegum compressed NFT minting for every memory artifact (invisible to user)
- Lifetime tier ($249, 1,000-customer cap)
- DFY tier ($300) with Calendly integration
- SMS notifications (Twilio) for trigger fan-out
- Public marketing site rewrite
- SEO content (article series on closure-pain stories)
- Annual re-confirm email cadence
- Recovery flow with validator co-sign

**Success criteria:**
- 1,000 active vaults
- 8% conversion from Free → Pro
- >5% DFY take rate from Pro users (50+ DFY purchases)
- <5% support escalation rate on triggers (real triggers, not simulated)
- Net Promoter Score >40 from Pro users

### v1.0 — General Availability (target: open registration, +12 weeks after v0.5)

**Add:**
- Multi-state closure playbook coverage (all 50 states)
- Heirloom chain-of-custody UI (Metaplex Core)
- Obituary publishing flow
- Final messages with time-released delivery
- Family conflict mediation tooling (escalation playbook in `/admin/ops`)
- Insurance partner referral integration (one launch partner)
- Mobile-optimized flows (still web-first; native apps deferred)

**Out (defer to v1.5+):**
- iOS/Android native apps
- LegacyNFT deletion (still hidden from nav, code stays)
- B2B2C insurer bundling
- Cross-border (Canada/UK/EU) compliance
- KYC-grade executor identity verification
- SSA Limited Access DMF integration
- Funeral home network partnerships

---

## 12. Open Questions for Legal Review

Restated from [W3 §9](03-posthumous-trigger-options.md). All non-blocking; all required before public launch.

1. **RUFADAA online-tool definition compliance.** What specific UX elements (consent language, distinct-from-ToS positioning, version history) does our jurisdiction's RUFADAA implementation require for Kinnected to qualify as a Tier 1 online tool?
2. **SCA / ECPA content carve-out.** Is our explicit in-app checkbox sufficient consent to disclose content of communications under 18 U.S.C. § 2702? Or does it require notarization?
3. **Liability allocation.** If we wrongly unlock a vault because we accepted a forged death cert, what's our liability? E&O insurance need? Disclaimer language?
4. **Executor authority across state lines.** If the user dies in CA but their executor lives in FL, whose state probate rules govern Kinnected's release decision?
5. **Cross-border users.** What additional steps for non-US users to qualify under their local digital-asset laws?
6. **Minors and dependents.** If a beneficiary is a minor, does the vault unlock to a guardian? Who decides — court or executor?
7. **Annual re-confirmation legal weight.** Does annual click-through "yes my executor is still X" extend the original RUFADAA authorization, or is each click a fresh authorization?
8. **Death cert verification standard.** Is there a published standard (e.g. NAPHSIS) for valid verification? What's the minimum we must do to be reasonable?
9. **Ops staff scope.** What licensing (notary? something else?) does our ops team need to legally make these determinations in court-defensible form?
10. **Data retention post-trigger.** RUFADAA grants access to the executor; how long must we preserve the underlying records, and when can we delete them?

**Additional items not in W3 but flagged here:**

11. **Squads Protocol legal status.** We're delegating multi-sig enforcement to a third-party Solana program. What's our liability if Squads has a critical bug or sunsets the program?
12. **Privy as embedded-wallet provider.** What's Kinnected's liability if Privy loses the user's keypair? Indemnification clause needed in their TOS for our users.
13. **Arweave permanence claim.** "Permanent storage" is a marketing claim of the Arweave foundation. What's our liability if Arweave network actually ceases operations?

---

## 13. Top Risks + Mitigations

### Risk 1 — Empathy distribution moat (W2)

**Concern:** Empathy processes 1-in-5 US life-insurance claims via insurer bundling. We have no insurer relationships in v1. They could trivially copy our pre-mortem feature surface and crush us via channel.

**Mitigation:**
- Compete on **pre-mortem authoring**, not post-loss bereavement. Empathy's LifeVault is shallow; we go deep.
- Build the family-graph + multi-sig moat in v0–v0.5 before Empathy notices.
- Pursue **insurance partner conversations** as a phase-2 distribution play (v1.5+); we're aiming to *partner* with Empathy or a smaller insurer, not out-distribute them.
- The Cradle-to-Grave Life Clock as viral CTA — not a moat alone, but it's a wedge that doesn't require insurers.

### Risk 2 — Wedge thesis falsification (W1 §5)

**Concern:** We pivoted on Reddit + competitor desk research. Zero user interviews. The thesis could be wrong. The product could be the wrong shape.

**Mitigation:**
- v0 alpha exists specifically to test this. 50 invited users → measured engagement, retention, conversion.
- Decision gate at end of v0: if NPS <30 or conversion <5%, **pause v0.5 and reframe**.
- Continuous user interviews during v0 (5–10 per month). Codify findings in a `learnings.md`.

### Risk 3 — Privy / Squads / Arweave third-party dependency

**Concern:** We're standing on three load-bearing third-party stacks. If any of them sunset or have a critical bug, our 50-year-survivability claim weakens.

**Mitigation:**
- **Privy** — they support seed-phrase export; users can self-custody if Privy dies. Document this in user FAQ.
- **Squads** — open-source; Kinnected can fork-and-self-host the program if Squads sunsets. Worst case is an Anchor program rewrite.
- **Arweave** — content is also pinned to Pinata IPFS as backup; we periodically re-pin to a second permanent provider (e.g. Filecoin) once that becomes mature.
- Honest FAQ language: "Best-available immutability, not absolute."

### Risk 4 — Forged death cert + premature trigger

**Concern:** Hostile family member forges cert and triggers vault while user is alive. Catastrophic.

**Mitigation:**
- Mandatory state-seal verification + county vital records cross-check by ops (W3 §7).
- 14-day objection window with notification fan-out to all family members.
- The user's own active session (login activity in last 72 hours) auto-flags any incoming cert for escalation.
- Annual "I'm still alive" affirmation email to user, separate from validator re-confirm. If user has affirmed within the last 6 months, certs require additional evidence to clear.

### Risk 5 — User loses access to vault during life (recovery failure)

**Concern:** User loses email + can't reach validators (default-of-life event, or chose validators who later died/moved away). Vault locked despite user being alive.

**Mitigation:**
- Recovery code (one-time print at signup) as cold-start backup.
- Annual re-confirm prompts user to update validator list if validators are stale.
- Kinnected-mediated reset as last resort: requires gov ID + selfie + biographical questions matching Kinnected profile. **Cannot bypass validators if they exist and respond** — only used when validators are unreachable.
- Document recovery clearly in onboarding so users understand the trade-off they're accepting.

---

## 14. Reuse Map

| File / Component | Action | Rationale |
|---|---|---|
| `frontend/app/api/models/User.ts` | Modify | Add Privy fields |
| `frontend/app/api/models/Workspace.ts` | Modify | Extend role enum |
| `frontend/app/api/models/FamilyRelationship.ts` | Modify | Add denormalized flags |
| `frontend/app/api/models/Invitation.ts` | Modify | Add `kind` enum |
| `frontend/app/api/models/Media.ts` | Keep | Generalize for Vault attachments |
| `frontend/app/api/models/BetaSignup.ts` | Keep | Still useful for waitlist gating |
| `frontend/app/api/models/RelationshipRequest.ts` | Keep | Reuse for executor/validator pending invites |
| `frontend/lib/dbConnect.ts` | Keep | MongoDB connection works |
| `frontend/lib/ardriveUtils.ts` | Keep + security fix | Replace `execSync` with `spawn` (CONCERNS.md) |
| `frontend/lib/arweave/uploadService.ts` | Keep + security fix | Same |
| `frontend/utils/contract.ts` | Replace | `frontend/utils/solana.ts` (web3.js + Squads + Metaplex) |
| `frontend/contexts/Web3Modal.tsx` | Replace | `frontend/contexts/PrivyProvider.tsx` |
| `frontend/lib/networks.ts` | Replace | Solana clusters config |
| `frontend/app/layout.tsx` | Modify | Privy provider wrapping |
| `frontend/app/page.tsx` | Rewrite | New home copy |
| `frontend/app/dashboard/page.tsx` | Modify | New widget layout |
| `frontend/app/familyTree/page.tsx` | Keep + light edits | Demoted but functional |
| `frontend/app/profile/page.tsx` | Keep + light edits | Existing profile mostly works |
| `frontend/app/legacyNFT/page.tsx` | Keep, hide from nav | Move to `/legacy-mint`; refactor or delete in v1.5 |
| `frontend/app/community-lore/` | Delete | Replaced by `/obituary` |
| `frontend/app/buildingANewWorldOrder/` | Delete | Off-thesis |
| `frontend/app/memoriesThatLastForGenerations/` | Delete | Off-thesis |
| `frontend/app/timeline/`, `/recent/`, `/starred/`, `/trash/` | Delete | Collapse to `/vault` |
| `frontend/app/role-selection/`, `/invite/`, `/shared/` | Delete | Replaced by onboarding + validators routes |
| `frontend/app/signup/` | Modify | Replace NextAuth signup with Privy |
| `frontend/app/api/auth/` (NextAuth) | Delete | Replaced by Privy |
| `frontend/app/api/cradle-to-grave/route.ts` | Keep | The hook, untouched |
| `frontend/app/api/media/upload/route.ts` | Modify | Generalize for Vault attachments |
| `frontend/app/api/arweave/upload/route.ts` | Keep + security fix | Replace `execSync` with `spawn` |
| `frontend/app/api/users/[userId]/route.ts` | Modify | Replace `any`-typed updates with Zod (CONCERNS.md) + same security fix |
| `frontend/app/api/lib/user-utilis.js` | Rewrite | Currently broken (CONCERNS.md `query` import bug) |
| `frontend/components/ui/` (shadcn/radix) | Keep | All component primitives stay |
| `middleware.ts` | Modify + fix | Fix syntax error + update for Privy |
| `next.config.js` | Modify | Add Privy domains |
| `frontend/package.json` | Modify | Remove ethers/wagmi/viem; add Privy/Squads/Metaplex |
| `frontend/app_backup/` | Delete | Dead duplicate |
| `prisma/` | Delete | Empty |
| `smart-contracts/` | Archive then delete | Polygon Solidity replaced by Squads + Metaplex |
| `lambda_package/` | Move | To `backend/lambda/` |
| `backend/main.py` | Modify | Add `/generate-closure-playbook` endpoint |
| `backend/requirements.txt` | Modify | Existing LangChain stack stays |
| `frontend/numberlines.py`, `octaltodecimal.py` | Delete | Random files (CONCERNS.md) |
| `README.md` | Rewrite | Currently says "InvoiceMagi" |

**Counts:** 8 keep, 18 modify, 13 delete, 6 replace, 3 rewrite, 2 archive-then-delete. Total touched: ~50 files.

---

## 15. What's Explicitly NOT in MVP

| Deferred to | Why |
|---|---|
| **iOS/Android native apps** (v1.5+) | Web-first. Mobile users get responsive web. |
| **B2B2C insurer bundling** (v1.5+) | Phase-2 distribution play; needs sales motion not engineering |
| **Cross-border users** (v2+) | EU GDPR, UK digital-asset laws, Canadian probate variation — material legal scope |
| **SSA Limited Access DMF integration** (v2+) | $3,200/yr + ~50% miss rate in first year of death; not worth it pre-1K trigger events/month (W3 §3) |
| **State registry direct pulls** (v2+) | No unified API; 50 different processes |
| **Funeral home network partnerships** (v1.5+) | Highest signal but a sales motion |
| **Inactivity-only auto trigger** (v2+) | False-positive risk too high for primary trigger |
| **Pure crypto dead-man's switch** (v2 opt-in) | Alienating for non-crypto-native users; v2 power-user feature |
| **Multi-state probate doc generation** (v1) | We partner with Trust & Will / GoodTrust for legal docs; we don't generate them |
| **Will / trust authoring** (never v1) | Lawyer territory. We integrate, we don't compete. |
| **Estate tax preparation** (never v1) | CPA territory. |
| **Vendor marketplace** (v2+) | Funeral homes, florists — not engineering scope |
| **Posthumous-message AI generation** | Genuinely creepy. User-authored only. |
| **Scrubbing legacyNFT page** (v1.5) | 2,421 LOC dead code; refactor once we have v0 telemetry |
| **Removing app_backup/** in v0 (do it in week 1 of v0) | Pre-existing tech debt, fix before any new work |
| **Test infrastructure** (v0 week 1) | Currently 1 test file in entire repo. Add Jest + Vitest config + CI in week 1 of v0 build. |
| **Error tracking** (v0 week 2) | Sentry integration in v0 week 2 — don't ship a $79/yr product without observability |

---

## 16. Sequencing & First Engineering Tasks

For the team starting Monday:

**Week 1 (foundation + cleanup):**
- Fix `middleware.ts` syntax error (CONCERNS.md)
- Fix `frontend/app/api/lib/user-utilis.js` broken import (CONCERNS.md)
- Replace `execSync` in `arweave/upload/route.ts` and `users/[userId]/route.ts` with `child_process.spawn` (CONCERNS.md security fixes)
- Delete `app_backup/` and `prisma/` and `numberlines.py` / `octaltodecimal.py`
- Add Jest + Vitest configuration; smoke tests for existing routes
- Add `.github/workflows/ci.yml` for linting + tests
- Add Sentry SDK + DSN env var

**Week 2–3 (Privy + Solana foundation):**
- Replace NextAuth with Privy across `layout.tsx`, `signup/`, `middleware.ts`
- Stand up `frontend/utils/solana.ts` with Helius RPC, Squads SDK, Metaplex Umi
- Replace `Web3Modal.tsx` with `PrivyProvider.tsx`
- Update `User` model with Privy fields
- End-to-end smoke test: signup → embedded wallet creation → first Squads multisig vault initialized

**Week 4–6 (onboarding + vault):**
- Build `/onboarding` 5-step wizard
- Build `/vault`, `/wishes`, `/inventory`, `/validators`, `/executor-onboarding`
- Stripe Checkout integration for Free + Pro Annual

**Week 7–8 (trigger flow + ops console):**
- Build `/trigger`, `/admin/ops`
- Death cert upload + Arweave audit trail
- Email fan-out for objection window
- Internal-only ops review console

**Week 8 = v0 alpha launch (50 invited users).**

---

*MVP-SPEC v1.0 — synthesizes W1 (pain points) + W2 (competitor matrix) + W3 (trigger architecture) + grilled architectural decisions. All references to research artifacts are inline. Lock this doc + check it into the repo at `.planning/MVP-SPEC.md` once approved.*
