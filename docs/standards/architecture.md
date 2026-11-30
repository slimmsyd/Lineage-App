# Architecture standards

## Why this file

So the first folders have a **map**, instead of `utils/`, `helpers/`,
`lib2/`, and one giant file. Also so expensive bugs get written down
instead of dying in a chat.

**How it helps:** Stack + directory map + an append-only funky-bug log.
Query: "Where does a new API route go?" / "What is the stack?" /
"Have we hit this bug before?"

New content only. Hard-to-reverse decisions belong in `docs/adr/`.
Link there. Do not start a second one.

---

## Stack

| Layer | Choice | Notes |
|---|---|---|
| App | Next.js 13 App Router, React 18, TypeScript | Commands run in `frontend/`. Root `package.json` is not the app |
| Auth | NextAuth 4, JWT sessions | Google and credentials. See `docs/standards/security.md`. Supabase Auth is not in use |
| Data | Prisma on Supabase Postgres only | Server-side owner role. RLS default deny: `docs/standards/security.md`. Decision: `docs/adr/0001-supabase-only-with-rls-default-deny.md` |
| MongoDB | Being removed. Do not add new Mongo code | Still imported by routes that have not moved. Removal order below. No Mongo documents are copied over |
| UI | Tailwind, shadcn/ui, Radix | Tokens: `docs/standards/branding_and_design.md` |
| Storage | Supabase Storage (`memories`, private, signed URLs), Arweave, ArDrive, Pinata / IPFS | Memories: `frontend/lib/supabaseAdmin.ts`. Other uploads under `frontend/app/api/` |
| Chain | Solidity, Hardhat, ethers / wagmi / viem | Contracts in `smart-contracts/contracts/` |
| AI | Unconfigured provider interface | `frontend/lib/ai/` |

### Mongo removal order

Do not delete the Mongo driver, Mongoose models, or `MONGODB_URI` until the routes that still import them have moved. Prisma talks to Postgres only. Mongo routes that have not moved still import Mongoose. No Mongo documents are copied over.

1. Auth — done. Google sign-in, the credentials provider, the JWT and session callbacks, and `/api/auth/signup` read and write Prisma `User` only. The session user id is `User.id`. `frontend/lib/auth.ts` is still the unused Google-only options object. Do not add a third copy.
2. Schema — done in the repo. Migration `frontend/prisma/migrations/20261130180000_add_family_and_account_tables/migration.sql` is not applied by the pull request. Sydney runs `npx prisma migrate deploy` from `frontend/`.
3. Profiles — done. `/api/users/email`, `/api/users/current`, `/api/user/details`, and `/api/users/[userId]` read and update Prisma `User`. Saving the account copies name, bio, birth date, and `avatarPath` onto linked `Person` rows.
4. Avatars — done. The `avatars` bucket is private. `frontend/lib/supabaseAdmin.ts` creates it with `public: false` and the image routes return signed URLs. `User.avatarPath` and `Person.avatarPath` store the object path. Migration `frontend/prisma/migrations/20261130190000_add_user_avatar_path/migration.sql` adds `User.avatarPath` and enables row-level security on `User` again. `User` already had it, and the migration adds no policy. The GridFS `images` bucket is no longer used by those routes.
5. Tree — done. `GET /api/workspaces/[workspaceId]/tree` returns one flat `{ nodes, edges }` payload from two reads (people, then parent and spouse rows). Child and sibling edges are derived in that response. Writes live on `/api/workspaces/[workspaceId]/relationships` and store only `PARENT` (parent to child) and `SPOUSE`. `frontend/app/familyTree/page.tsx` builds the chart from that payload.
6. Invites and members — done. Create, list, accept, decline, and revoke use Prisma `Invitation`. `Invitation.token` stores a hash of the raw token. Accepting is safe to repeat: the `WorkspaceMember` row is created in a transaction, and an unlinked `Person` with the same email is linked instead of duplicated. Admins change roles and remove members. A member can leave. Migration `frontend/prisma/migrations/20261130200000_person_email_for_invites/migration.sql` adds `Person.email`.
7. Media and favorites — done. Workspace memories upload, list, view, edit, delete, and person tags use Prisma and the private `memories` bucket. Lists are cursor pages and signed with `createSignedUrls`. `storagePath` is the durable locator. Deleting a memory deletes the storage object. Favorites toggle on `Favorite` and use its unique pair so a repeated write does not create a second row. A person's memories are `GET /api/people/[personId]/memories`.
8. Leftover routes — done. Life clock and support tickets read and write Prisma and require a NextAuth session. Beta signup is public, idempotent on email, and rejects oversized or malformed input. NFT, wallet network value, and the hardcoded workspace test route answer that those features are gone, without opening Mongo. Relationship, workspace, and media routes that were still on Mongo now use Prisma. The driver, Mongoose models, and `dbConnect` remain on disk for the removal step. No request handler or page imports them.
9. Remove Mongo dependencies (`mongoose`, `mongodb`, `frontend/lib/dbConnect.ts`, `frontend/lib/mongoose.ts`, `frontend/lib/db.ts`, `frontend/lib/mongodb.ts`, `config/db.js`, and `frontend/app/api/models/`)

### Data model

Postgres tables after `20261130180000_add_family_and_account_tables`. Each new table enables row-level security in that migration. No policies. Decision for Person versus User: `docs/adr/0002-person-is-not-a-user.md`.

| Table | What it stores |
|---|---|
| `User` | NextAuth account. Email, password hash, name, profile fields the account form already edits (`occupation`, `phoneNumber`, `birthDay`, `gender`, `maritalStatus`, `location`, `bio`, `interests`, `contributions`, `settings`, `role`, `primaryWorkspaceId`, `avatarPath`). No wallet, NFT, or milestone columns |
| `Workspace`, `WorkspaceMember` | Family space and membership. Unchanged aside from relations |
| `Memory` | Stored memory. `workspaceId` is nullable so rows that already exist stay valid. `people` JSON stays until media routes read `MemoryPerson` |
| `Person` | Tree node. `userId` is null when the relative has no account. Name fields, birth and death dates, bio, `avatarPath`, optional `email` used to link an invite |
| `Relationship` | One stored edge: `workspaceId`, `fromPersonId`, `toPersonId`, and `PARENT` or `SPOUSE`. A parent edge points from the parent to the child. Child and sibling edges are derived when the tree is read. Nickname spellings map in `docs/adr/0002-person-is-not-a-user.md` |
| `Invitation` | `workspaceId`, `email`, `token` (sha256 of the raw token), `role`, `status`, `invitedById`, `expiresAt`, `acceptedAt`. The raw token is only in the email link |
| `Favorite` | `userId` and `memoryId`. Replaces the Mongo `favorites` id list and the `favs` string list |
| `MemoryPerson` | Tag of a `Person` on a `Memory` |
| `SupportTicket` | Same fields as `frontend/models/SupportTicket.ts` |
| `BetaSignup` | Same fields as `frontend/app/api/models/BetaSignup.ts` |
| `LifeClock` | One row per user. Birth date plus the calculation, email cadence, and last-sent time that `/api/life-clock` writes onto the Mongo user today |

Not added, on purpose: Milestone, wallet, NFT validation, and pending relationship NFT tables. Media columns that are still only on the Mongo `Media` model (Arweave id, Pinata hash, visibility, tags) wait for the media PR. Chat messages stay on Mongo until the leftover-routes step.

### Graph payloads

A family graph read returns one flat payload: `nodes` (one person per row: id, name, signed avatar URL, birth, death, nullable `userId`) and `edges` (`fromId`, `toId`, `type`). The client indexes nodes by id with a `Map` and builds links in one pass. Do not add a per-node request, and do not store the chart as a nested document. Stored relationship rows stay the source of truth; child and sibling links are derived from parent edges.

---

## Directory map

| Path | Responsibility |
|---|---|
| `docs/adr/` | Hard-to-reverse decisions. Current: `docs/adr/0001-supabase-only-with-rls-default-deny.md`, `docs/adr/0002-person-is-not-a-user.md` |
| `docs/standards/` | This notebook. Row-level security lives in `docs/standards/security.md` |
| `frontend/app/` | App Router pages |
| `frontend/app/api/` | Route handlers. New HTTP endpoints go here, one folder per resource |
| `frontend/app/api/models/` | Legacy Mongoose models (User, Workspace, Media, invitations, relationships). Being removed. Do not add a model here |
| `frontend/models/` | Other legacy Mongoose models (chat, support ticket, milestone). Being removed |
| `frontend/components/` | Product UI. Catalog: `docs/standards/components.md` |
| `frontend/components/ui/` | shadcn primitives |
| `frontend/components/providers/` | NextAuth session provider |
| `frontend/lib/` | Shared server helpers. Arweave under `frontend/lib/arweave/`, mail in `frontend/lib/email.ts` |
| `frontend/lib/prisma.ts` | Prisma client for Supabase Postgres. Server only. Owner role bypasses RLS |
| `frontend/lib/supabaseAdmin.ts` | Service-role Storage client. `memories` and `avatars` buckets are private |
| `frontend/prisma/` | Schema and SQL migrations. A new table enables RLS in the migration that creates it |
| `frontend/lib/dbConnect.ts` | Legacy Mongo connection. Being removed. Do not add a new caller |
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
- Mongo: existing callers use `frontend/lib/dbConnect.ts`. Do not add new Mongo code. These also open Mongoose or the native driver and must not gain another sibling: `frontend/lib/mongoose.ts`, `frontend/lib/db.ts`, `frontend/lib/mongodb.ts`, `config/db.js`.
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

### 2026-11-30 — MongoDB Atlas password was committed in scripts

`frontend/scripts/checkRelationships.ts`, `connectFamilyMembers.ts`, and `testFamilyTreeAPI.ts` contained an Atlas connection string with a password. Those files are deleted. The secret is still in git history. Rotate that Atlas database password. Do not commit a connection string. Deleting the file does not rotate the password.

### 2026-11-30 — Vercel cannot compile the Prisma client

`frontend/.gitignore` ignores `frontend/generated/`. `frontend/lib/prisma.ts` imports `@/generated/prisma/client`. `next build` on Vercel failed with `Can't resolve '@/generated/prisma/client'` on `main` and on `security/rls-standards`, because nothing generated that folder. `npm run build` now runs `prisma generate` first. Generate loads `frontend/prisma.config.ts`, which reads `DIRECT_URL` and does not open a connection. Do not commit the generated client.

### 2026-11-30 — Google sign-in wrote Mongo while credentials wrote Postgres

`frontend/app/api/auth/[...nextauth]/route.ts` created and loaded the session user with Mongoose. Credentials and `/api/auth/signup` already used Prisma. A Google session id was a Mongo `_id`, so it did not match `User.id`. The sign-in callback also returned true after a failed write, which left `token.sub` as the Google subject. Auth code now uses Prisma only, and a failed Google user write returns false so the session is not issued. Do not catch that error and still allow the sign-in.

### 2026-11-30 — Avatar img src cannot be a session-gated route

`next/image` fetches the image URL from the Next server, and that fetch does not send the viewer's session cookie. A private `GET /api/images/:id` that checks the session then returns bytes, used as `src`, loads for a browser `img` and fails for `next/image`. The profile JSON returns a signed Storage URL instead, and `next/image` is allowed to read `peedqjqlcmvhslsbvnpa.supabase.co`. Do not point `next/image` at a route that requires the session cookie.

### 2026-11-30 — Enabling RLS does not deny Prisma

Enabling row-level security with no policies denies `anon` and `authenticated`. It does not deny the table owner. Prisma connects as that owner, so the app still reads and writes, including `User.password`. That is the intended split. Do not add `FORCE ROW LEVEL SECURITY` to put Prisma under the same deny: every server query then returns zero rows. Do not add a permissive policy so a curl with the anon key starts returning rows. Verification queries are in `docs/standards/security.md`.
