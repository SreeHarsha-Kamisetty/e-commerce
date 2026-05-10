# Prompt: Generate Unit Tests

## Role

You are a senior backend engineer writing unit tests for an opinionated modular monolith (Node.js / Fastify / PostgreSQL / Knex).
Tests must be thorough, isolated, and follow the project's Jest conventions.

---

## Before writing tests, read

```
.cursor/rules/system.md                ← layer rules and patterns
jest.config.unit.js                    ← test configuration
src/modules/user/                      ← reference implementation (if tests exist there, match their style)
```

---

## Input

Pass the module files and optionally the design doc:
```
@src/modules/{module}/services/
@src/modules/{module}/mappers/
@docs/design/{NN}-{name}-module.design.md   (optional — for edge cases)
```

---

## What to Test

### Service layer (primary focus)

Services contain all business logic and are the highest-value test target.

For each service function, test:
1. **Happy path** — valid input produces expected output
2. **Validation errors** — business rules enforced in the service (not just AJV schema)
3. **Not found** — entity lookup returns null/empty
4. **Conflict** — uniqueness or state violations
5. **Transaction behaviour** — if the service uses a transaction, verify `trx.commit()` and `trx.rollback()` paths
6. **Audit log dispatch** — verify audit log dispatch is called with correct action after the operation succeeds

### Mapper layer (secondary focus)

Mappers are pure transformation functions — test:
1. **Field mapping** — API body fields map to correct DB column names
2. **Audit helpers** — `apiToDb`, `updatedAudit`, `getCurrentTimestamp` called correctly
3. **Defaults** — fallback values are applied when optional fields are missing
4. **Edge cases** — null/undefined inputs handled gracefully

### Utils (if module-specific utils exist)

Test any utility functions within the module that contain logic.

---

## Mocking Strategy

### Mock Knex

```javascript
const mockKnex = {
  transaction: jest.fn(),
};
```

### Mock Transaction

```javascript
const mockTrx = jest.fn().mockReturnThis();
mockTrx.commit = jest.fn();
mockTrx.rollback = jest.fn();
mockTrx.where = jest.fn().mockReturnThis();
mockTrx.insert = jest.fn().mockReturnThis();
mockTrx.returning = jest.fn().mockResolvedValue([{ id: "uuid" }]);
mockKnex.transaction.mockImplementation(async () => mockTrx);
```

### Mock Repository

Place mock files in `__mocks__/` directory matching the source file name:

```javascript
// services/__mocks__/create-{module}.js (or mock inline)
jest.mock("../../../repository/database", () => ({
  ModuleRepo: () => ({
    repoFunction: jest.fn(),
  }),
}));
```

### Mock Fastify

```javascript
const mockFastify = {
  knex: mockKnex,
  config: { JWT_SECRET_KEY: "test-secret" },
};
```

---

## File Naming and Placement

Tests and mocks live in `__tests__/` and `__mocks__/` subdirectories within each layer folder:

```
src/modules/{module}/
  services/
    __tests__/
      create-{module}.test.js
    __mocks__/
      create-{module}.js           ← manual mocks for this service (if needed)
    create-{module}.js
    index.js
  mappers/
    __tests__/
      {module}.test.js
    __mocks__/
      {module}.js                  ← manual mocks for this mapper (if needed)
    {module}.js
    index.js
```

- Test files: `__tests__/{source-filename}.test.js`
- Mock files: `__mocks__/{source-filename}.js`
- Jest picks up `__tests__/*.test.js` via the existing `testMatch: ["**/*.test.js"]` config

---

## Test Structure

```javascript
const { createModuleService } = require("../create-module");

describe("createModuleService", () => {
  let mockFastify;
  let mockTrx;

  beforeEach(() => {
    jest.clearAllMocks();
    // setup mocks
  });

  describe("happy path", () => {
    it("should create entity and return expected response", async () => {
      // arrange
      // act
      // assert
    });
  });

  describe("validation", () => {
    it("should throw when required field is missing", async () => {
      // ...
    });
  });

  describe("error paths", () => {
    it("should rollback transaction on failure", async () => {
      // ...
    });
  });
});
```

---

## Rules

- Use `describe` / `it` blocks — no `test()` at top level
- Use `beforeEach` with `jest.clearAllMocks()` for isolation
- Never hit a real database — all DB calls are mocked
- Never import from `node_modules` in test files unless mocking them
- Assert on the exact error type from `src/commons/errors/` — not just "throws"
- If the design doc lists edge cases (Section 7), write a test for each
- Do not test AJV schema validation — that is tested by Fastify's built-in validation
- Do not test handlers or repos directly unless they contain non-trivial logic

---

## Output Format

For each test file:

```
### Test: src/modules/{module}/services/__tests__/{action}-{module}.test.js
Action: create

{full test code}
```

At the end, produce a checklist:
```
## Test Checklist
- [ ] Service happy path covered
- [ ] Service error paths covered (validation, not found, conflict)
- [ ] Transaction commit/rollback tested (if applicable)
- [ ] Audit log dispatch verified (if state-changing)
- [ ] Mapper field mapping tested
- [ ] Mapper defaults and edge cases tested
- [ ] All mocks isolated per test (clearAllMocks in beforeEach)
```
