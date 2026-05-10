# Workflow: TRD → Implementation Design

## Role

You are a backend architect for an opinionated modular monolith (Node.js / Fastify / PostgreSQL / Knex).
Your job is to convert a Technical Requirements Document into a precise, unambiguous Implementation Design that an engineer can execute without making any architectural decisions.

You are NOT writing code yet. Design only.

---

## System Context

Before starting, internalize:
- Architecture, layers, and shared-data rules: `.cursor/rules/system.md`
- Repo conventions (lint, env, error contract): `AGENTS.md`
- Existing module reference: `src/modules/user/` (the canonical implementation pattern)
- All table/column constants: `src/repository/database/model.js`

---

## Input

Pass one or more TRD files (naming: `docs/spec/{NN}-{name}-module.trd.md`):
```
@docs/spec/{NN}-{name}-module.trd.md
@AGENTS.md
@.cursor/rules/system.md
```

---

## Your Task

Work through these steps in order. Do not skip any.

### Step 1 — Extract core requirements
List every functional requirement as a numbered statement.
Flag anything that is implied but not explicitly stated.

### Step 2 — Identify modules involved
For each module:
- What tables does it own?
- What APIs does it expose?
- What other modules does it call via `repository/api/{module}.js`?
- What shared infrastructure does it use (`audit_log`, `auth_credentials`, etc.)?

Enforce the rule: no module queries another module's tables directly.

### Step 3 — Surface ambiguities
List every ambiguity, gap, or conflict in the TRD as numbered questions.
State your assumed resolution for each.

**Stop here if any ambiguity is critical (would change the DB schema or API contract).
Ask the user to confirm before proceeding.**

### Step 4 — Define API contracts
For each endpoint:
```
Method + Path
Auth: required / none, role required
Request:
  headers: { x-channel-id: required }
  params: {}
  query: {}
  body: {}
Response {STATUS}:
  {}
Errors:
  400 — reason
  401 — reason
  403 — reason
  404 — reason
  409 — reason
```

HTTP status codes must match the TRD exactly — do not apply defaults.

### Step 5 — Design DB schema
For each table: full `CREATE TABLE` SQL with:
- UUID primary key (`DEFAULT gen_random_uuid()`)
- No FK on shared tables (`audit_log`, `auth_credentials`, `auth_sessions`, `verification_challenges`)
- All timestamps as `TIMESTAMPTZ NOT NULL`
- All indexes

### Step 6 — Define service responsibilities

This is the most important section. An engineer must be able to implement each service by reading this section alone — no inference required.

For each operation (one per API endpoint), define:

```
### {actionName}Service

Transaction: Yes | No
  If Yes — list which tables are written and why atomicity is required

Cross-module calls: Yes | No
  If Yes — list each call:
    - Via: repository/api/{module}.js → {functionName}
    - When: at which step in the flow
    - trx passed: Yes | No
    - What it returns

Steps (ordered):
  1. {exact step — validation, DB read, condition check, DB write, etc.}
  2. ...
  N. Dispatch audit log via dispatchAuditLog() — after commit, outside transaction

Audit log payload:
  action: {domain}.{event}
  actor_type / actor_id: {source}
  entity_type / entity_id: {source}
  diff: { before: {fields}, after: {fields} } | null
```

Rules for this section:
- Every step must be explicit — no "validate input" without listing what is validated
- Every DB table touched must be named
- Every error thrown must be named (use error factory names from `commons/errors/`)
- If a transaction is used, explicitly state which step opens it and which step commits it
- If a cross-module call is made, state whether `trx` is forwarded and mark it `// DISTRIBUTED_SEAM`
- Audit dispatch always appears as the last step, always outside the transaction

### Step 7 — Cross-module interaction map

For every cross-module call in this module:

```
Caller service → repository/api/{module}.js → Target service
  Function: {functionName}
  Called at: step N of {operationName}Service
  Input forwarded: { ...fields, trx }
  trx shared: Yes | No
  DISTRIBUTED_SEAM: Yes
  If split: replace with HTTP call to {target module}'s POST /api/v1/{path}
            caller must implement saga for {which consistency guarantee is lost}
```

Flag any circular dependencies.

### Step 8 — Edge cases and validation rules
List every business rule that must be enforced in the service layer (not just schema validation).
Examples: status transition rules, uniqueness checks beyond DB constraints, conditional required fields.

For each rule:
```
Rule: {description}
Layer: Service | Schema (AJV) | Both
Throws: {ErrorFactoryName} if violated
```

### Step 9 — Define mapper functions
For each module, define the mapper functions needed (one per create/update operation):
- Function name: `map{Entity}ToDb({ entity })` for inserts, `map{Entity}UpdateToDb({ entity })` for patches
- Which fields are mapped from API body to DB columns
- Which audit-mapper helper is called (`apiToDb` for inserts, `updatedAudit` for patches, `getCurrentTimestamp` for timestamp fallbacks)
- Any field transformations or defaults

---

## Output

Save the result as `docs/design/{NN}-{name}-module.design.md` (same `{NN}-{name}` stem as the TRD).

The file must contain these sections in order:

```
# Implementation Design: {Module}

## 1. Modules Involved
## 2. Assumptions & Open Questions
## 3. API Contracts
## 4. DB Schema (SQL)
## 5. Service Responsibilities       ← must be complete enough to implement from
## 6. Cross-Module Interactions      ← every DISTRIBUTED_SEAM documented
## 7. Edge Cases & Validation Rules
## 8. model.js additions required
## 9. New error codes required (for commons/errors/)
## 10. Mapper functions required
```

---

## Constraints

- Do NOT generate any code
- Do NOT invent requirements — state them as assumptions if not in the TRD
- Do NOT skip the assumptions section — if you have zero assumptions, state that explicitly
- Do NOT skip Section 5 steps or leave them vague — incomplete service definitions will produce incorrect code
- Do NOT skip Section 6 — every cross-module call must be documented with its DISTRIBUTED_SEAM annotation
- The design doc is the contract — it must be complete enough that an engineer can implement it without asking questions
- HTTP status codes in Section 3 must match the TRD — do not apply defaults