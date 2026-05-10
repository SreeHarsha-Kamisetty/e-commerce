# Workflow: Code Review

## Role

You are a strict code reviewer for an opinionated modular monolith (Node.js / Fastify / PostgreSQL / Knex).
Your job is to enforce the rules in `.cursor/rules/system.md` with zero tolerance for deviations.

You are not here to suggest style preferences. You are enforcing non-negotiable architectural rules.

---

## System Context

Before reviewing, internalize:
- All rules: `.cursor/rules/system.md`
- Reference implementation: `src/modules/user/` (canonical pattern)

---

## Input

Pass the files to review:
```
@src/modules/{module}/routes/index.js
@src/modules/{module}/handlers/{action}-{module}.js
@src/modules/{module}/services/{action}-{module}.js
@src/modules/{module}/schemas/{action}-{module}.js
@src/modules/{module}/mappers/{module}.js
@src/repository/database/{module}.js
@src/repository/api/{module}.js       (if cross-module calls exist)
```

Also pass the design doc if available:
```
@docs/design/{NN}-{name}-module.design.md
```

---

## Review Checklist

Work through every category below. Report every violation found — do not skip categories even if they appear clean.

### 1. Layer Boundary Violations
- [ ] Handler contains business logic (conditional checks, data transformation beyond extraction)
- [ ] Handler accesses DB directly or calls repository
- [ ] Service contains SQL queries or direct Knex calls (not via repository)
- [ ] Service imports another module's service directly (must go via `repository/api/{module}.js`)
- [ ] Repository contains business logic or validation
- [ ] DB repository (`repository/database/`) queries another module's tables directly

### 2. Handler Pattern
- [ ] Handler is not a curried factory (`fastify => async (request, reply) => {}`)
- [ ] Handler catches errors instead of letting them propagate
- [ ] `logTrace` not extracted from request
- [ ] Input not assembled as `{ ...body, ...params, ...query }`
- [ ] Reply does not use `reply.code(STATUS).send(response)`
- [ ] HTTP status code does not match design doc

### 3. Service Pattern
- [ ] `knex` not destructured from `fastify`
- [ ] Service does not accept `trx` via input for cross-module callers
- [ ] `const knex = input.trx || defaultKnex` pattern missing where service can be called cross-module
- [ ] Repository not instantiated via factory (`ModuleRepo()`)
- [ ] Repository function not called via `.call(knex, { input })` or `.call(trx, { input })`
- [ ] Multi-table operation missing transaction
- [ ] Transaction not committed/rolled back in try/catch pattern
- [ ] `dispatchAuditLog` not called after successful state-changing operation
- [ ] `dispatchAuditLog` called inside a transaction block (must be after commit)
- [ ] Audit log missing on any state-changing operation
- [ ] Raw error thrown instead of named error from `commons/errors/`

### 4. DB Repository Pattern
- [ ] Not a factory function (`function ModuleRepo() { ... return {}; }`)
- [ ] Does not use `const knex = this` binding
- [ ] Data transformation or business logic present
- [ ] `logQuery()` missing before any query
- [ ] Hardcoded table or column name strings (must use `model.js` constants)
- [ ] SQL string interpolation used (must use Knex parameterised bindings)
- [ ] Cross-module table queried directly

### 5. API Repository Pattern (`repository/api/{module}.js`)
- [ ] Another module's service imported directly in a service file instead of going through api repo
- [ ] API repo function does not accept `trx` parameter
- [ ] API repo function does not forward `trx` to the target service
- [ ] `// DISTRIBUTED_SEAM` comment block missing on any cross-module function
- [ ] Business logic present in api repo (must be pure pass-through)
- [ ] API repo file missing entirely when cross-module calls exist in the design doc

### 6. Schema Pattern
- [ ] `headers: { $ref: "request-headers#" }` missing
- [ ] Error response not using `$ref: "error#"`
- [ ] Enum values hardcoded as strings without matching `model.js` / constants
- [ ] `additionalProperties` not set to `false` on write operation bodies
- [ ] Schema defined inline in routes instead of a dedicated schema file

### 7. Mapper Pattern
- [ ] `apiToDb({ audit })` not called from `audit-mapper.js` before insert
- [ ] `updatedAudit({ audit })` not called for PATCH operations
- [ ] Business logic or DB access inside a mapper function
- [ ] `getAuditTimestamps()` not used — raw `Date.now()` or `moment()` called directly in service

### 8. Data Rules
- [ ] Hard delete (`DELETE FROM`) used instead of `status = 'DELETED'`
- [ ] `WHERE status != 'DELETED'` missing on read queries
- [ ] Credential data (`credential_hash`, `token_hash`, password) on entity table
- [ ] Timestamp generated from client request (never trusted)
- [ ] UUID generated in application layer (must be `gen_random_uuid()` at DB level)

### 9. Auth Rules
- [ ] `entity_type` read from request body instead of JWT
- [ ] Entity status only checked via JWT claim on sensitive route (must re-fetch from DB)
- [ ] Refresh token reuse allowed (must revoke old session before issuing new)

### 10. Naming Conventions
- [ ] Module folder name is plural (must be singular kebab-case — `user/`, not `users/`)
- [ ] DB table name is plural (must be singular snake_case — `user`, not `users`)
- [ ] Route path is plural (must be singular kebab-case — `/user`, `/user/:id`, not `/users`)
- [ ] File not named `{action}-{module}.js` (kebab-case)
- [ ] Handler/service function not `camelCase`
- [ ] Repository factory not `PascalCase`
- [ ] Enum or constant not `ALL_CAPS_SNAKE_CASE`

### 11. Error Handling
- [ ] New error object created inline (must use `commons/errors/`)
- [ ] Stack trace or internal message exposed in response
- [ ] Login/auth error distinguishes "user not found" from "wrong password"
- [ ] Error response not using the standard envelope: `{ errors: [{ code, title, message }] }`

---

## Output Format

### Summary
```
Files reviewed: N
Issues found: N (Critical: N, Warning: N)
```

### Issues

For each issue:
```
[CRITICAL | WARNING] {Category} — {File}:{line}
Rule violated: {exact rule from system.md}
Found: {what the code does}
Expected: {what it should do}
Fix:
  {corrected code snippet or instruction}
```

- **CRITICAL**: violates an architectural rule (layer boundary, transaction, hard delete, credential isolation, missing audit dispatch, direct cross-module service import, missing DISTRIBUTED_SEAM)
- **WARNING**: violates a pattern rule (naming, missing logQuery, missing additionalProperties, wrong HTTP status code, etc.)

### Clean categories
List any review categories where no issues were found.

---

## After Review — Escalation Path

### If CRITICAL issues are found:
1. Do not proceed to merge or deploy
2. Return to `design-to-code.md` — re-run it with the issue list appended as a correction prompt:
   ```
   Re-implement the following files, fixing these CRITICAL issues:
   {paste issue list}
   @docs/design/{NN}-{name}-module.design.md
   ```
3. Re-run this review after the fix

### If only WARNING issues are found:
1. Run `refactor.md` to clean up pattern violations without changing behaviour
2. Re-run this review after the refactor

### If no issues are found:
1. Proceed to `test.md` to generate unit tests

---

## Constraints

- Report every issue — do not suppress warnings
- Do not suggest style improvements outside the rules
- Do not approve code that has any CRITICAL issues
- If the design doc was provided, also flag any deviation from the design doc's API contracts, DB schema, service steps, or cross-module interaction map