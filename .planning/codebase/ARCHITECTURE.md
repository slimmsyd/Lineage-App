# Architecture

**Analysis Date:** 2026-05-08

## Pattern Overview

**Overall:** Hybrid monorepo with federated services — Next.js frontend, Python FastAPI backend, smart contracts layer, and persistent storage across MongoDB, Arweave, and Pinata.

**Key Characteristics:**
- Polyglot architecture (TypeScript/Node.js + Python + Solidity)
- Next.js App Router for frontend with API routes handling backend logic
- MongoDB as primary relational database
- Blockchain integration (Ethereum/Polygon) for NFTs and multi-sig relationships
- Decentralized storage (Arweave/ArDrive, Pinata IPFS) for media and family lineage data
- LangChain + OpenAI agent orchestration for payment/Stripe integration
- Web3 wallet integration (Wagmi + Web3Modal, Solana wallet adapters)

## Layers

**Presentation Layer:**
- Purpose: User interface and client-side logic
- Location: `frontend/app/`, `frontend/components/`
- Contains: Next.js pages using App Router, React components, client-side state, hooks
- Depends on: API routes, authentication context, Web3Modal, browser APIs
- Used by: Browser/Web3 users

**API Routes / BFF Layer:**
- Purpose: Backend-for-frontend business logic bridge
- Location: `frontend/app/api/`
- Contains: Next.js API routes, MongoDB schema models, Arweave/Pinata upload handlers, auth endpoints
- Depends on: MongoDB, Arweave, Pinata, external services (OpenAI, Stripe)
- Used by: Frontend, smart contracts calls

**Service Layer (Python FastAPI):**
- Purpose: AI agent orchestration and payment link generation
- Location: `backend/main.py`, `lambda_package/main.py`
- Contains: LangChain agents, Stripe toolkit integration, ChatOpenAI setup
- Depends on: OpenAI, Stripe, FastAPI, Pydantic
- Used by: External consumers or future payment features

**Smart Contracts / Blockchain Layer:**
- Purpose: On-chain NFT minting, multi-sig governance, relationship records
- Location: `smart-contracts/contracts/`
- Contains: Solidity contracts (LineageNFT, MultiSigLineage, RelationshipRecord, CommunityLore)
- Depends on: Ethereum/Polygon network, Web3 providers
- Used by: Frontend wallet interactions, API routes

**Data Persistence Layer:**
- Purpose: Store family data, user profiles, media, relationships
- Location: MongoDB (primary), Arweave (permanent), Pinata (IPFS)
- Contains: User models, workspaces, relationships, media metadata
- Depends on: Nothing (external services)
- Used by: API routes, Lambda functions

## Data Flow

**User Authentication & Workspace Creation:**

1. User signs in via NextAuth (`frontend/app/api/auth/`)
2. Session stored in MongoDB via `@next-auth/prisma-adapter`
3. User creates workspace (`frontend/app/familyTree/page.tsx`)
4. POST to `/api/workspaces` creates workspace in MongoDB + initializes Arweave entity
5. Workspace metadata (entityId, metadataTxId) stored in `Workspace` model

**Family Relationship NFT Minting:**

1. User initiates family relationship in UI
2. Call to `/api/workspaces/[id]/members/[id]/relation/` prepares relationship data
3. Data uploaded to Arweave via `lib/arweave/uploadService.ts`
4. Smart contract `MultiSigLineage.createNFTRequest()` called via `ethers.js`
5. Validators confirm on-chain, `LineageNFT.mintNFT()` executes via wallet
6. NFT metadata stored on Pinata + Arweave, transaction ID saved to MongoDB

**Media Upload & Decentralized Storage:**

1. User uploads family photo/video from `frontend/app/familyTree/`
2. POST to `/api/media/upload` receives file
3. File encrypted and uploaded to:
   - Pinata IPFS (for CDN via `next.config.js` image domain)
   - Arweave via ArDrive CLI (`lib/ardriveUtils.ts`)
4. References (IPFS hash, Arweave TX ID) stored in `Media` MongoDB model
5. Media linked to user's milestones and workspace

**Payment Link Generation (FastAPI):**

1. User requests Stripe integration from frontend
2. FastAPI `/generate-payment-link` endpoint invoked
3. LangChain agent orchestrates:
   - `create_product` tool (Stripe API)
   - `create_price` tool (Stripe API)
   - `create_payment_link` tool (Stripe API)
4. Returns payment URL to client

**State Management:**

- **Session State:** NextAuth SessionProvider (`app/ProvidersWrapper.tsx`)
- **Wallet State:** Web3Modal + Wagmi (`app/contexts/Web3Modal.tsx`)
- **Component State:** React useState/useContext
- **Database State:** MongoDB (single source of truth for users, workspaces, relationships)
- **Blockchain State:** On-chain state in smart contracts (NFTs, relationships)
- **Decentralized State:** Arweave (immutable records), IPFS (media)

## Key Abstractions

**User Model:**
- Purpose: Central identity abstraction for authentication, workspace membership, and chain-of-custody
- Examples: `frontend/app/api/models/User.ts`
- Pattern: Mongoose schema with extended fields (wallets, workspaces, relationships, milestones)

**Workspace:**
- Purpose: Organizes family lineage data scoped to a group
- Examples: `frontend/app/api/models/Workspace.ts`
- Pattern: MongoDB document with owner, members, permissions, and Arweave entity references

**FamilyRelationship:**
- Purpose: Represents parent-child, marriage, sibling relationships
- Examples: `frontend/app/api/models/FamilyRelationship.ts`
- Pattern: Stored in MongoDB with NFT metadata reference, triggers MultiSigLineage contracts

**ArDrive Upload Handler:**
- Purpose: Abstracts Arweave decentralized upload via ArDrive CLI
- Examples: `frontend/lib/ardriveUtils.ts`, `frontend/lib/arweave/uploadService.ts`
- Pattern: Executes CLI commands, returns transaction IDs, stores metadata

**Contract Utilities:**
- Purpose: Type-safe ethers.js contract interaction
- Examples: `frontend/utils/contract.ts`
- Pattern: Typed contract instances with method signatures for LineageNFT, MultiSigLineage, RelationshipRecord

## Entry Points

**Frontend Entry Point:**
- Location: `frontend/app/layout.tsx`
- Triggers: Browser load, user navigates to domain
- Responsibilities: Sets up root providers (Auth, Web3Modal, Theme), renders layout and child pages

**Home Page:**
- Location: `frontend/app/page.tsx`
- Triggers: User lands on `/`
- Responsibilities: Marketing landing page, beta signup, newsletter signup

**Family Tree Page:**
- Location: `frontend/app/familyTree/page.tsx`
- Triggers: User navigates to `/familyTree` (protected)
- Responsibilities: Main app interface—displays family tree, creates relationships, uploads media, mints NFTs

**Middleware:**
- Location: `middleware.ts`
- Triggers: Request to `/dashboard`, `/settings`
- Responsibilities: Checks NextAuth token, redirects unauthenticated users to login

**Backend Entry Point (FastAPI):**
- Location: `backend/main.py`
- Triggers: HTTP POST to `/generate-payment-link`
- Responsibilities: Orchestrates Stripe payment link creation via LangChain agents

**Lambda Entry Point:**
- Location: `lambda_package/main.py`
- Triggers: AWS Lambda invocation
- Responsibilities: Same as FastAPI backend—serverless Stripe orchestration

**Smart Contract Deployment:**
- Location: `smart-contracts/scripts/deploy.ts`
- Triggers: Manual deployment via Hardhat
- Responsibilities: Deploys LineageNFT, MultiSigLineage, RelationshipRecord, CommunityLore to Polygon/Ethereum

## Error Handling

**Strategy:** Try-catch with fallback to NextResponse.json error responses and logging.

**Patterns:**
- API routes wrap logic in try-catch, return `{ success: false, error: string }` with appropriate status codes (400, 401, 404, 500)
- Frontend catches fetch/axios errors, displays toast notifications via Sonner
- Mongoose connection errors logged and thrown early in dbConnect
- Wallet/blockchain errors caught at contract interaction points, display Web3Modal error dialogs
- Arweave upload failures logged with file path and wallet verification checks

## Cross-Cutting Concerns

**Logging:** 
- FastAPI uses Python logger module
- Frontend uses console.log/console.error
- No centralized logging service detected

**Validation:** 
- Pydantic models in FastAPI
- Mongoose schema validation in MongoDB models
- Next.js API route body validation via TypeScript interfaces

**Authentication:** 
- NextAuth for session-based auth (Google OAuth, credentials)
- Web3 wallet authentication via Wagmi/Web3Modal for blockchain transactions
- JWT token stored in NextAuth session

**Authorization:**
- Middleware checks session token for protected routes
- API routes check `session?.user?.id` before allowing workspace/user operations
- Smart contracts use multi-sig pattern in `MultiSigLineage.sol` for approval gates

**CORS:**
- FastAPI allows all origins: `allow_origins=["*"]` (development-only config)
- Next.js API routes inherit same-origin policy from browser

---

*Architecture analysis: 2026-05-08*
