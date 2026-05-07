# Testing Suite & Validation 🧪

This document describes the testing protocols, unit test assertions, and execution instructions for the AI Spend Audit system.

## 🔬 Testing Strategy

The application focuses testing efforts on the **Calculations & Recommendation Engine** (`lib/auditEngine.ts`), as this layer contains the core business mathematics and heuristic rules.

## 🧪 Unit Tests (`tests/audit.test.ts`)

The test suite runs a series of mock corporate spend profiles against the audit engine and asserts:
1. **Mathematical Consistency**: Verifies that total spend calculations accurately aggregate LLM API bills and Vector DB hosting.
2. **Savings Feasibility**: Ensures optimized spend is lower than current spend but respects a minimum lower bound (no "free LLM" bugs).
3. **Recommendation Generation**: Confirms that if a user has high simple-task shares, the engine successfully generates a `model_swap` recommendation card.
4. **Prompt Caching Heuristic**: Assures that if `promptCachingAdopted` is false, a corresponding implementation card is triggered.

## 🏃 Running the Tests

To run the unit tests, use `npx ts-node` to compile and execute the test file:

```bash
npx ts-node tests/audit.test.ts
```

### Example Test Output

```
🧪 Starting Audit Engine Unit Tests...

Company Name: Test Corp (Expected: Test Corp)
Current Total Spend: $10,500 (Expected: $10,500)
Savings calculated: $5,230/mo (50%)
Recommendations count: 5
Has Model Swap Recommendation: Yes
Has Caching Recommendation: Yes

✅ All Audit Engine tests passed successfully!
```
