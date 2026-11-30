# ADR 0001: Supabase only, RLS default deny

## Status

Accepted

## Context

Kinnected stored accounts and family data in a document database and now keeps them in Supabase Postgres, accessed with Prisma 7. Supabase puts tables in the `public` schema on PostgREST. The anon key is a public API key. With row-level security off, that key can read and write those tables, including password hashes.

The product owner decided there is no old data to bring across. Auth stays NextAuth (JWT) for now. The browser does not call the Supabase data API. The document database driver is gone.

## Decision

- Supabase Postgres is the only application database. Supabase Storage is the file store for memories and avatars. The removal record is in `docs/standards/architecture.md`.
- No documents were migrated.
- Auth stays NextAuth JWT. Supabase Auth is not adopted in this decision.
- The app reads and writes Postgres only on the server, through Prisma, using the database owner role (`DATABASE_URL` / `DIRECT_URL`).
- The browser does not use the Supabase anon or public data API.
- Every table in an exposed schema has row-level security enabled in the migration that creates it.
- Default is no policies, which denies `anon` and `authenticated`.
- A policy is added only when a browser or Supabase-client read is genuinely needed, scoped by workspace membership. That is not needed while NextAuth is the session.
- Do not force RLS onto the table owner. Prisma depends on the owner bypass.
- `SUPABASE_SERVICE_ROLE_KEY` and the database URLs stay on the server. The service role bypasses RLS.
- Storage buckets are private. Objects are served with signed URLs minted on the server.
- Revoke `anon` and `authenticated` grants on `public` tables in the same migration. That is defense in depth. It does not replace enabling RLS.

The rules, the example policy, and the verification queries live in `docs/standards/security.md`. This file does not restate them.

## Consequences

- Existing Prisma tables (`User`, `Workspace`, `WorkspaceMember`, `Memory`) and `_prisma_migrations` get RLS enabled, with no policies, in `frontend/prisma/migrations/20261130170000_enable_rls_default_deny/migration.sql`. Sydney applies that with `npx prisma migrate deploy` from `frontend/`. This change does not apply it.
- Server routes keep working because the owner role bypasses RLS. A client holding only the anon key does not.
- A later move to Supabase Auth, or a browser read, needs its own policy PR. Copying `auth.uid()` onto NextAuth cuids will not line up.
- The old driver, its models, and its connection helpers are deleted. Do not add them back. `frontend/scripts/check-no-mongo.mjs` fails the build if the package names return.
- The Atlas password that was committed in old scripts is still in git history. Deleting the files does not rotate it. Sydney should rotate that password and delete `MONGODB_URI` from the Vercel project env vars.
