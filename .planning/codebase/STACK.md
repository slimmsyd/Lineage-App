# Technology Stack

**Analysis Date:** 2026-05-08

## Languages

**Primary:**
- TypeScript 5.7.3 - Frontend, backend utility scripts, and smart contract tooling
- JavaScript/Node.js - Next.js runtime and build system
- Python 3.x - FastAPI backend service at `/backend/main.py`
- Solidity 0.8.20 - Smart contracts for NFT and blockchain integration

**Secondary:**
- JSON - Configuration and deployment metadata

## Runtime

**Environment:**
- Node.js (runtime inferred from Next.js 13.5.6+ and npm packages)
- Python 3.x (for FastAPI backend)

**Package Manager:**
- npm (primary)
- Lockfile: `package-lock.json` present at root and in `frontend/`, `smart-contracts/`

## Frameworks

**Core:**
- Next.js 13.5.1 - React/TypeScript frontend framework (`frontend/package.json`)
- FastAPI - Python backend API service (`backend/requirements.txt`)
- React 18.2.0 - UI library in frontend

**Testing:**
- No test framework configured in smart-contracts (`scripts.test` reports not specified)
- Jest/Vitest configuration not detected in root or frontend

**Build/Dev:**
- TypeScript 5.7.3 - Language compilation
- Hardhat 2.22.18 - Ethereum smart contract development and testing (`smart-contracts/package.json`)
- ts-node 10.9.2 - TypeScript execution for scripts (`frontend/package.json`)

## Key Dependencies

**Critical:**
- @prisma/client 5.22.0 - ORM for database queries (`frontend/package.json`)
- next-auth 4.22.1 - Authentication and session management (`frontend/package.json`)
- openai 4.83.0 - GPT integration for AI features (root and frontend `package.json`)
- stripe 17.4.0 - Payment processing SDK (`frontend/package.json`)
- @stripe/react-stripe-js 2.7.3 - React Stripe UI components (`frontend/package.json`)
- stripe-agent-toolkit - LangChain toolkit for Stripe automation (`backend/requirements.txt`)

**Infrastructure:**
- @ceramicnetwork/http-client 3.2.0 - Ceramic network client for decentralized data (`frontend/package.json`)
- @composedb/client 0.6.0 - ComposeDB client for structured data queries (`frontend/package.json`)
- mongodb 6.12.0 - MongoDB driver for user data storage (`frontend/package.json`)
- mongoose 8.10.0 - MongoDB ODM for schema modeling (`frontend/package.json`)
- @prisma/client 5.22.0 - Prisma ORM (`frontend/package.json`)

**Web3 & Blockchain:**
- ethers 6.13.5 - Ethereum library for contract interaction (`frontend/package.json`)
- wagmi 2.14.9 - React Ethereum library with hooks (`frontend/package.json`)
- viem 2.22.13 - TypeScript Ethereum library (`frontend/package.json`)
- @web3modal/wagmi 5.1.11 - Web3Modal wallet connection UI (`frontend/package.json`)
- @web3-react/core 8.2.3 - Web3 React context (`frontend/package.json`)
- web3 4.16.0 - Web3.js Ethereum library (`frontend/package.json`)
- @solana/web3.js 1.98.0 - Solana blockchain library (`frontend/package.json`)
- @solana/wallet-adapter-react 0.15.35 - Solana wallet integration (`frontend/package.json`)
- @metaplex-foundation/js 0.20.1 - Metaplex NFT tools (`frontend/package.json`)

**Storage:**
- arweave 1.15.5 - Arweave permanent storage client (`frontend/package.json`)
- pinata-web3 0.5.4 - Pinata IPFS gateway client (`frontend/package.json`)
- ipfs-http-client 60.0.1 - IPFS HTTP client (`frontend/package.json`)
- @ardrive/turbo-sdk 1.22.0 - ARDrive SDK for data bundles (`frontend/package.json`)

**AI & Automation:**
- langchain - LLM chain orchestration (`backend/requirements.txt`)
- langchain-core >=0.1.52 - Core LangChain functionality (`backend/requirements.txt`)
- langchain-openai - OpenAI integration for LangChain (`backend/requirements.txt`)
- langgraph - Graph-based LangChain agent executor (`backend/requirements.txt`)
- ai (latest) - Vercel AI SDK (`frontend/package.json`)
- langchain (latest) - Client-side LangChain (`frontend/package.json`)

**UI & Styling:**
- @radix-ui/react-* (20+ components) - Headless UI primitives (`frontend/package.json`)
- tailwindcss 3.3.3 - Utility CSS framework (`frontend/package.json`)
- framer-motion 11.11.17 - Animation library (`frontend/package.json`)
- lucide-react 0.446.0 - Icon library (`frontend/package.json`)
- recharts 2.12.7 - React charting library (`frontend/package.json`)
- d3 7.9.0 - Data visualization (`frontend/package.json`)

**Forms & Data:**
- react-hook-form 7.53.0 - Form state management (`frontend/package.json`)
- @hookform/resolvers 3.9.0 - Validation resolver library (`frontend/package.json`)
- zod 3.23.8 - TypeScript-first schema validation (`frontend/package.json`)
- pydantic[email] - Python data validation (`backend/requirements.txt`)

**Utilities:**
- bcrypt 5.1.1 - Password hashing (`frontend/package.json`)
- nodemailer 6.9.16 - Email sending (`frontend/package.json`)
- axios 1.7.7 - HTTP client (`frontend/package.json`)
- uuid 11.0.5 - UUID generation (`frontend/package.json`)
- date-fns 3.6.0 - Date utilities (`frontend/package.json`)
- dotenv 16.4.7 - Environment variable loading (frontend, backend, smart-contracts)

## Configuration

**Environment:**
- Root `next.config.js` exports Next.js configuration
- Environment variables required: `MONGODB_URI`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`, `PINATA_JWT`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, `SMTP_*`
- `.env` files not present in repo (security best practice) — use `.env.local` in development
- `frontend/next.config.js` defines Pinata image domains and server actions

**Build:**
- `tsconfig.json` - TypeScript configuration in frontend and smart-contracts
- `frontend/.eslintrc.json` - ESLint rules for frontend code quality
- `smart-contracts/tsconfig.json` - TypeScript config for contract tooling
- Prisma schema at `prisma/schema.prisma` (empty/minimal)
- ComposeDB config at `frontend/composedb.config.json` - Ceramic node configuration with SQLite indexing

## Platform Requirements

**Development:**
- Node.js (version not specified in .nvmrc)
- Python 3.x with pip
- npm for package management
- Git for version control

**Production:**
- Node.js runtime for Next.js deployment (standalone output at `frontend/next.config.js`)
- Python runtime for FastAPI backend (uvicorn server)
- MongoDB instance (cloud or self-hosted)
- Blockchain node access (Polygon Amoy testnet deployed to, can target mainnet)
- SMTP server for email notifications
- Environment secrets management system (e.g., AWS Secrets Manager, Vercel Secrets, etc.)

---

*Stack analysis: 2026-05-08*
