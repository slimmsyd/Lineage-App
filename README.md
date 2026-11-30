# Kinnected

Kinnected is a family genealogy app for preserving memories, building a family tree, and sharing stories across generations. Photos, documents, and relationship records can be stored with Arweave, IPFS, and optional on-chain lineage contracts.

## Stack

- **App:** Next.js 13 (App Router) and React 18 in `frontend/`
- **Auth:** NextAuth (Google and email/password credentials, JWT sessions)
- **Data:** Prisma on Supabase Postgres
- **Storage:** Supabase Storage for memories and avatars (private, signed URLs), plus Arweave, ArDrive, and IPFS (Pinata)
- **Chain:** Solidity contracts in `smart-contracts/` (Lineage NFT, relationship records, multisig)

## Project layout

- `frontend/` — Next.js application (run all app commands here)
- `smart-contracts/` — lineage and relationship contracts
- `config/`, `scripts/` — supporting project files

## Setup

Requirements: Node.js 18+ and the Supabase Postgres URLs in `frontend/.env.example`.

```bash
cd frontend
cp .env.example .env.local
# fill in values in .env.local (names only are listed in the example)
npm install
npm run dev
```

The dev server starts on [http://localhost:3000](http://localhost:3000).

Production build:

```bash
cd frontend
npm run build
npm start
```

`npm run build` does not need an AI provider key.

## Environment variables

Copy `frontend/.env.example`. That file lists variable names only. Common ones:

- `DATABASE_URL`, `DIRECT_URL` — Prisma Postgres connection (server-side only)
- `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — Storage project URL and server-only admin key
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL` — NextAuth
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google sign-in
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` — invitation and support email
- `PINATA_JWT`, `PINATA_API_KEY`, `PINATA_API_SECRET` (and `PINATAJWT` where older routes still read that name) — IPFS uploads
- `ARWEAVE_WALLET_FILE_PATH` or `WALLET_PATH` — path to an Arweave wallet file that is not committed
- `ARWEAVE_WALLET` — wallet JSON used by some upload routes, kept only in the environment
- `FAMILY_LEGACY_ROOT_FOLDER_ID` — ArDrive parent folder
- `NEXT_PUBLIC_APP_URL` and the `NEXT_PUBLIC_*` contract, network, and WalletConnect values — client-visible configuration

Do not commit `.env`, `.env.local`, or `frontend/wallet.json`.

## AI

Chat and the life-clock message go through `frontend/lib/ai/`. No provider is wired up yet. Those routes return `AI provider not configured` until an `AiProvider` is registered. Life-clock numbers are saved on Prisma `LifeClock` at `/api/life-clock`.

## Scripts

From `frontend/`:

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — Next.js lint
- `npm run generate-wallet` — create an Arweave wallet locally
