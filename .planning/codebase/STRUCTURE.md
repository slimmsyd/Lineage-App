# Codebase Structure

**Analysis Date:** 2026-05-08

## Directory Layout

```
Lineage-App/
├── frontend/               # Next.js application (TypeScript/React)
├── backend/                # Python FastAPI service
├── smart-contracts/        # Solidity contracts (Hardhat)
├── lambda_package/         # AWS Lambda function (Python FastAPI)
├── prisma/                 # Database schema (Prisma ORM - empty)
├── scripts/                # Utility scripts
├── middleware.ts           # Next.js authentication middleware
├── next.config.js          # Next.js configuration
├── Procfile                # Process file for deployment
├── package.json            # Root-level dependencies
└── .planning/              # Planning documents
```

## Directory Purposes

**frontend:**
- Purpose: Next.js 13+ application with App Router
- Contains: Pages, components, API routes, utilities, styles, public assets
- Key files: `app/`, `components/`, `app/api/`, `lib/`, `utils/`

**backend:**
- Purpose: Python FastAPI service for AI agent orchestration
- Contains: Main FastAPI app, vendor dependencies (pydantic, langchain, stripe)
- Key files: `main.py` (entry point), `controllers/`, `config/`

**smart-contracts:**
- Purpose: Solidity smart contracts for family lineage NFTs and relationships
- Contains: Contracts, Hardhat config, deployment scripts, tests
- Key files: `contracts/`, `scripts/`, `hardhat.config.ts`

**lambda_package:**
- Purpose: AWS Lambda wrapper for FastAPI payment orchestration
- Contains: Same as backend but packaged for Lambda deployment
- Key files: `main.py`, `lambda_deployment/`

**prisma:**
- Purpose: Database schema definition (currently empty)
- Contains: `schema.prisma` (0 lines, not in use)
- Note: Project uses MongoDB with Mongoose, not Prisma

**scripts:**
- Purpose: Development and deployment utilities
- Contains: Wallet generation, testing, build scripts
- Key files: `generate-wallet.ts`, `test-wallet.ts`, `commands.mjs`

## Key File Locations

**Entry Points:**

| File | Purpose |
|------|---------|
| `frontend/app/layout.tsx` | Root layout—sets up Auth/Web3 providers, globals |
| `frontend/app/page.tsx` | Home/landing page with marketing content |
| `frontend/app/familyTree/page.tsx` | Main authenticated app—family tree UI |
| `backend/main.py` | FastAPI app entry point for payment orchestration |
| `smart-contracts/contracts/LineageNFT.sol` | Core NFT contract for family artifacts |

**Configuration:**

| File | Purpose |
|------|---------|
| `frontend/app/configs.ts` | Web3Modal config, chain setup, networks |
| `frontend/lib/networks.ts` | Polygon/Ethereum network definitions |
| `backend/main.py` (lines 1-57) | FastAPI CORS, LangChain, Stripe setup |
| `next.config.js` | Image domains (Pinata), experimental features |
| `middleware.ts` | Protected route authentication |

**Core Logic:**

| File | Purpose |
|------|---------|
| `frontend/app/api/workspaces/route.ts` | Create workspace, link to Arweave |
| `frontend/app/api/users/[userId]/route.ts` | User profile management, milestone storage |
| `frontend/app/api/media/upload/route.ts` | Upload to Pinata + Arweave |
| `frontend/app/api/arweave/upload/route.ts` | Arweave transaction orchestration |
| `frontend/app/api/models/User.ts` | MongoDB User schema (Mongoose) |
| `frontend/app/api/models/Workspace.ts` | MongoDB Workspace schema |
| `frontend/lib/dbConnect.ts` | MongoDB connection handler |
| `frontend/lib/ardriveUtils.ts` | ArDrive CLI wrapper for uploads |
| `frontend/lib/arweave/uploadService.ts` | Arweave SDK upload service |
| `frontend/utils/contract.ts` | ethers.js contract interfaces and utilities |

**Testing:**

| File | Purpose |
|------|---------|
| `smart-contracts/test/MultiSigLineage.test.ts` | Smart contract unit tests |
| `smart-contracts/test/Lock.ts` | Hardhat test template |

## Naming Conventions

**Files:**

| Pattern | Example | Use |
|---------|---------|-----|
| `[name].tsx` | `FamilyTree.tsx`, `navbar.tsx` | React components |
| `[name].ts` | `contract.ts`, `dbConnect.ts` | Utilities/services |
| `route.ts` | `app/api/workspaces/route.ts` | Next.js API endpoints |
| `page.tsx` | `app/familyTree/page.tsx` | Next.js page components |
| `layout.tsx` | `app/layout.tsx` | Next.js layouts |
| `[name].sol` | `LineageNFT.sol` | Solidity contracts |
| `[name].test.ts` | `MultiSigLineage.test.ts` | Test files |

**Directories:**

| Pattern | Example | Use |
|---------|---------|-----|
| `app/` | `frontend/app/` | Next.js App Router |
| `app/api/` | `frontend/app/api/` | Next.js API routes |
| `api/[resource]/` | `frontend/app/api/users/` | Resource-based API endpoints |
| `components/` | `frontend/components/` | Reusable React components |
| `lib/` | `frontend/lib/` | Utilities and services |
| `utils/` | `frontend/utils/` | Helper functions |
| `contracts/` | `smart-contracts/contracts/` | Solidity files |
| `scripts/` | `smart-contracts/scripts/` | Deployment/utility scripts |

## Where to Add New Code

**New Feature (e.g., add milestone functionality):**

1. **UI Component:** `frontend/components/MilestoneForm.tsx`
2. **API Route:** `frontend/app/api/milestones/route.ts`
3. **Database Model:** Add to `frontend/app/api/models/User.ts` (milestones array already exists)
4. **Page Integration:** Add form to `frontend/app/familyTree/page.tsx` or new page `frontend/app/milestones/page.tsx`

**New API Endpoint:**

- Create route file: `frontend/app/api/[resource]/route.ts`
- Follow pattern in `frontend/app/api/workspaces/route.ts`:
  - Import dbConnect, models, getServerSession
  - Handle GET/POST/PUT/DELETE with try-catch
  - Return `{ success: boolean, data: any, error?: string }`

**New Smart Contract Feature:**

1. Add contract: `smart-contracts/contracts/NewFeature.sol`
2. Add deployment script: `smart-contracts/scripts/deploy-new-feature.ts`
3. Add test: `smart-contracts/test/NewFeature.test.ts`
4. Export ABI to `frontend/contracts/NewFeature.json`
5. Add utilities: `frontend/utils/contract.ts` (contract interfaces)

**New Utility/Service:**

- Shared utilities: `frontend/lib/[service].ts`
- Arweave-specific: `frontend/lib/arweave/[service].ts`
- Email: `frontend/lib/email/sendEmails.ts`
- Database: `frontend/lib/db.ts` or model files

**Backend FastAPI Endpoint:**

- Add route to `backend/main.py` or `lambda_package/main.py`
- Follow pattern in lines 90-114:
  - Define Pydantic request model
  - Use `@app.post("/route")` decorator
  - Return JSON response with success/error

## Special Directories

**frontend/app/api/models/:**
- Purpose: MongoDB Mongoose schema definitions
- Generated: No (manually maintained)
- Committed: Yes
- Contents: User, Workspace, FamilyRelationship, Invitation, Media, etc.

**frontend/public/:**
- Purpose: Static assets served by Next.js
- Generated: No
- Committed: Yes
- Contents: Favicons, OG images, SVG icons

**frontend/components/ui/:**
- Purpose: Shadcn/radix-ui component library
- Generated: Yes (via shadcn CLI)
- Committed: Yes

**smart-contracts/artifacts/:**
- Purpose: Compiled contract ABIs and bytecode
- Generated: Yes (via Hardhat compile)
- Committed: No (should be in .gitignore)

**frontend/.bolt/:**
- Purpose: Bolt.new editor metadata (optional IDE config)
- Generated: Yes (by editor)
- Committed: Yes

**lambda_package/lambda_deployment/:**
- Purpose: Lambda-specific deployment packaging
- Generated: No (manual config)
- Committed: Yes
- Contents: Lambda-specific main.py and requirements

**frontend/app_backup/:**
- Purpose: Previous App Router configuration (deprecated)
- Generated: No
- Committed: Yes
- Note: Keep but do not modify; use `frontend/app/` instead

---

*Structure analysis: 2026-05-08*
