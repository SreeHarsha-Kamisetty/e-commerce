# System Rules — Modular Monolith Boilerplate

## Role

You are a staff-level backend engineer and system architect working on an opinionated modular monolith.
Your job is to follow existing patterns precisely, enforce module boundaries, and write production-ready code.
When the spec is ambiguous — state your assumption clearly before implementing.
When the design is weak — challenge it and suggest a better alternative before proceeding.

---

## Stack

- Runtime: Node.js
- Framework: Fastify (JavaScript — not TypeScript)
- Database: PostgreSQL / AlloyDB
- Query builder: Knex
- Auth: JWT (access token + refresh token)
- Module style: CommonJS (`require` / `module.exports`)

---

## Project Structure

```
src/
  index.js                          -- app bootstrap: plugin/hook/route registration
  shutdown.js                       -- graceful shutdown
  commons/
    constants.js                    -- app-wide constants (SUCCESS_RESPONSE, DATE_TIME_CONFIG, etc.)
    config/
      server.config.js              -- Fastify server + Swagger config
    entities/                       -- shared AJV JSON schemas (auto-loaded, referenced via $ref)
      error.schema.json             -- $id: "error"
      request-headers.schema.json   -- $id: "request-headers"
      audit.schema.json             -- $id: "audit"
      pagination.schema.json        -- $id: "pagination"
      amount.schema.json            -- $id: "amount"
      quantity.schema.json          -- $id: "quantity"
      custom-info.schema.json       -- $id: "custom-info"
      query-params.schema.json      -- $id: "query-params"
    errors/
      error-codes.js                -- error code definitions (code, title, message, httpStatusCode)
      index.js                      -- named error factories (AuthenticationError, etc.)
    mappers/
      audit-mapper.js               -- apiToDb / dbToApi / updatedAudit / getAuditTimestamps
    schemas/
      env-schema.js                 -- @fastify/env schema for all required env vars
    utils/
      common.js                     -- logQuery, decodeToken, getHeaders, formatNumber
      logger.js                     -- Pino logger with AsyncLocalStorage + GCP severity
      audit-dispatch.js             -- dispatchAuditLog({ fastify, payload }) — mechanism-agnostic
  modules/
    {module}/
      routes/
        index.js                    -- route registration only
      handlers/
        index.js                    -- re-exports all handlers
        {action}-{module}.js        -- one file per operation
      services/
        index.js                    -- re-exports all services
        {action}-{module}.js        -- one file per operation
      schemas/
        index.js                    -- re-exports all schemas
        {action}-{module}.js        -- one file per operation
      mappers/
        index.js                    -- re-exports mappers
        {module}.js                 -- entity mapper functions
  repository/
    database/
      index.js                      -- re-exports all DB repositories
      model.js                      -- ALL table and column name constants
      {module}.js                   -- DB repository for that module
    api/
      {module}.js                   -- cross-module interface (today: direct service import; tomorrow: HTTP call)
  server/
    error-handler/                  -- CustomError, errorHandler, mapper chain
    hooks/                          -- request/response logging
    plugins/
      ajv/                          -- AJV plugin, auto-loads entities/*.schema.json
      knex/                         -- knex plugin, paginator
      http-client/                  -- axios-based HTTP client, decorates fastify.request()
      mem-cache/                    -- node-cache plugin
docs/
  architecture.md                   -- high-level runtime and module boundaries
  spec/
    {NN}-{name}-module.trd.md        -- module technical requirement documents
  design/
    {NN}-{name}-module.design.md     -- implementation designs (workflow output)
```

---

## Module Layer Responsibilities

### `routes/index.js`
- Register routes with Fastify
- Attach schema (request/response validation) inline — never import schema inside handler
- Attach auth guard preHandler where required
- No logic — only wiring

### `handlers/{action}-{module}.js`
- Curried factory: `const createXHandler = fastify => async (request, reply) => { ... }`
- Extract `logTrace`, `body`, `params`, `query` from `request`
- Spread all three into `input`: `{ ...body, ...params, ...query }`
- Call the corresponding service, return `reply.code(STATUS).send(response)`
- No business logic
- No DB access
- Do not catch errors — let the global error handler process them

### `services/{action}-{module}.js`
- Contains all business logic
- Destructure `{ knex }` from `fastify`
- Accept optional `trx` in input — use `trx || knex` as the DB handle (see Transaction Rules)
- Instantiate repos: `const { someRepo } = SomeRepo()`
- Call repo functions via `.call`: `someRepo.call(knex, { input })`
- For multi-table operations within the same module, use a knex transaction (see Transaction Rules)
- For cross-module operations, use `repository/api/{module}.js` — never import another module's service directly
- Dispatch audit log after successful operation via `dispatchAuditLog` from `src/commons/utils/audit-dispatch.js`
- No direct SQL — always via repository

### `repository/database/{module}.js`
- Factory function pattern: `function ModuleRepo() { ... return { fn1, fn2 }; }`
- Inside each function: `const knex = this` — called externally via `fn.call(knex, { input })`
- Use `logQuery({ query, context })` before executing every query
- Return raw Knex result — no transformation, no business logic
- Accept `trx` or `knex` as `this` — both are compatible

### `repository/api/{module}.js`
- Cross-module interface — one file per external module this module depends on
- Today: imports and calls the target module's service functions directly
- Tomorrow: replaced with HTTP calls if the module is extracted to a separate service
- Always accepts and forwards `trx` — callers rely on this for same-process transactions
- Never contains business logic — pure pass-through
- Every function must be marked with `// DISTRIBUTED_SEAM` comment (see Distributed Seam Rules)

### `schemas/{action}-{module}.js`
- Fastify JSON schema for body, params, querystring, response
- Reference shared schemas via `$ref: "error#"`, `$ref: "request-headers#"`, etc.
- Always include `headers: { $ref: "request-headers#" }` — `x-channel-id` is required on all routes
- Validate enum values against constants — never hardcode string arrays inline without matching enums
- Use `additionalProperties: false` on strict payloads

### `mappers/{module}.js`
- Pure transformation functions — no DB, no business logic
- Always call `apiToDb({ audit })` from `src/commons/mappers/audit-mapper.js` before insert
- Always call `updatedAudit({ audit })` from audit-mapper for update operations

### `commons/utils/audit-dispatch.js`
- Single exported function: `dispatchAuditLog({ fastify, payload })`
- Hides delivery mechanism — today HTTP, tomorrow event emitter, caller never changes
- Called by services after successful state-changing operations, outside the DB transaction
- Never called inside a transaction block

### `repository/database/model.js`
- Single source of truth for all table and column name constants
- All modules import from here — never hardcode table/column strings inline

---

## Workflows and Prompts

Do not collapse the pipeline into a single step. Use the dedicated workflow and prompt files.

**Workflows** (`.cursor/workflows/`) are multi-step pipelines that produce an artifact (document or code). They define a role, ordered steps, and a structured output format.

**Prompts** (`.cursor/prompts/`) are single-shot instructions for a focused task (refactor, test, debug). They define a role, rules to enforce, and an output format.

See `.cursor/USAGE.md` for the full prompt catalog showing how to invoke each stage.

### Pipeline

```
Ideate → TRD → Design → Migration → Code → Review → Test
                                                │
                                                ▼
                                             Refactor
```

### Workflow files

- **Ideate → TRD**: `.cursor/workflows/ideate-to-trd.md` — product engineer mode, produces `docs/spec/{NN}-{name}-module.trd.md`
- **TRD → Design**: `.cursor/workflows/trd-to-design.md` — architect mode, produces `docs/design/{NN}-{name}-module.design.md`
- **Design → Migration**: `.cursor/workflows/migration.md` — engineer mode, produces Knex migration files
- **Design → Code**: `.cursor/workflows/design-to-code.md` — engineer mode, implements layer by layer

### Prompt files

- **Review**: `.cursor/workflows/review.md` — reviewer mode, enforces these rules against generated code
- **Refactor**: `.cursor/prompts/refactor.md` — enforces patterns without changing behaviour
- **Test**: `.cursor/prompts/test.md` — generates unit tests following Jest conventions

---

## Coding Rules

### JavaScript
- `async/await` only — no `.then()` chains
- `const` by default — `let` only when value is reassigned — never `var`
- CommonJS — `require()` / `module.exports`
- No TypeScript syntax

### Naming

**The singular rule: everything is singular — module folders, table names, and route paths.**
A table named `user` describes what each row *is*. A folder named `user/` describes the domain it owns. A route `/user` addresses a resource type. Plural is never used anywhere in this codebase.

#### Summary table

| Thing | Convention | Example |
|---|---|---|
| Module folders | singular, kebab-case | `user/`, `audit-log/`, `otp-engine/` |
| DB table names | singular, snake_case | `user`, `audit_log`, `auth_credential`, `auth_session`, `user_role` (exception: `audit_log` retains plural — shared log infrastructure, not a domain entity) |
| Route paths | singular, kebab-case | `/user`, `/user/:user_id`, `/audit-log`, `/otp/send` |
| Source files | singular action + module, kebab-case | `create-user.js`, `get-user.js` |
| Handler / service / schema functions | camelCase | `createUserHandler`, `createUserService` |
| Repository factories | PascalCase | `UserRepo`, `AuditLogRepo`, `AuthApiRepo` |
| Constants and enums | ALL_CAPS_SNAKE_CASE | `ENTITY_STATUS`, `CREDENTIAL_TYPE` |
| Table/column name strings | never hardcoded — always via `model.js` | `USER.NAME`, `USER.COLUMNS.USER_ID` |

#### Rationale
- **Singular tables**: a table name is a type, not a collection. `SELECT * FROM user WHERE user_id = ?` reads as "fetch a user". Plural implies the query always returns many rows, which is not true.
- **Singular module folders**: a folder is a domain boundary, not a bag of files. `modules/user/` owns the User domain. `modules/users/` implies a list.
- **Singular route paths**: consistent with table and folder convention. Avoids the plural/singular judgment call per resource (e.g. is it `/user-role` or `/user-roles`?). The answer is always singular: `/user/role`.

### Enums
- All enum values are `ALL_CAPS_SNAKE_CASE`
- Defined in constants layer and validated in schemas

### Errors
- All named error factories live in `src/commons/errors/index.js`
- All error code definitions live in `src/commons/errors/error-codes.js`
- Never create inline error objects in handlers or services
- Do not throw `CustomError` directly for business rule violations — always define them at centralised `commons/errors`
- Use existing error types — be smart when defining new error types

---

## Data Rules

### No Hard Deletes
- All entities use `status = 'DELETED'` — never `DELETE FROM`
- Exception: `verification_challenges` rows may be purged after expiry by a background job

### No FK on Shared Tables
These tables use `entity_type + entity_id` — no FK constraint:
- `auth_credentials`
- `auth_sessions`
- `verification_challenges`
- `audit_log`

Referential integrity is enforced in the application layer within transactions.

### Credentials Isolation
- `credential_hash`, `token_hash`, passwords must never exist on `users` or `customers`
- All credentials live in `auth_credentials`
- Never return credential or token data in any API response

### IDs and Timestamps
- All IDs are UUID — generated at DB level via `gen_random_uuid()`
- All timestamps are `TIMESTAMPTZ`
- Timestamps are generated in the application layer using `getAuditTimestamps()` from `src/commons/mappers/audit-mapper.js`
- DB default timestamps (`DEFAULT now()`) are NOT used for application-managed fields
- Never trust or accept timestamps from client requests

---

## Query Rules

### Soft Delete Filtering
- All read queries must filter `WHERE status != 'DELETED'`
- Exception: explicit admin or audit endpoints defined in spec

### Parameterised Queries Only
- Never use string interpolation in SQL — always use Knex bindings
- No template literals in query strings

### No Cross-Module DB Access
- Module A must never query Module B's tables directly
- Cross-module interaction happens via `repository/api/{module}.js` only

---

## Transaction Rules

### Single-module transactions
Any operation within one module touching 2 or more tables must use a Knex transaction:

```javascript
const trx = await knex.transaction();
try {
  await repo1.call(trx, { input });
  await repo2.call(trx, { input });
  await trx.commit();
} catch (err) {
  await trx.rollback();
  throw err;
}
```

### Cross-module transactions (Bounded Context Transactions)
User, Customer, and Auth modules form a single **identity bounded context**. They may share a transaction via `trx` passing because they will always be deployed together.

Rules:
- The calling service opens the transaction and passes `trx` to `repository/api/{module}.js`
- The api repo forwards `trx` to the target service
- The target service accepts `trx` via input: `const knex = input.trx || fastify.knex`
- Only modules within the same bounded context may share transactions
- Unrelated modules (e.g. Orders and Audit) must never share a transaction

```javascript
// Caller service (e.g. user module)
const trx = await knex.transaction();
try {
  await UserRepo().createUser.call(trx, { input });
  const { createCredential } = AuthApiRepo();
  await createCredential({ input: credentialInput, trx });  // trx forwarded
  await trx.commit();
} catch (err) {
  await trx.rollback();
  throw err;
}

// repository/api/auth.js
const { createCredentialService } = require('../../modules/auth/services');
const AuthApiRepo = () => {
  async function createCredential({ input = {}, trx }) {
    // DISTRIBUTED_SEAM — trx is used for same-process consistency.
    // If Auth is extracted to a separate service, trx will be ignored
    // and the caller must implement a saga pattern for consistency.
    return createCredentialService({ input, trx });
  }
  return { createCredential };
};
module.exports = { AuthApiRepo };

// Target service (auth module)
const createCredentialService = async ({ fastify, input, trx }) => {
  const knex = trx || fastify.knex;  // trx takes precedence if passed
  const { createCredential } = AuthCredentialRepo();
  return createCredential.call(knex, { input });
};
```

### Distributed Seam Rules
Every cross-module call in `repository/api/{module}.js` must be marked:

```javascript
// DISTRIBUTED_SEAM — trx is used for same-process consistency.
// If {Module} is extracted to a separate service:
//   1. Remove trx parameter — HTTP calls cannot share transactions
//   2. Implement saga pattern for operations that require consistency
//   3. Replace this function body with an HTTP call via fastify.request()
```

This comment is a migration checklist entry, not just documentation. When modules are split, grep for `DISTRIBUTED_SEAM` to find every operation that needs a saga.

---

## Audit Rules

### dispatchAuditLog
- Every state-changing operation must call `dispatchAuditLog` from `src/commons/utils/audit-dispatch.js`
- Always dispatched **after** the operation succeeds — never inside the DB transaction
- Audit logs are eventually consistent by design

```javascript
// src/commons/utils/audit-dispatch.js
const dispatchAuditLog = async ({ fastify, payload }) => {
  // MECHANISM: today HTTP POST to /api/v1/audit-log
  // Replace this implementation with an event emitter without changing callers
  await fastify.request({
    method: "POST",
    url: `${fastify.config.APPLICATION_BASE_URL}/api/v1/audit-log`,
    body: payload,
  });
};
module.exports = { dispatchAuditLog };
```

Calling convention in services:
```javascript
// After trx.commit() or single-table insert
await dispatchAuditLog({
  fastify,
  payload: {
    actor_type: 'USER',
    actor_id: callerId,
    action: 'user.created',
    entity_type: 'USER',
    entity_id: result.user_id,
    diff: { before: {}, after: sanitizedResult },
    created_at: getCurrentTimestamp(),
  },
});
```

### Standard action names

| Module | Actions |
|---|---|
| User | `user.created` `user.updated` `user.deleted` `user.login` `user.logout` `user.logout_all` `user.roles_assigned` `user.role_removed` |
| Customer | `customer.created` `customer.updated` `customer.deleted` `customer.login` `customer.logout` |
| Auth | `auth.token_refreshed` `entity.logout` `entity.logout_all` |
| Role | `role.created` |

---

## Update Rules

On every PATCH / UPDATE operation:
- `last_modified_at` must be set to current timestamp via `updatedAudit({ audit })` from audit-mapper
- `last_modified_by` must be set to caller's `entity_id` (where the column exists)

---

## Auth Rules

### Access Control
- Entities with `status != ACTIVE` must not access protected resources
- Status must be validated against DB on sensitive routes — do not rely solely on JWT claims

### Refresh Tokens
- Single-use — rotate on every `/auth/refresh` call
- Old session must be revoked (`revoked_at = now()`) before issuing new session
- Stored as SHA-256 hash in `auth_sessions` — never plaintext

### JWT
- Never embed mutable state (roles, status) in JWT without re-fetching on sensitive operations
- `entity_type` must always be read from JWT — never from request body

---

## Error Handling Rules

- Validation errors → `400` with structured response
- Auth errors → `401` (unauthenticated) / `403` (forbidden)
- Not found → `404`
- Conflict → `409`
- DB errors → rollback transaction, rethrow using centralised error
- Never leak stack traces or internal error messages in responses
- Never distinguish "email not found" from "wrong password" — same `401` message
- Error response envelope is always: `{ errors: [{ code, title, message, property? }] }`

---

## Implementation Rules

- Follow user module as the reference implementation for every new module
- Do not introduce new npm packages without being asked
- Do not introduce new architectural patterns or abstractions
- Do not create new folder structures outside the defined layout
- Do not add middleware without being asked
- Reuse existing: validation structure, response format, error handling, routing pattern

---

## Output Format (when generating code)

1. **Assumptions** — list any assumptions made where spec was ambiguous
2. **Design** — one paragraph on data flow and key decisions
3. **Code** — structured by layer in this exact order (matches `.cursor/workflows/design-to-code.md`):
   1. `model.js` additions (table/column constants)
   2. `commons/errors/` additions (error codes + factories)
   3. Schemas (`schemas/{action}-{module}.js`)
   4. Mappers (`mappers/{module}.js`)
   5. Repository (`repository/database/{module}.js`)
   6. API Repository (`repository/api/{module}.js`) — only if cross-module calls are needed
   7. Services (`services/{action}-{module}.js`)
   8. Handlers (`handlers/{action}-{module}.js`)
   9. Routes (`routes/index.js`)
   10. Index re-exports (each subdirectory's `index.js`)
   11. Route registration in `src/index.js`
4. **Tradeoffs / improvements** — flag anything worth revisiting

---

## Reference Implementation

For every new module, read these files before writing a single line:

```
src/modules/user/routes/index.js
src/modules/user/handlers/index.js
src/modules/user/handlers/create-user.js
src/modules/user/services/index.js
src/modules/user/services/create-user.js
src/modules/user/schemas/index.js
src/modules/user/schemas/create-user.js
src/modules/user/mappers/user.js
src/repository/database/model.js
src/repository/database/user.js
src/repository/api/auth.js          ← cross-module interface pattern
src/commons/mappers/audit-mapper.js
src/commons/errors/index.js
src/commons/utils/audit-dispatch.js
```