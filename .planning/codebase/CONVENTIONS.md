# Coding Conventions

**Analysis Date:** 2026-05-08

## Naming Patterns

**Files:**
- Frontend React components: PascalCase (e.g., `theme-provider.tsx`, `navbar.tsx`, `AcceptInvitationDialog.tsx`)
- Page files: lowercase (e.g., `page.tsx`, `layout.tsx`)
- Model/Schema files: PascalCase (e.g., `User.ts`, `Milestone.ts`, `ChatMessage.ts`)
- Utility files: lowercase with hyphens (e.g., `utils.ts`, `contract.ts`, `network.ts`)
- Configuration files: camelCase or kebab-case (e.g., `configs.ts`, `contracts.ts`, `composedb.config.json`)

**Functions:**
- Public functions: camelCase (e.g., `createPaymentLink`, `formatDate`, `fetcher`)
- Helper functions: camelCase (e.g., `getInverseRelationship()`)
- Async functions: camelCase (e.g., `establishFamilyConnection()`, `createPendingNFT()`)
- Schema methods: camelCase (e.g., `addValidator()`, `validateNFTRequest()`, `createNFTRequest()`)

**Variables:**
- Constants: camelCase (e.g., `solanaConnection`, `amoyTestnet`, `projectId`)
- State variables (React): camelCase (e.g., `isOpen`, `email`, `showNotification`, `activeTab`)
- Props interfaces: PascalCase with prefix `I` for interfaces (e.g., `IUser`, `IUserMethods`)
- Discriminated unions and enum values: camelCase (e.g., `'pending_mint'`, `'minted'`, `'failed'`)

**Types:**
- Interface names: PascalCase with `I` prefix (e.g., `IUser`, `IUserMethods`)
- Type aliases: PascalCase (e.g., `UserModel`)
- Mongoose schema names: PascalCase (e.g., `User`, `Workspace`, `Milestone`)
- Enum values: lowercase with underscores for multi-word values (e.g., `'pending_mint'`, `'single'`, `'family-only'`)

## Code Style

**Formatting:**
- ESLint: `eslint-config-next` (Next.js configuration) - `frontend/.eslintrc.json`
- No Prettier config detected - using ESLint defaults
- Indentation: 2 spaces (observed in JSON configs and frontend code)
- Line endings: LF (standard for web projects)
- Max line length: Appears flexible, varies (50-150 characters observed)

**Linting:**
- Frontend: Next.js ESLint rules applied in `frontend/.eslintrc.json`
- Disabled rules:
  - `@next/next/no-img-element`: off (allows use of HTML img tags)
  - `react/no-unescaped-entities`: off (allows unescaped HTML entities in JSX)
- Smart contracts: Hardhat + TypeScript (strict mode enabled)
- Backend: FastAPI + Pydantic (no linting config found)

**TypeScript Configuration:**
- Frontend (`frontend/tsconfig.json`):
  - Target: ES5
  - Strict mode: true
  - JSX: preserve (for Next.js)
  - Module resolution: bundler
  - Path alias: `@/*` maps to current directory
  - Incremental builds: enabled
  - Skip lib check: true

- Smart Contracts (`smart-contracts/tsconfig.json`):
  - Target: ES2020
  - Module: commonjs
  - Strict mode: true
  - Force consistent casing: true

## Import Organization

**Order (Frontend):**
1. React and Next.js imports
2. Third-party component libraries (@radix-ui, lucide-react, etc.)
3. Third-party utilities (axios, wagmi, ethers, etc.)
4. Local component imports (`@/components/...`)
5. Local utility imports (`@/utils/...`)
6. Local type imports (`@/types/...`)
7. CSS/style imports

**Example from `frontend/app/page.tsx`:**
```typescript
"use client";
import { Button } from "@/components/ui/button";
import { ArrowRight, Link as LucideLink } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import axios from "axios";
import GetStarted from "@/components/getstarted";
import { useSession } from "next-auth/react";
```

**Path Aliases:**
- Frontend: `@/*` points to project root (`frontend/`)
- Smart contracts: No aliases (relative imports used)

## Error Handling

**Patterns:**
- Backend (FastAPI): Try-catch with `HTTPException` and logging:
  ```python
  try:
      # operation
      logger.info(f"Success: {result}")
      return {"success": True, "link": payment_link}
  except Exception as e:
      logger.error(f"Error: {str(e)}")
      raise HTTPException(status_code=500, detail=str(e))
  ```

- Frontend: Callback-based error handling with toast notifications:
  ```typescript
  try {
      // operation
      toast.success("Operation completed");
  } catch (error) {
      toast.error("Operation failed");
      setNotificationMessage({ type: "error", message: error.message });
  }
  ```

- Mongoose schemas: Validation rules in schema definition:
  ```typescript
  email: {
    type: String,
    required: [true, 'Please add an email'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
  }
  ```

- Smart contracts (Hardhat): Revert with descriptive messages:
  ```solidity
  expect(multiSigLineage.connect(validator1).validateNFTRequest(requestId))
    .to.be.revertedWith("Already validated");
  ```

## Logging

**Framework:** Native logging in backend (Python `logging` module)

**Patterns:**
- Backend: `logging.getLogger(__name__)` for module-level loggers
- Logging levels: `logger.info()`, `logger.error()`
- Message format: Descriptive messages with context variables:
  ```python
  logger.info(f"Starting payment link generation for request: {request.message}")
  logger.error(f"Error generating payment link: {str(e)}")
  ```

- Frontend: No centralized logging detected, uses `console` implicitly or toast notifications for user-facing messages

## Comments

**When to Comment:**
- Complex business logic (relationship calculation, NFT validation flows)
- Configuration explanations (e.g., "Enable CORS for all origins in development")
- Warning notes for production considerations
- Inline comments for non-obvious algorithm choices

**JSDoc/TSDoc:**
- Not consistently used
- When present, focused on parameter and return types
- Example from `frontend/utils/utils.ts`:
  ```typescript
  export async function fetcher<JSON = any>(
      input: RequestInfo,
      init?: RequestInit
    ): Promise<JSON>
  ```

## Function Design

**Size:** No strict size limits enforced, but observed ranges:
- Utility functions: 5-15 lines
- Component functions: 20-100 lines
- Schema methods: 10-30 lines
- API handlers: 15-30 lines

**Parameters:**
- Prefer typed parameters (TypeScript)
- Use interface/type for complex parameters instead of multiple args
- Async functions use async/await pattern (no callbacks in new code)

**Return Values:**
- Functions return typed values (TypeScript enforces)
- Async functions return Promises
- Mongoose methods return documents or null
- API endpoints return JSON objects with `success` and `data`/`error` properties

## Module Design

**Exports:**
- Named exports preferred for utilities and components
- Default export for page components (Next.js convention)
- Mongoose models: Default export (`export default User`)
- Configuration objects: Named exports

**Example from `frontend/utils/utils.ts`:**
```typescript
export async function fetcher<JSON = any>(...) { }
export function formatDate(input: string | number | Date): string { }
```

**Barrel Files:**
- Used in component directories (common pattern for UI libraries)
- Example: `frontend/utils/index.ts` likely exports multiple utilities
- Path aliases (`@/`) used to simplify deep imports

## Type Safety

**General Approach:**
- TypeScript strict mode enabled in all TypeScript projects
- Type annotations required for function parameters and returns
- Interfaces used for data structures (Mongoose schemas defined with interfaces)
- Union types for state management (`'pending' | 'approved' | 'rejected'`)

**Database Models:**
- Mongoose: Interface definition followed by schema creation
- Example pattern (`frontend/models/User.ts`):
  ```typescript
  interface IUser extends Document {
    name: string;
    email: string;
    // ... typed properties
  }
  
  interface IUserMethods {
    createPendingRelationshipNFT(...): Promise<void>;
  }
  
  const userSchema = new mongoose.Schema({...});
  const User = mongoose.model<IUser, UserModel>('User', userSchema);
  ```

## React/Next.js Patterns

**Component Structure:**
- Use of `"use client"` directive for client components
- Functional components with hooks (useState, useEffect, useSession)
- Context providers for global state (SessionWrapper, ThemeProvider, Web3ModalProvider)
- Props typed with interfaces or inline types

**Example from `frontend/components/theme-provider.tsx`:**
```typescript
"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

**Styling:**
- Tailwind CSS for utility-first styling
- Class variance authority for component variants
- Radix UI for accessible components
- CSS modules not detected (inline Tailwind classes used)

## Configuration Management

**Environment Variables:**
- Frontend: `NEXT_PUBLIC_*` prefix for client-side variables
- Backend: `.env` file with `python-dotenv` for loading
- Examples: `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID`, `NEXT_PUBLIC_APP_URL`, `OPENAI_API_KEY`

**Build Configuration:**
- Frontend: Next.js 13.5.1 with standard build process (`next build`)
- Backend: FastAPI with Uvicorn server (`uvicorn.run()`)
- Smart contracts: Hardhat for compilation and deployment

---

*Convention analysis: 2026-05-08*
