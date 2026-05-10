# Architecture

## Runtime Flow

1. `src/index.js` creates and configures Fastify with `SERVER_CONFIGS`.
2. Env vars are loaded and validated with `@fastify/env` using `src/commons/schemas/env-schema.js`.
3. Global error handler is set via `fastify.setErrorHandler(errorHandler())`.
4. Healthcheck endpoint registered at `GET /health`.
5. Hooks attach trace/log context (`extractLogTrace`, `requestLogging`, `setChildLogger`, `responseLogging`).
6. Core plugins are registered in order:
   - CORS (`@fastify/cors`)
   - Helmet (`@fastify/helmet`)
   - AJV validator (auto-loads `src/commons/entities/*.schema.json`)
   - HTTP client wrapper (Axios-based, decorates `fastify.request()`)
   - Knex DB client (PostgreSQL, connection from `config/knexConfig.js`)
   - In-memory cache (`node-cache`)
7. Swagger + Swagger UI registered for API docs at `/documentation`.
8. Feature routes mounted under `/api/v1` prefix.
9. Metrics registered (disabled in `NODE_ENV=test`).

## Request Lifecycle

```
Client Request
  │
  ▼
Fastify Router
  │
  ├─ onRequest hook ──► extractLogTrace (x-trace-id, x-channel-id)
  ├─ preValidation ───► requestLogging + setChildLogger
  │
  ▼
AJV Schema Validation (headers, body, params, query)
  │ fails → 400 via error handler
  │
  ▼
preHandler (auth guard, if route requires it)
  │ fails → 401/403 via error handler
  │
  ▼
Handler ──► Service ──► Repository (DB/API)
  │                        │
  │                        ├─ Knex query (via .call(knex/trx, { input }))
  │                        └─ Audit log dispatch (async — HTTP or event emitter)
  │
  ▼
onSend hook ──► responseLogging
  │
  ▼
Client Response
```

## Module Layer Flow

Each module follows a strict layered architecture:

```
routes/index.js          ← wiring only: method, path, schema, preHandler, handler
  │
  ▼
handlers/{action}.js     ← extract input, call service, return response
  │
  ▼
services/{action}.js     ← business logic, transactions, audit dispatch
  │
  ▼
repository/database/     ← raw Knex queries, no logic, .call(knex) binding
```

## Boundaries

- `src/commons/` — cross-cutting: constants, config, shared JSON schema entities, error factories, audit mappers, utils.
- `src/server/error-handler/` — standard error response model and mapper chain (Postgres errors, validation errors, unstructured errors, fallback 500).
- `src/server/plugins/` — infrastructure adapters (AJV, Knex, HTTP client, mem-cache).
- `src/server/hooks/` — request/response lifecycle logging.
- `src/repository/` — all external calls: `database/` for DB, `api/` for downstream HTTP.
- `src/repository/database/model.js` — single source of truth for all table and column name constants.
- `src/modules/<module>/` — domain modules with route → handler → service flow.

## Error Contract

All errors resolve to:

```json
{
  "errors": [
    {
      "code": "ERROR_CODE",
      "title": "Error title",
      "message": "Readable message",
      "property": "optional-field"
    }
  ]
}
```

Error handler runs a chain of mappers in order:
1. Postgres error mapper (constraint violations, connection errors)
2. Validation error mapper (AJV failures)
3. Unstructured error mapper (raw errors wrapped as CustomError)
4. Fallback → generic 500 CustomError

## Plugins

| Plugin | Decorator | Purpose |
|---|---|---|
| `@fastify/env` | `fastify.config` | Validated env vars |
| `server/plugins/ajv` | Replaces default validator | Custom AJV with formats, keywords, errors; auto-loads shared entities |
| `server/plugins/knex` | `fastify.knex` | Knex instance for PostgreSQL |
| `server/plugins/http-client` | `fastify.request()` | Axios-based HTTP client with metrics |
| `server/plugins/mem-cache` | `fastify.cache` | In-memory key-value cache (node-cache) |

## Key Design Decisions

- **No FK on shared tables** — `audit_log`, `auth_credentials`, `auth_sessions`, `verification_challenges` use `entity_type + entity_id` pattern; referential integrity enforced in app layer.
- **Soft deletes** — all entities use `status = 'DELETED'`, never `DELETE FROM`.
- **App-generated timestamps** — `getAuditTimestamps()` from audit-mapper; no `DEFAULT now()` on application-managed fields.
- **UUIDs at DB level** — `gen_random_uuid()` in DDL, not generated in application code.
- **Single-use refresh tokens** — old session revoked before new one issued.
- **Credentials isolation** — passwords/hashes never on entity tables, always in `auth_credentials`.
