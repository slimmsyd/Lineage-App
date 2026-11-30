# Architecture standards

## Why this file

So the first folders have a **map**, instead of `utils/`, `helpers/`,
`lib2/`, and one giant file. Also so expensive bugs get written down
instead of dying in a chat.

**How it helps:** Stack + directory map + an append-only funky-bug log.
Query: "Where does a new API route go?" / "What is the stack?" /
"Have we hit this bug before?"

New content only. Hard-to-reverse decisions belong in `docs/adr/` (or
the repo's existing decision log). Link there. Do not start a second one.

---

## Stack

There is no `docs/adr/` yet. Irreversible decisions get a file there
when one is actually made. Do not start a second log in this file.

| Layer | Choice | Notes |
|---|---|---|
| App | Next.js 13 App Router, React 18, TypeScript | Commands run in `frontend/`. Root `package.json` is not the app |
| Auth | NextAuth 4, JWT sessions | Google and credentials. See `docs/standards/security.md` |
| Data | Prisma on Supabase Postgres for User credentials, Memory, and Workspace. MongoDB via Mongoose for pages not migrated yet | Postgres: `frontend/lib/prisma.ts`. Mongo: `frontend/lib/dbConnect.ts` |
| UI | Tailwind, shadcn/ui, Radix | Tokens: `docs/standards/branding_and_design.md` |
| Storage | Arweave, ArDrive, Pinata / IPFS | Upload routes under `frontend/app/api/` |
| Chain | Solidity, Hardhat, ethers / wagmi / viem | Contracts in `smart-contracts/contracts/` |
| AI | Unconfigured provider interface | `frontend/lib/ai/` |

---

## Directory map

| Path | Responsibility |
|---|---|
| `docs/standards/` | This notebook |
| `frontend/app/` | App Router pages |
| `frontend/app/api/` | Route handlers. New HTTP endpoints go here, one folder per resource |
| `frontend/app/api/models/` | Mongoose models the routes import (User, Workspace, Media, invitations, relationships) |
| `frontend/models/` | Other Mongoose models (chat, support ticket, milestone) |
| `frontend/components/` | Product UI. Catalog: `docs/standards/components.md` |
| `frontend/components/ui/` | shadcn primitives |
| `frontend/components/providers/` | NextAuth session provider |
| `frontend/lib/` | Shared server helpers. Arweave under `frontend/lib/arweave/`, mail in `frontend/lib/email.ts` |
| `frontend/lib/dbConnect.ts` | Mongo connection to use |
| `frontend/hooks/` | Client hooks |
| `frontend/utils/` | Client helpers for contracts, IPFS, and Arweave gateway config |
| `frontend/contracts/`, `frontend/config/contracts.ts` | ABI JSON and contract addresses read by the app |
| `frontend/middleware.ts` | Session gate for signed-in routes |
| `frontend/scripts/` | Local wallet, relationship, and ComposeDB scripts. Not request handlers |
| `smart-contracts/` | Hardhat project. Lineage NFT, relationship record, multisig, community lore |
| `smart-contracts/scripts/` | Deploy scripts |
| `scripts/` | Repo-level deploy and icon scripts |
| `config/db.js` | Legacy mongoose connector. Do not import it from new routes |
| `frontend/python/` | Standalone Python script, not the Next.js app |

---

## Conventions

- Named exports for components and shared modules. A few marketing components (`Navbar`, `Footer`, `FAQ`, `GetStarted`, `SalesVideo`, `ChatPopup`, `HopfieldNetwork`) are still default exports. New components use named exports.
- App routes and API handlers live in `frontend/app/`. There is no separate `pages/` router.
- Tests for contracts live in `smart-contracts/test/`. The Next.js app does not have a test runner script yet.
- Mongo: call `frontend/lib/dbConnect.ts`. These also open Mongoose or the native driver and must not gain another sibling: `frontend/lib/mongoose.ts`, `frontend/lib/db.ts`, `frontend/lib/mongodb.ts`, `config/db.js`.
- Auth options: extend `frontend/app/api/lib/authOptions.ts`. Leave `frontend/lib/auth.ts` alone unless you are deleting it.
- Split a file before it becomes a junk drawer. The file-size ratchet is **not installed**. These files were already over 1,000 lines on 2026-11-30, so the check would fail closed if it were turned on. Split them. Do not add them to `.filesize-baseline.json` unless someone explicitly locks each current count:

  | Lines | Path |
  |---:|---|
  | 2421 | `frontend/app/legacyNFT/page.tsx` |
  | 2385 | `frontend/components/RightDashboard.tsx` |
  | 2111 | `frontend/app/settings/page.tsx` |
  | 2102 | `frontend/app/profile/page.tsx` |
  | 1900 | `frontend/app/dashboard/page.tsx` |
  | 1400 | `frontend/app/page.tsx` |

  Also over the 500-line warning, under the ceiling: `frontend/app/timeline/page.tsx`, `frontend/components/FamilyTree.tsx`, `frontend/app/community-lore/page.tsx`, `frontend/components/cradle-to-grave-popup.tsx`, `frontend/app/shared/page.tsx`, `frontend/components/FamilyList.tsx`, `frontend/app/trash/page.tsx`, `frontend/app/starred/page.tsx`, `frontend/app/recent/page.tsx`, `frontend/app/signup/page.tsx`.

---

## Funky-bug log (append-only)

Write non-obvious bugs here so the next session does not pay again.
Skip one-off typos. Include: date, what you thought, what was true, how
to avoid it.

### Template

```
### YYYY-MM-DD — short title
What happened. Why it was surprising. The rule going forward.
```

### 2026-11-30 — Workspace create stopped before any database write

Create Family Space called ArDrive first. `ARWEAVE_WALLET_FILE_PATH` is empty and `frontend/wallet.json` is missing, so the dialog showed "Failed to create ArDrive drive" and no workspace was saved. The old Mongo create also wrote `ownerId` while the model requires `creatorId`. New workspaces are Prisma rows on Supabase. `chainEntityId`, `chainEntityName`, and `chainMetadataTxId` stay null until the chain upgrade. Do not block workspace create on a wallet file.

### 2026-11-30 — Arweave wallet file is in git history

Root `.gitignore` ignores `frontend/wallet.json` and `**/wallet.json`, and the ignore comment says history still contains `frontend/wallet.json` and that key should be rotated. A gitignore does not purge history. Do not commit wallet JSON. Do not treat the ignored path as proof the key was never public.
