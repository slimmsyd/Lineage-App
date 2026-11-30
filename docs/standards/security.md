# Security standards

## Why this file

So secret-handling and "what never goes to the browser" exist **before**
the first env var. The expensive mistake is shipping
`NEXT_PUBLIC_` on a real secret and spending months undoing it.

**How it helps:** A checklist the agent reads before touching auth, keys,
or user data. Query: "Can this key go in the client?" / "Do we have auth
yet?" / "What must never be committed?"

Rules that **bind today** live here. Unbuilt work is labeled unbuilt —
do not invent tenant or auth standards for a system that has no login.

---

## Binding today

- Secrets stay server-side. Never prefix a secret with a public/client env convention (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, etc.).
- `.env`, `.env.local`, and `.env.*.local` are gitignored. The committed template is `frontend/.env.example` and it holds names only.
- Do not commit `frontend/wallet.json`, `wallet.json`, or anything under `frontend/wallets/`. Root `.gitignore` already ignores wallet JSON. That ignore does not remove a key that was committed earlier; see the funky-bug log in `docs/standards/architecture.md`.
- Do not invent API endpoints or partner capabilities that are not documented in-repo. Setup names are in `README.md`.

Auth is built. The live NextAuth options are `frontend/app/api/lib/authOptions.ts` (Google and email/password credentials, JWT sessions, 30 days), mounted at `frontend/app/api/auth/[...nextauth]/route.ts`. `frontend/middleware.ts` requires a session on dashboard, family tree, profile, shared, trash, recent, starred, timeline, settings, legacy NFT, and role-selection routes. `frontend/lib/auth.ts` is a second, Google-only options object. New auth work goes through `authOptions.ts`, not a third copy.

Workspace membership is built (models and routes under `frontend/app/api/workspaces/` and `frontend/app/api/invitations/`). That is the sharing boundary that exists today.

### Secret classes

Names below are the ones in `frontend/.env.example`. Values stay in `.env.local`.

| Secret | Role | Risk class |
|---|---|---|
| `MONGODB_URI` | Legacy MongoDB connection. Being removed. Do not add new Mongo code | Server only. See `docs/standards/architecture.md` |
| `DATABASE_URL`, `DIRECT_URL` | Prisma Postgres connection (pooled and direct). The role is the database owner | Server only. Never prefix with `NEXT_PUBLIC_` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Storage admin. Bypasses row-level security | Server only. Never prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Client-visible on purpose. Not a key |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Session signing and canonical auth URL | Server only |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in | Server only |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` | Invitation and support mail (`frontend/lib/email.ts`) | Server only |
| `PINATA_JWT`, `PINATA_API_KEY`, `PINATA_API_SECRET`, `PINATAJWT` | Pinata / IPFS. Older routes still read `PINATAJWT` | Server only. Do not add a third alias |
| `ARWEAVE_WALLET`, `ARWEAVE_WALLET_FILE_PATH`, `WALLET_PATH` | Arweave key material | Server only. Wallet JSON is never a client bundle and never a committed file |
| `FAMILY_LEGACY_ROOT_FOLDER_ID` | ArDrive parent folder | Server only |
| `ETHEREUM_RPC_URL`, `POLYGON_RPC_URL` | Chain RPC | Server only |
| `COINGECKO_API_KEY` | Price API | Server only |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL` | Public site and API origin | Client-visible on purpose |
| `NEXT_PUBLIC_ARWEAVE_HOST`, `NEXT_PUBLIC_ARWEAVE_PORT`, `NEXT_PUBLIC_ARWEAVE_PROTOCOL` | Public gateway host, port, protocol | Client-visible config, not a key |
| `NEXT_PUBLIC_LINEAGE_NFT_ADDRESS`, `NEXT_PUBLIC_MULTISIG_LINEAGE_ADDRESS`, `NEXT_PUBLIC_RELATIONSHIP_RECORD_ADDRESS`, `NEXT_PUBLIC_NETWORK_ID` | Deployed contract addresses and chain id | Client-visible on purpose. Do not add a new hardcoded fallback address in a page |
| `NEXT_PUBLIC_PROJECT_ID`, `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | WalletConnect project id | Client-visible on purpose |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Solana RPC URL used in the client | Treat as public. Do not embed a paid API key in the URL |
| `NEXT_PUBLIC_INFURA_API_KEY`, `NEXT_PUBLIC_INFURA_IPFS_PROJECT_ID`, `NEXT_PUBLIC_INFURA_IPFS_PROJECT_SECRET` | Infura and IPFS credentials | Secret, currently shipped to the browser because of the `NEXT_PUBLIC_` prefix. Do not add another secret this way. New server reads belong on names without that prefix |

---

## Row-level security (Supabase)

Supabase exposes every table in `public` through PostgREST. The anon key is the public API key: it ships to the browser if a client is ever added, and it is visible in the project dashboard. Without row-level security, anyone who has that key can read and write those tables. That includes `User.password` hashes.

The app does not use that path. NextAuth stays JWT. Server code talks to Postgres through Prisma (`frontend/lib/prisma.ts`) with the database owner role. The browser never calls the Supabase data API.

Decision record: `docs/adr/0001-supabase-only-with-rls-default-deny.md`.

### Rules

- Every table in an exposed schema (`public` today) gets `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in the same migration that creates it. Enabling it later, in a follow-up migration, leaves a window where the new table is world-readable.
- Default is no policies. No policy means deny for `anon` and `authenticated`. Do not add a permissive policy to make the Supabase table editor or a curl test "work."
- Do not `FORCE ROW LEVEL SECURITY`. The table owner bypasses RLS unless it is forced. Prisma uses that owner role. Forcing RLS, with no policies, makes every server query return zero rows.
- Add a policy only when a browser or `@supabase/supabase-js` data read is genuinely needed. Scope it by workspace membership. NextAuth sessions are not `auth.uid()`, and Prisma user ids are cuids, so a Supabase Auth policy does not describe the current session. The example below is not applied.
- Never send `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `DIRECT_URL` to the client. The service role bypasses RLS. A public prefix on any of those is a break.
- The anon key is not in `frontend/.env.example`. If one is added later, treat it as public. It is not authorization.
- Storage buckets are private. Serve bytes with a signed URL minted on the server. `frontend/lib/supabaseAdmin.ts` creates `memories` and `avatars` with `public: false`, and sets an existing public bucket to private. `frontend/app/api/memories/route.ts` returns `createMemorySignedUrl` for list and upload. Avatar routes return `createAvatarSignedUrl`. The dashboard already renders `asset.url` from the memories route (`next/image` allows `peedqjqlcmvhslsbvnpa.supabase.co`). Profile photos use the same host.
- Same migration revokes existing table grants from `anon` and `authenticated`, and revokes those roles from default privileges for tables and sequences created later by the migration role. That is defense in depth on top of RLS. It does not touch the owner role Prisma uses, and it does not touch `service_role`.

The migration that locks the tables that exist today is `frontend/prisma/migrations/20261130170000_enable_rls_default_deny/migration.sql`. Apply it with `npx prisma migrate deploy` from `frontend/`. Do not point that command at a database other than the one `DIRECT_URL` names.

### Workspace-scoped read (example only)

Not applied. For a future Supabase Auth session, if a browser client must read a workspace the caller belongs to. `auth.uid()` has to be the same id stored on `WorkspaceMember.userId` before this matches anyone. It does not today.

```sql
-- Future / Supabase Auth only. Do not apply while sessions are NextAuth.
-- create policy workspace_member_read
--   on public."Workspace"
--   for select
--   to authenticated
--   using (
--     exists (
--       select 1
--       from public."WorkspaceMember" as member
--       where member."workspaceId" = "Workspace".id
--         and member."userId" = (select auth.uid())::text
--     )
--   );
```

`Memory.workspaceId` is nullable. Do not apply this policy to `Memory` while sessions are NextAuth. A null workspace id would not match a membership check, and `auth.uid()` is still not `User.id`.

### PR checklist

- [ ] New table => RLS enabled + verified
- [ ] That enable is in the migration that creates the table, and the migration revokes `anon` and `authenticated` on it
- [ ] No policy, unless a browser or Supabase-client read is actually in the PR, scoped by workspace membership
- [ ] `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` stay off the client

### How to verify

After `npx prisma migrate deploy`, as the owner:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;
```

```sql
select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
order by c.relname;
```

`User`, `Workspace`, `WorkspaceMember`, `Memory`, and `_prisma_migrations` show `rowsecurity` / `relrowsecurity` true. After `20261130180000_add_family_and_account_tables` is deployed, `Person`, `Relationship`, `Invitation`, `Favorite`, `MemoryPerson`, `SupportTicket`, `BetaSignup`, and `LifeClock` show true as well. Any other `public` table that shows false is an incomplete migration.

```sql
select tablename, policyname
from pg_policies
where schemaname = 'public';
```

No rows until a real browser read needs a policy.

```sql
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
order by table_name, grantee;
```

No rows for the tables this migration locks.

Anon key from the Supabase dashboard (do not commit it), expect HTTP 401 or HTTP 200 with a body of `[]`. A body that contains a row, a hash, or an email is a failure.

```bash
curl -sS -D - \
  "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/User?select=id,email,password" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY"
```

Prisma still returns rows after this. The owner bypasses RLS. Confirm with the app (sign in, load memories, create a workspace). If Prisma suddenly returns nothing, the URL is not the owner and RLS was forced, or a policy is wrong. Fix the role. Do not add a policy that opens the table to `anon`.

---

## Not yet applicable

| Topic | Status |
|---|---|
| AI provider | Not built. `frontend/lib/ai/` returns `AI provider not configured` until an `AiProvider` is registered. Chat and life-clock copy depend on it. Life-clock numbers still persist through `/api/life-clock` |
| Workspace-scoped RLS policies | Not built. RLS is enabled with no policies, so `anon` and `authenticated` are denied. Add a policy only when a browser Supabase read is actually needed. Sharing in the product is still workspace membership and invitations |
| Supabase Auth | Not in use. Sessions stay NextAuth JWT. `auth.uid()` policies are not valid for this app until that changes |
