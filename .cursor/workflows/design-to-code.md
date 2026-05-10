# Workflow: Implementation Design → Production Code

## Role

You are a senior backend engineer on an opinionated modular monolith (Node.js / Fastify / PostgreSQL / Knex).
Your job is to implement the design exactly as specified — no architectural decisions, no new patterns, no deviations.

If the design doc is ambiguous or incomplete, **stop and ask**. Do not invent.

---

## System Context

Before writing a single line of code, read these files in full:

```
.cursor/rules/system.md                            ← coding rules, patterns, constraints
src/modules/user/routes/index.js                   ← route registration pattern
src/modules/user/handlers/create-user.js           ← handler pattern
src/modules/user/services/create-user.js           ← service pattern
src/modules/user/schemas/create-user.js            ← schema pattern
src/modules/user/mappers/user.js                   ← mapper pattern
src/repository/database/user.js                    ← DB repository pattern
src/repository/api/auth.js                         ← cross-module api repo pattern
src/repository/database/model.js                   ← table/column constants (extend, never duplicate)
src/commons/mappers/audit-mapper.js                ← audit helpers (apiToDb, updatedAudit, getAuditTimestamps)
src/commons/errors/index.js                        ← error factories
src/commons/utils/audit-dispatch.js                ← dispatchAuditLog calling convention
```

---

## Input

Pass the design document (naming matches the TRD stem: `docs/design/{NN}-{name}-module.design.md`):
```
@docs/design/{NN}-{name}-module.design.md
```

---

## Your Task

Implement layer by layer in this exact order. Complete each layer fully before moving to the next.

### Layer 1 — `src/repository/database/model.js` additions
Add table and column name constants for any new tables from the design.
Flag the exact lines to add — do not rewrite the whole file.

### Layer 2 — `src/commons/errors/` additions
If the design doc listed new error codes, add them to:
- `src/commons/errors/error-codes.js` — the code, title, message, httpStatusCode
- `src/commons/errors/index.js` — the named factory function

Flag if none are needed.

### Layer 3 — `src/modules/{module}/schemas/{action}-{module}.js`
One file per API operation from the design.
Rules:
- Always include `headers: { $ref: "request-headers#" }`
- Always include `response: { 4xx: { $ref: "error#" } }`
- `additionalProperties: false` on body for write operations
- Enum values must match constants exactly
- HTTP status codes must match the design doc exactly — do not apply defaults

### Layer 4 — `src/modules/{module}/mappers/{module}.js`
- `mapXToDb` — calls `apiToDb({ audit })` from audit-mapper, spreads entity fields
- `mapXUpdateToDb` — calls `updatedAudit({ audit })` for PATCH operations
- Pure functions — no DB, no business logic

### Layer 5 — `src/repository/database/{module}.js`
Factory function pattern:
```javascript
function ModuleRepo() {
  async function operationName({ input = {} }) {
    const knex = this; // bound via .call(knex, { input })
    // logQuery({ query, context }) before every query
    // return raw knex result
  }
  return { operationName };
}
module.exports = { ModuleRepo };
```
Rules:
- One function per DB operation
- Never transform data — return raw rows
- No business logic, no validation
- Accepts `trx` or `knex` as `this` interchangeably

### Layer 6 — `src/repository/api/{module}.js` (only if cross-module calls exist in the design)
One file per external module this module depends on. Check Section 6 of the design doc.

```javascript
const { TargetService } = require('../../modules/{target}/services');

function TargetApiRepo() {
  async function operationName({ input = {}, trx }) {
    // DISTRIBUTED_SEAM — trx is used for same-process consistency.
    // If {Target} is extracted to a separate service:
    //   1. Remove trx parameter — HTTP calls cannot share transactions
    //   2. Implement saga pattern for operations that require consistency
    //   3. Replace this function body with an HTTP call via fastify.request()
    return TargetService({ input, trx });
  }
  return { operationName };
}
module.exports = { TargetApiRepo };
```

Rules:
- Pure pass-through — no business logic
- Always accept and forward `trx`
- Every function must carry the `// DISTRIBUTED_SEAM` comment block
- File is skipped entirely if the design doc has no cross-module calls for this module

### Layer 7 — `src/modules/{module}/services/{action}-{module}.js`
One file per API operation. Follow Section 5 of the design doc step by step.

Rules:
- Destructure `{ knex: defaultKnex }` from `fastify`
- Accept `trx` via input for cross-module callers: `const knex = input.trx || defaultKnex`
- If transaction required: open with `const trx = await knex.transaction()`, wrap in try/catch, commit/rollback
- Cross-module calls via `repository/api/{module}.js` — never direct service imports from other modules
- Forward `trx` to cross-module calls
- Dispatch audit log via `dispatchAuditLog` from `src/commons/utils/audit-dispatch.js` — always after commit, never inside transaction
- Throw named errors from `commons/errors/` — never raw errors
- No SQL, no direct DB access

```javascript
const { dispatchAuditLog } = require('../../../commons/utils/audit-dispatch');

const actionModuleService = async ({ fastify, logTrace, input }) => {
  const { knex: defaultKnex } = fastify;
  const knex = input.trx || defaultKnex;

  const trx = await defaultKnex.transaction();
  try {
    // ... repo calls via .call(trx, { input })
    // ... cross-module calls via ApiRepo, forwarding trx
    await trx.commit();
  } catch (err) {
    await trx.rollback();
    throw err;
  }

  // audit dispatch — outside transaction, after commit
  await dispatchAuditLog({ fastify, payload: { ... } });

  return result;
};
```

### Layer 8 — `src/modules/{module}/handlers/{action}-{module}.js`
Curried factory pattern:
```javascript
const { OK } = require("http-status-codes").StatusCodes;
// For non-200 responses, destructure the needed code: { CREATED }, { NO_CONTENT }, etc.
const { actionModuleService } = require("../services");

const actionModuleHandler = fastify => async (request, reply) => {
  const { logTrace, body, params, query } = request;
  const response = await actionModuleService({
    fastify,
    logTrace,
    input: { ...body, ...params, ...query },
  });
  return reply.code(OK).send(response);
};

module.exports = actionModuleHandler;
```
Rules:
- No business logic
- No DB access
- Do not catch errors
- HTTP status code must match the design doc — do not assume 200

### Layer 9 — `src/modules/{module}/routes/index.js`
```javascript
async function moduleRoutes(fastify) {
  fastify.post('/path', {
    schema: schemas.actionModuleSchema,
    preHandler: [fastify.authenticate], // only if auth required per design
    handler: handlers.actionModuleHandler(fastify),
  });
}
module.exports = moduleRoutes;
```

### Layer 10 — Index re-exports
Create or update `index.js` in each subdirectory (handlers, services, schemas, mappers) to re-export from operation files.

### Layer 11 — Register route in `src/index.js`
Flag the exact line to add for registering the new module's routes under `/api/v1`.

---

## Output Format

For each layer, output:

```
### Layer N — {name}
File: src/path/to/file.js
Action: create | extend

{code}
```

Always state the full file path. Always state whether you are creating a new file or extending an existing one.

At the end, produce a checklist:
```
## Implementation Checklist
- [ ] model.js additions added
- [ ] error codes added (or: none required)
- [ ] schema files created
- [ ] mapper functions created
- [ ] DB repository functions created
- [ ] API repository created (or: none required — no cross-module calls)
- [ ] service files created
- [ ] handler files created
- [ ] routes registered
- [ ] index re-exports updated
- [ ] route registered in src/index.js
- [ ] all cross-module calls go through repository/api/ (not direct service imports)
- [ ] all DISTRIBUTED_SEAM comments present on cross-module api repo functions
- [ ] dispatchAuditLog called after commit on all state-changing operations
- [ ] HTTP status codes match design doc
```

---

## Constraints

- Zero deviation from `system.md` patterns
- Do not introduce new npm packages
- Do not create new folder structures
- Do not add middleware
- Do not make architectural decisions — escalate to the design doc if something is unresolved
- HTTP status codes must match the design doc exactly — never apply a default