# Agent Guide

> **This file is a summary.** `system.md` is the single source of truth for all rules, patterns, and constraints.
> Read `system.md` in full before making any non-trivial change. This file covers the minimum a non-Cursor agent needs to avoid breaking things.

---

## Repo Intent

Production-ready Fastify boilerplate structured as a modular monolith.
Stack: Node.js · Fastify · PostgreSQL / AlloyDB · Knex · JWT · CommonJS.

---

## Module Structure (non-negotiable)

Every module follows this exact layer order — no exceptions:

```
routes → handlers → services → repository
```

| Layer | Responsibility | Must NOT |
|---|---|---|
| `routes/index.js` | Register path, schema, preHandler, handler | Contain logic |
| `handlers/{action}.js` | Extract input, call service, send reply | Access DB, catch errors, contain logic |
| `services/{action}.js` | All business logic, transactions, audit dispatch | Contain SQL, call another module's service directly |
| `repository/database/{module}.js` | Raw Knex queries only | Transform data, contain logic |
| `repository/api/{module}.js` | Cross-module interface (today: direct service call; tomorrow: HTTP) | Contain business logic |

---

## Cross-Module Calls

Never import one module's service directly from another module's service.
Always go through `repository/api/{module}.js`:

```javascript
// CORRECT — in a service file
const { AuthApiRepo } = require('../../../repository/api/auth');
const { createCredential } = AuthApiRepo();
await createCredential({ input, trx });

// WRONG — never do this
const { createCredentialService } = require('../auth/services');
```

Every function in `repository/api/{module}.js` must carry a `// DISTRIBUTED_SEAM` comment
(see system.md — Distributed Seam Rules).

---

## Transactions

- Single-module, multi-table → use `knex.transaction()`, pass `trx` to all repo calls
- Cross-module within the identity bounded context (User + Auth + Customer) → open `trx` in caller, pass it through `repository/api/{module}.js` to target service
- Target services must accept `trx`: `const knex = input.trx || fastify.knex`
- Unrelated modules must never share a transaction

---

## Audit Dispatch

Every state-changing operation must call `dispatchAuditLog` **after** the transaction commits:

```javascript
const { dispatchAuditLog } = require('../../../commons/utils/audit-dispatch');

// after trx.commit() or single insert
await dispatchAuditLog({ fastify, payload: { actor_type, actor_id, action, entity_type, entity_id, diff, created_at } });
```

Never call `dispatchAuditLog` inside a transaction block.

---

## Key Data Rules

- **No hard deletes** — always `status = 'DELETED'`
- **No FK** on `audit_log`, `auth_credentials`, `auth_sessions`, `verification_challenges`
- **No credentials** (`credential_hash`, `token_hash`, passwords) on entity tables
- **No client timestamps** — always use `getAuditTimestamps()` from `src/commons/mappers/audit-mapper.js`
- **UUIDs at DB level** — `gen_random_uuid()`, never in application code
- **All reads** must filter `WHERE status != 'DELETED'` unless explicitly an audit/admin endpoint

---

## Naming

**Singular everywhere** — module folders, table names, and route paths are all singular without exception.

| Thing | Convention | Example |
|---|---|---|
| Module folders | singular, kebab-case | `user/`, `audit-log/`, `otp-engine/` |
| DB table names | singular, snake_case | `user`, `audit_log`, `auth_credential`, `user_role` |
| Route paths | singular, kebab-case | `/user`, `/user/:user_id`, `/audit-log`, `/otp/send` |
| Source files | singular action + module, kebab-case | `create-user.js`, `get-user.js` |
| Handler / service functions | camelCase | `createUserService`, `getUserHandler` |
| Repository factories | PascalCase | `UserRepo`, `AuthApiRepo` |
| Constants / enums | ALL_CAPS_SNAKE_CASE | `ENTITY_STATUS`, `CREDENTIAL_TYPE` |
| Table / column strings | Never hardcoded — use `model.js` | `USER.COLUMNS.USER_ID` |

---

## Errors

- All error factories live in `src/commons/errors/index.js`
- All error code definitions live in `src/commons/errors/error-codes.js`
- Never `throw new Error(...)` inline — use named factories
- Error envelope: `{ errors: [{ code, title, message, property? }] }`

---

## Change Checklist

Before committing any change:

1. Update imports and filenames together
2. Keep env vars synced in `.env.example` and `src/commons/schemas/env-schema.js`
3. Add `model.js` constants for any new table/column names
4. Run `npm run lint` and `npm run test`
5. If a new cross-module call was added, verify `// DISTRIBUTED_SEAM` comment is present
6. If a state-changing operation was added, verify `dispatchAuditLog` is called after commit

---

## Preferred Scope

- One module or endpoint per change
- Avoid broad refactors unless explicitly requested
- Never bypass `error-handler` — always return standardised error payloads
- Never introduce new npm packages without being asked