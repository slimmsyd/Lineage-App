# Lineage-App — Quick Reference

**Repo:** https://github.com/slimmsyd/Lineage-App
**Mapped:** 2026-05-08
**Branch holding map:** `claude/codebase-map` (local only — do not push to upstream)

## What is it?

Family-lineage / NFT app. Users create workspaces, build family trees, upload media, and mint NFTs that record family relationships on-chain. Backend AI agent generates Stripe payment links via LangChain. Brand name in code: **Kinnected** (`sales@kinnected.life` is the default sender). README header still says "InvoiceMagi" — appears to be an unfixed fork artifact.

## Stack at a glance

| Layer | Tech |
|---|---|
| Frontend | Next.js 13.5.1 (App Router), React 18, TypeScript 5.7, Tailwind, Radix/shadcn |
| Backend | Python FastAPI + LangChain/LangGraph (also packaged as AWS Lambda) |
| Smart contracts | Solidity 0.8.20 + Hardhat 2.22 — `LineageNFT`, `MultiSigLineage`, `RelationshipRecord`, `CommunityLore` (Polygon Amoy testnet) |
| Database | MongoDB (Mongoose 8.10) — Prisma installed but `schema.prisma` is empty |
| Storage | Arweave + ArDrive Turbo SDK (permanent), Pinata IPFS (CDN), MongoDB GridFS (large files) |
| Auth | NextAuth 4.22 (Google OAuth + bcrypt credentials), Web3 wallets via Wagmi/Web3Modal, Ceramic DID sessions |
| Web3 | ethers 6, viem, wagmi, web3modal, Solana adapters, Metaplex |
| AI | OpenAI 4.83, langchain, langgraph, Vercel `ai` SDK |

## Key entry points

- `frontend/app/layout.tsx` — root providers (Auth, Web3Modal, Theme)
- `frontend/app/page.tsx` — marketing landing
- `frontend/app/familyTree/page.tsx` — main authenticated app
- `middleware.ts` — auth guard on `/dashboard`, `/settings` (⚠ has syntax error)
- `backend/main.py` — FastAPI `/generate-payment-link`
- `lambda_package/main.py` — same logic, Lambda wrapper
- `smart-contracts/contracts/LineageNFT.sol` — core NFT contract

## Top concerns (read CONCERNS.md for full list)

**🚨 Critical / Security**
1. **Shell injection** via `execSync` with user-controlled paths — `frontend/app/api/arweave/upload/route.ts:221`, `frontend/app/api/users/[userId]/route.ts:223`
2. **Broken middleware** — `middleware.ts:35-37` has a syntax error in the `config` export; `/dashboard` and `/settings` may not actually be protected
3. **Runtime-broken auth helper** — `frontend/app/api/lib/user-utilis.js:2` imports `query` from `./db`, but `db.tsx` only exports a Prisma client → `getUserByEmail` / `insertUser` throw on first call
4. **CORS open** — FastAPI `allow_origins=["*"]`
5. **No CSRF protection**, no rate limiting, no input validation framework
6. **NoSQL injection risk** — `any`-typed Mongoose updates in user routes

**🟡 Tech debt**
- 5 components >1900 LOC (worst: `legacyNFT/page.tsx` at 2421)
- `frontend/app_backup/` is a near-identical duplicate of `frontend/app/`
- Duplicate `User` model (`frontend/app/api/models/User.ts` and `frontend/models/User.ts`)
- README still says "InvoiceMagi"
- Random Python files (`numberlines.py`, `octaltodecimal.py`) in frontend tree
- Next.js 13.5.1 is outdated (current major: 15.x)

**🟠 Testing & ops**
- Only 1 test file in the entire repo (`smart-contracts/test/MultiSigLineage.test.ts`)
- No CI configured (no `.github/workflows/`)
- No error tracking (no Sentry/Datadog), only `console.log`

## Branches on origin

`main`, `devBranch`, `lineageShowCase`, `lineageTest`, `mana`, `microsoftInvite` — multiple feature branches suggest active iteration without consolidation.

## Recent commit cadence (top 10)

Iterative micro-fixes — typos in commit messages ("contnet", "tiem", "udpate", "favoritws") suggest a single-developer flow without commit-message review:
```
1dda9e90 update the contnet model
4f2f0c45 udpate the tiem out
70df6469 optijmze the cradel to grave function
81970907 now we send the audio
0d19a88b udpate the response
f3494da2 calculate your time in life
0e4634b5 added message
46729873 update the trash events
2725f368 update the grid view
6a1acdde updated the favoritws
```

## Doc index

| File | What's in it |
|---|---|
| [STACK.md](STACK.md) | Languages, frameworks, dependencies (139 lines) |
| [INTEGRATIONS.md](INTEGRATIONS.md) | External APIs, env vars, auth providers (192 lines) |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Layers, data flow, abstractions, entry points (206 lines) |
| [STRUCTURE.md](STRUCTURE.md) | Directory layout, where to add new code (208 lines) |
| [CONVENTIONS.md](CONVENTIONS.md) | Code style, naming, patterns (273 lines) |
| [TESTING.md](TESTING.md) | Test framework status (mostly: there isn't one) (373 lines) |
| [CONCERNS.md](CONCERNS.md) | Tech debt, bugs, security, performance (352 lines) |

## Suggested follow-up questions

- *"Walk me through the NFT minting flow end-to-end."*
- *"What's actually in `app_backup/` vs `app/` — anything unique?"*
- *"Show me the broken middleware syntax and the fix."*
- *"How does media upload route between Pinata and Arweave?"*
- *"What does the FastAPI Stripe agent actually do — full request flow?"*
- *"Which env vars are required to run this locally?"*
