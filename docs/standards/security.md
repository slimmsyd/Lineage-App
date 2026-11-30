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
| `MONGODB_URI` | MongoDB connection | Server only |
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

## Not yet applicable

| Topic | Status |
|---|---|
| AI provider | Not built. `frontend/lib/ai/` returns `AI provider not configured` until an `AiProvider` is registered. Chat and life-clock copy depend on it. Life-clock numbers still persist through `/api/life-clock` |
| Tenant isolation beyond workspace membership | Not built. Sharing today is workspace membership and invitations |
