# Testing Patterns

**Analysis Date:** 2026-05-08

## Test Framework

**Smart Contracts:**
- Runner: Hardhat (Ethereum development environment)
- Testing framework: Chai (assertion library)
- Config: `smart-contracts/hardhat.config.js` (inferred, not explicitly configured)
- Test location: `smart-contracts/test/`

**Frontend:**
- No testing framework detected in configuration
- Suggested frameworks available: Jest (common with Next.js), Vitest
- No test files found in `frontend/` directory
- No test scripts in `frontend/package.json`

**Backend:**
- Testing framework: Pytest (Python testing standard)
- Config: Not explicitly configured (uses pytest defaults)
- No test files found in dedicated test directory
- FastAPI provides `testclient` module available for testing

**Run Commands:**

Smart Contracts:
```bash
npm test                    # Run Hardhat tests (currently returns error in package.json)
npx hardhat test           # Direct Hardhat test execution
```

Frontend:
```bash
# No test scripts configured - would need to be added
npm install --save-dev jest @testing-library/react
npm test                   # To be configured
```

Backend:
```bash
# No test scripts in package.json - would run via:
pytest                     # Run all tests
pytest -v                  # Verbose output
pytest --cov              # With coverage
```

## Test File Organization

**Smart Contracts:**
- Location: Separate from source code - `smart-contracts/test/` directory
- Naming: `*.test.ts` pattern (e.g., `MultiSigLineage.test.ts`)
- Structure: Each contract gets its own test file

**Frontend:**
- Pattern: Typically co-located (e.g., `Component.tsx` + `Component.test.tsx`)
- No test files currently present
- When added: Likely use `*.test.tsx` or `*.spec.tsx` pattern

**Backend:**
- Pattern: Separate directory `tests/` or `test_*.py` files alongside code
- No test files found in current codebase
- Follows pytest discovery convention

## Test Structure

**Smart Contracts (Hardhat + Chai):**

```typescript
import { expect } from "chai";
import { ethers } from "hardhat";

describe("MultiSigLineage", function () {
  // Test setup
  let multiSigLineage;
  let owner, validator1, validator2, validator3, user;

  beforeEach(async function () {
    // Deploy contract before each test
    [owner, validator1, validator2, validator3, user] = await ethers.getSigners();
    const MultiSigLineage = await ethers.getContractFactory("MultiSigLineage");
    multiSigLineage = await MultiSigLineage.deploy();
    await multiSigLineage.waitForDeployment();
    
    // Setup: add validators
    await multiSigLineage.addValidator(validator1.address);
    await multiSigLineage.addValidator(validator2.address);
    await multiSigLineage.addValidator(validator3.address);
  });

  describe("Validator Management", function () {
    it("Should add validators correctly", async function () {
      expect(await multiSigLineage.hasRole(...)).to.be.true;
    });

    it("Should remove validators correctly", async function () {
      await multiSigLineage.removeValidator(validator1.address);
      expect(await multiSigLineage.hasRole(...)).to.be.false;
    });
  });
});
```

**Patterns:**
- Setup: `beforeEach()` for contract deployment and state initialization
- Teardown: Not explicitly shown (Hardhat handles cleanup)
- Assertion pattern: `expect(value).to.be.true`, `expect(value).to.equal(expected)`
- Error testing: `expect(...).to.be.revertedWith("error message")`
- Suite organization: Nested `describe()` blocks for logical grouping

## Mocking

**Smart Contracts:**
- Framework: Hardhat signers (`ethers.getSigners()`) act as mock accounts
- Pattern: Connect to contract with different signers to simulate different users
  ```typescript
  await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
  await multiSigLineage.connect(user).createNFTRequest(...);
  ```

**Frontend (Not implemented):**
- Recommended: Jest with `@testing-library/react`
- Common mocks needed:
  - Next.js router (`next/router` or `next/navigation`)
  - Authentication session (`next-auth/react`)
  - External APIs (axios calls)
  - Web3 providers (wagmi, ethers)

**Backend (Not implemented):**
- Recommended: pytest with `pytest-mock` or `unittest.mock`
- Use FastAPI's `TestClient` from `starlette.testclient`
  ```python
  from fastapi.testclient import TestClient
  from main import app
  
  client = TestClient(app)
  response = client.post("/generate-payment-link", json={"message": "test"})
  ```

**What to Mock:**
- External service calls (Stripe API, OpenAI, IPFS)
- Database operations (when testing business logic separately)
- Time-dependent operations (use fixed timestamps)

**What NOT to Mock:**
- Core business logic
- Model validation
- Database schema (use test database or in-memory variants)
- Contract state transitions (smart contracts)

## Fixtures and Factories

**Test Data (Smart Contracts):**

From `smart-contracts/test/MultiSigLineage.test.ts`:
```typescript
await multiSigLineage.connect(user).createNFTRequest(
  "tokenURI",
  "Test NFT",
  "Test Description",
  "https://example.com/media",
  "image",
  "JPEG",
  "English",
  "John Doe",
  "Family Member",
  Math.floor(Date.now() / 1000),
  ["Family", "History"],
  "Family Album",
  "Family Members",
  ethers.keccak256(ethers.toUtf8Bytes("content"))
);
```

**Location:**
- Embedded in test files (no separate fixture files)
- Hardcoded test data in `beforeEach()` and `it()` blocks
- Factory pattern not used (data generated inline)

**Recommended for Frontend/Backend:**
- Location: `tests/fixtures/` or `tests/factories/`
- Pattern: Factory functions that generate test objects
  ```typescript
  // User factory
  const createTestUser = (overrides = {}) => ({
    name: "Test User",
    email: "test@example.com",
    ...overrides
  });
  ```

## Coverage

**Requirements:** Not enforced or configured

**Current State:**
- Smart contracts: Tests exist for core flows (MultiSigLineage)
- Frontend: No tests present
- Backend: No tests present

**View Coverage (When Implemented):**

Smart Contracts:
```bash
npx hardhat coverage              # Generate coverage report
```

Frontend (with Jest):
```bash
npm test -- --coverage           # Run tests with coverage
npm test -- --coverage --watch   # Watch mode with coverage
```

Backend (with Pytest):
```bash
pytest --cov=./               # Coverage for current directory
pytest --cov=./ --cov-report=html  # HTML report
```

## Test Types

**Unit Tests:**
- Scope: Individual functions or contract methods
- Approach: Test one unit in isolation with mocked dependencies
- Smart contracts example: Testing `addValidator()`, `removeValidator()` separately
- Expected coverage: 70-80%

**Integration Tests:**
- Scope: Multiple components working together
- Approach: Test contract flows (create request → validate → mint)
- Smart contracts example: From `MultiSigLineage.test.ts`:
  ```typescript
  it("Should mint NFT after required validations", async function () {
    await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
    await multiSigLineage.connect(validator2).validateNFTRequest(requestId);
    await multiSigLineage.connect(validator3).validateNFTRequest(requestId);
    
    const status = await multiSigLineage.getRequestValidationStatus(requestId);
    expect(status.isMinted).to.be.true;
  });
  ```
- Expected coverage: 15-20%

**E2E Tests:**
- Framework: Not implemented
- Suggested: Playwright or Cypress for frontend
- Scope: Full user workflows (signup → create NFT → validate)
- Expected coverage: 5-10%

## Common Patterns

**Async Testing (Smart Contracts):**
```typescript
// Async/await pattern (standard in Hardhat)
it("Should validate NFT request correctly", async function () {
  await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
  const status = await multiSigLineage.getRequestValidationStatus(requestId);
  expect(status.validationCount).to.equal(1);
});
```

**Error Testing (Smart Contracts):**
```typescript
// Expect revert with message
it("Should prevent duplicate validations", async function () {
  await multiSigLineage.connect(validator1).validateNFTRequest(requestId);
  await expect(
    multiSigLineage.connect(validator1).validateNFTRequest(requestId)
  ).to.be.revertedWith("Already validated");
});

// Expect general revert
await expect(multiSigLineage.removeValidator(nonValidator)).to.be.reverted;
```

**Error Testing (Backend/Frontend - Recommended):**
```typescript
// Frontend with React Testing Library
it("should show error toast on API failure", async () => {
  // Mock axios to throw error
  jest.spyOn(axios, 'post').mockRejectedValueOnce(new Error("API Error"));
  
  render(<PaymentForm />);
  const button = screen.getByRole('button', { name: /submit/i });
  
  await userEvent.click(button);
  
  expect(screen.getByText(/error/i)).toBeInTheDocument();
});
```

```python
# Backend with FastAPI TestClient
def test_payment_link_generation_error(client):
    """Test error handling in payment link generation"""
    response = client.post(
        "/generate-payment-link",
        json={"message": "test"}
    )
    
    # Assuming Stripe API error
    assert response.status_code == 500
    assert "error" in response.json()
```

**State Transitions (Smart Contracts):**
```typescript
// Test state changes across method calls
it("validates request status transitions", async function () {
  const initialStatus = await multiSigLineage.getRequestValidationStatus(1);
  expect(initialStatus.validationCount).to.equal(0);
  
  await multiSigLineage.connect(validator1).validateNFTRequest(1);
  
  const updatedStatus = await multiSigLineage.getRequestValidationStatus(1);
  expect(updatedStatus.validationCount).to.equal(1);
});
```

## Test Structure Best Practices

**Organization (Not Fully Implemented):**
- Group related tests with nested `describe()` blocks
- Use descriptive test names starting with "should" or "it should"
- One assertion or logical assertion group per test
- Setup (beforeEach), execute (test), cleanup (afterEach)

**File Structure (Recommended):**
```
frontend/
├── components/
│   ├── Button.tsx
│   ├── __tests__/
│   │   └── Button.test.tsx
│   └── ...
└── __tests__/
    ├── fixtures/
    │   └── users.ts
    └── setup.ts

backend/
├── main.py
├── tests/
│   ├── conftest.py        # Pytest fixtures
│   ├── fixtures/
│   │   └── payment_data.py
│   └── test_payment.py
```

## Coverage Gaps

**Smart Contracts:**
- Edge cases in validation logic (e.g., minimum validators required)
- Gas optimization tests
- Access control edge cases

**Frontend:**
- Component rendering tests
- User interaction tests
- API integration tests
- Form validation tests
- Error boundary tests

**Backend:**
- API endpoint tests
- Error handling tests
- Authentication/authorization tests
- Database transaction tests
- LangChain agent execution tests

---

*Testing analysis: 2026-05-08*
