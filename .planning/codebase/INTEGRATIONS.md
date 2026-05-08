# External Integrations

**Analysis Date:** 2026-05-08

## APIs & External Services

**Payment Processing:**
- Stripe - Payment link and product management
  - SDK/Client: `stripe` 17.4.0 (backend and frontend)
  - Auth: `STRIPE_SECRET_KEY` environment variable
  - Integration: `backend/main.py` uses `StripeAgentToolkit` for LangChain agent automation
  - Usage: Creates payment links, products, and prices via AI agent at `/generate-payment-link` endpoint
  - React Components: `@stripe/react-stripe-js` 2.7.3, `@stripe/stripe-js` 4.1.0

**AI & Language Models:**
- OpenAI - GPT-based AI features
  - SDK/Client: `openai` 4.83.0 (root, frontend, backend)
  - Auth: `OPENAI_API_KEY` environment variable
  - Integration: `frontend/app/api/chat/route.ts`, `frontend/app/api/chatBot/route.ts`, `frontend/app/api/cradle-to-grave/route.ts`
  - Backend: LangChain integration in `backend/main.py` using `langchain_openai.ChatOpenAI` for payment agent
  - Frontend: `ai` package (Vercel SDK) and direct OpenAI client usage

**Blockchain & Web3:**
- Ethereum/EVM Chains (Primary)
  - Clients: `ethers` 6.13.5, `web3` 4.16.0, `viem` 2.22.13
  - Wallet Integration: `wagmi` 2.14.9 (hooks-based Ethereum library)
  - Wallet UI: `@web3modal/wagmi` 5.1.11, `@web3-react/core` 8.2.3
  - Contract Interaction: `frontend/utils/contract.ts` for direct contract calls
  - Deployed Chain: Polygon Amoy (testnet, chainId 80002) - see `smart-contracts/deployment-info.json`
  - Current Chain Config: `base` (Coinbase chain) in `frontend/app/configs/index.tsx`
  - Additional Networks Available: `frontend/lib/networks.ts` exports Ethereum mainnet, Polygon mainnet, Polygon ZkEVM testnet, Polygon Amoy

- Solana Blockchain (Secondary)
  - SDK: `@solana/web3.js` 1.98.0
  - Wallet Adapter: `@solana/wallet-adapter-react` 0.15.35, `@solana/wallet-adapter-react-ui` 0.9.35, `@solana/wallet-adapter-wallets` 0.19.32
  - Metaplex NFT Tools: `@metaplex-foundation/js` 0.20.1, `@metaplex-foundation/mpl-token-metadata` 3.3.0
  - Usage: Solana wallet and NFT integration (backup config in `frontend/app_backup/contexts/Web3Modal.tsx`)

**Decentralized Data & Identity:**
- Ceramic Network - Decentralized data store
  - Client: `@ceramicnetwork/http-client` 3.2.0
  - Utilities: `@ceramicnetwork/blockchain-utils-linking` 3.2.0
  - Auth: `did-session` 4.0.0 (decentralized identity authentication)
  - ComposeDB: `@composedb/client` 0.6.0, `@composedb/devtools` 0.6.0 (dev), `@composedb/devtools-node` 0.6.0 (dev)
  - Config: `frontend/composedb.config.json` configures Ceramic node with SQLite indexing
  - Usage: `frontend/utils/index.ts` imports Ceramic and ComposeDB types

**File Storage:**
- Arweave - Permanent file storage
  - SDK: `arweave` 1.15.5
  - ARDrive Bundle Upload: `@ardrive/turbo-sdk` 1.22.0
  - Integration: `frontend/app/api/arweave/upload/route.ts` handles file uploads to Arweave
  - Config: Arweave wallet path at `process.env.ARWEAVE_WALLET_FILE_PATH` (defaults to `./wallet.json`)
  - Wallet Format: Arweave JWK format

- Pinata - IPFS Gateway
  - SDK: `pinata-web3` 0.5.4
  - Auth: `PINATA_JWT`, `PINATA_API_KEY`, `PINATA_API_SECRET` environment variables
  - Integration: Used in `frontend/app/api/arweave/upload/route.ts` for IPFS pinning
  - Image Domains: `teal-artistic-bonobo-612.mypinata.cloud`, `gateway.pinata.cloud` (configured in `frontend/next.config.js`)
  - Gateway: Serves pinned content via Pinata IPFS gateway

- IPFS - Decentralized file system
  - SDK: `ipfs-http-client` 60.0.1
  - Usage: Direct IPFS node interaction (via HTTP client)

## Data Storage

**Databases:**
- MongoDB - Primary user and application data store
  - Connection: `MONGODB_URI` environment variable
  - Client: `mongodb` 6.12.0 (direct client)
  - ODM: `mongoose` 8.10.0 (schema modeling)
  - Usage: User profiles, media, workspaces, relationships
  - Integration Points: `frontend/lib/mongodb.ts` (singleton MongoClient), `frontend/lib/mongoose.ts`
  - Collections: User, FamilyRelationship, Media, Invitation, RelationshipRequest, Workspace, BetaSignup (defined in `frontend/app/api/models/`)
  - GridFS: Used for large file storage (`frontend/app/api/images/upload/route.ts`, `frontend/app/api/media/upload/route.ts`)

**ORM:**
- Prisma 5.22.0
  - Schema: `prisma/schema.prisma` (minimal/empty in current state)
  - Client: `@prisma/client` 5.22.0
  - Adapter: `@next-auth/prisma-adapter` 1.0.7 (for NextAuth sessions)
  - Status: ORM is included but schema appears underdeveloped; MongoDB is primary data store

**File Storage:**
- MongoDB GridFS - Large file storage (images, media)
  - Usage: `frontend/app/api/images/upload/route.ts`, `frontend/app/api/media/upload/route.ts`, `frontend/app/api/images/[fileId]/route.ts`
- Arweave - Permanent archival storage
  - Usage: NFT metadata, family records archival
- Pinata IPFS - Content pinning and distribution
  - Usage: NFT images and metadata caching

**Caching:**
- None detected - no Redis or memcached integration

## Authentication & Identity

**Auth Provider:**
- NextAuth 4.22.1 (with next-auth 4.22.1)
  - Implementation: Multi-provider strategy at `frontend/app/api/lib/authOptions.ts`
  - Session Strategy: JWT with 30-day max age
  - Sign-in Page: `/signup` custom page
  - Error Page: `/signup`

**Auth Providers:**
- Google OAuth 2.0
  - Provider: `next-auth/providers/google`
  - Env Vars: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - Integration: `frontend/app/api/lib/authOptions.ts` line 15-18
  - Callback: Stores user in MongoDB on first login

- Credentials (Email/Password)
  - Provider: `next-auth/providers/credentials`
  - Implementation: `frontend/app/api/lib/authOptions.ts` line 19-51
  - Password Hashing: bcrypt 5.1.1 (scrypt/salt-based)
  - User Model: `frontend/app/api/models/User.ts` (Mongoose schema)
  - Database: MongoDB for user credentials storage

**Wallet Authentication:**
- Ceramic DID Sessions
  - Library: `did-session` 4.0.0
  - Purpose: Decentralized identity for ComposeDB/Ceramic data
  - Usage: `frontend/utils/index.ts` for DID-based auth
- Web3 Wallet Connection
  - Libraries: wagmi, @web3modal/wagmi, ethers, viem
  - Purpose: Sign transactions and prove ownership

## Monitoring & Observability

**Error Tracking:**
- None detected - no Sentry, LogRocket, or similar service integration

**Logs:**
- Console logging throughout (e.g., `frontend/lib/email.ts` line 36-39)
- FastAPI logging: `logging.getLogger(__name__)` in `backend/main.py`
- No centralized log aggregation detected

## CI/CD & Deployment

**Hosting:**
- Not configured in codebase (likely Vercel for Next.js frontend, manual or containerized for backend)
- Next.js output configured as `standalone` in `frontend/next.config.js` for serverless deployment

**CI Pipeline:**
- None detected - no GitHub Actions, GitLab CI, or similar configuration files

## Environment Configuration

**Required env vars (frontend/backend):**
- `MONGODB_URI` - MongoDB connection string
- `OPENAI_API_KEY` - OpenAI API key
- `STRIPE_SECRET_KEY` - Stripe API secret
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `NEXTAUTH_SECRET` - NextAuth secret for JWT signing
- `PINATA_JWT` - Pinata JWT token
- `PINATA_API_KEY` - Pinata API key
- `PINATA_API_SECRET` - Pinata API secret
- `ARWEAVE_WALLET_FILE_PATH` - Path to Arweave wallet JSON
- `ARWEAVE_HOST` - Arweave node host (defaults to `arweave.net`)
- `ARWEAVE_PORT` - Arweave node port (defaults to 443)
- `ARWEAVE_PROTOCOL` - Arweave protocol (defaults to `https`)
- `SMTP_HOST` - SMTP server hostname
- `SMTP_PORT` - SMTP port
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `SMTP_FROM_EMAIL` - From email address (defaults to `sales@kinnected.life`)
- `NEXT_PUBLIC_ARWEAVE_HOST` - Public Arweave host (Next.js)
- `NEXT_PUBLIC_ARWEAVE_PORT` - Public Arweave port (Next.js)
- `NEXT_PUBLIC_ARWEAVE_PROTOCOL` - Public Arweave protocol (Next.js)

**Secrets location:**
- Development: `.env.local` (git-ignored)
- Production: Environment system (Vercel Secrets, AWS Secrets Manager, etc.)
- No `.env` files committed to repo

## Webhooks & Callbacks

**Incoming:**
- None configured - no webhook endpoints for external services

**Outgoing:**
- None detected - services consume APIs, no outbound webhooks

**OAuth Callbacks:**
- NextAuth handles Google OAuth callback at `/api/auth/callback/google`
- Credentials callback handled by custom authorize function

---

*Integration audit: 2026-05-08*
