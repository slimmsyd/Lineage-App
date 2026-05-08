# Kinnected research stack

Research and specification artifacts produced while pivoting Lineage-App to **Kinnected** — a death-planning product positioned around closure-inventory + N-of-M family validators + 50-year survivable wishes, with memories accruing as a byproduct.

## Read in this order

1. **[02-competitor-matrix.md](02-competitor-matrix.md)** — competitor landscape (Cake, Empathy, Trust & Will, Everplans, Lantern, GoodTrust, Clocr, FreeWill, Apple Legacy, Google Inactive Account Manager) + scored against 10 axes + wedge thesis
2. **[01-pain-points.md](01-pain-points.md)** — real-world post-loss pain points sourced from authoritative checklists (AARP, SSA, IRS, state probate guides) AND grass-roots Reddit data scraped via Pullpush archive (197 substantive quotes from r/widowers, r/widowed, r/GriefSupport, r/estateplanning, r/AgingParents). The thesis pivot from "memory organizer" to "trust + inheritance routing layer" is sourced here.
3. **[03-posthumous-trigger-options.md](03-posthumous-trigger-options.md)** — how Kinnected knows the user died. RUFADAA Tier 1 legal positioning + Digital Executor + N-of-M family validators + 14-day objection window + manual death-cert review by ops. 10 open legal questions for counsel.
4. **[MVP-SPEC.md](MVP-SPEC.md)** — engineering spec. Full data models, system architecture, smart-contract architecture, UI surface map, trigger ops SOP, pricing, migration plan from Polygon to Solana, phase plan (v0/v0.5/v1.0), reuse map for the existing codebase, top 5 risks.
5. **[DESIGN.md](DESIGN.md)** — UX/UI designer handoff. Personas, narrative flows, screen inventory + priority, top-5 priority screens with creative briefs, tone of voice + copy blacklist, visual references, accessibility, 12 open design questions for the designer.

## Raw data

- **[reddit-data/](reddit-data/)** — scraper script + raw JSON corpus + flat quote file used in W1 v2

## Locked decisions

These came out of three research workstreams + a grilling session and are non-negotiable for v1:

- **Thesis:** "Kinnected protects families from the 325-hour post-loss paperwork hell, with N-of-M validator anti-fraud + Digital Executor flow + 50-year-survivable wishes. Memories accrue as a byproduct of doing the work."
- **Headline pitch:** "You have 4,200 days. Spend 30 minutes making sure your kids don't spend 325 hours on the phone — and don't get sued by your siblings."
- **Chain pivot:** Polygon → Solana. All four existing Solidity contracts (`LineageNFT.sol`, `MultiSigLineage.sol`, `RelationshipRecord.sol`, `CommunityLore.sol`) are being replaced.
- **Multi-sig:** Squads Protocol (audited, production-grade Solana multi-sig). Default 2-of-3 family validators.
- **NFTs/assets:** Metaplex Core for canonical artifacts (final wishes, vault metadata) + Bubblegum compressed NFTs for byproduct memory artifacts.
- **Custody:** Privy embedded wallet (email/Google sign-up; user can export seed if they want full custody).
- **Recovery:** M-of-N social recovery via the same family validators used for the death trigger + recovery code as cold-start backup.
- **Trigger:** Digital Executor activation + N-of-M family multi-sig confirmation + 14-day objection window + Kinnected ops review of certified death certificate. Read access decoupled from validator sign-off (the W1 hostile-family killer test case design).
- **Pricing:** Free (vault + validators + recovery + one trigger), Pro ($79/yr or $249 lifetime, capped at 1,000 lifetime customers), DFY ($300 one-time concierge). Free trigger always — no charging the bereaved family.
- **Demoted:** LegacyNFT page (2,421 LOC) cut from top-nav, code stays for v0; family-tree visualization moved from front-door to secondary tab; memory archive collapsed from 4 routes to single `/vault` tab; CommunityLore contract replaced with Metaplex Core.
- **Kept:** Cradle-to-Grave Life Clock as the conversion CTA + onboarding hook.

## Phase plan summary

| Phase | Time | Users | Key features |
|---|---|---|---|
| **v0 Alpha** | 8 weeks | 50 invited | Privy + Squads + manual inventory + text-only wishes + Pro Annual only |
| **v0.5 Beta** | +12 weeks | 1,000 | 1Password import, audio/video wishes, AI playbook, lifetime tier, DFY, Bubblegum compressed NFTs, marketing site, Twilio SMS |
| **v1.0 GA** | +12 weeks | Open | All 50 states, heirloom flow, obituary publishing, final messages, insurance partner |

Total: ~32 weeks to GA.

## Top 3 risks

1. **Empathy distribution moat** — they own 1-in-5 US life-insurance claims. We cannot win post-loss bereavement on D2C alone.
2. **Wedge thesis falsification** — zero user interviews to date. All evidence is desk research + Reddit. The MVP-SPEC explicitly flags 5-10 user interviews as required before v0.5.
3. **Privy / Squads / Arweave third-party dependencies** — three external dependencies all need to survive against the 50-year claim.

## Branch note

This research stack lives on the local-only branch `claude/codebase-map` (forked from upstream `main`). It is **not** committed to the upstream slimmsyd/Lineage-App repository. Push only after deciding the rebrand is shipping.
