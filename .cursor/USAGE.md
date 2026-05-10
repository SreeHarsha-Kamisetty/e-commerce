# Pipeline Usage Guide

This document lists the exact prompts to run each stage of the development pipeline in Cursor (or any AI-assisted IDE). The pipeline converts a rough idea into production code with review.

---

## Pipeline Overview

```
Ideate ──► TRD ──► Design ──► Migration ──► Code ──► Review ──► Test
                                                        │
                                                        ▼
                                                     Refactor
```

| Stage | Workflow/Prompt File | Artifact Produced |
|---|---|---|
| 1. Ideate → TRD | `.cursor/workflows/ideate-to-trd.md` | `docs/spec/{NN}-{name}-module.trd.md` |
| 2. TRD → Design | `.cursor/workflows/trd-to-design.md` | `docs/design/{NN}-{name}-module.design.md` |
| 3. Design → Migration | `.cursor/workflows/migration.md` | `migrations/{timestamp}_create_table_{name}.js` |
| 4. Design → Code | `.cursor/workflows/design-to-code.md` | Module files under `src/modules/{module}/` |
| 5. Review | `.cursor/workflows/review.md` | Issue report (no files changed) |
| 6. Test | `.cursor/prompts/test.md` | `*.test.js` files in `__tests__/` subdirectories within each layer folder |
| 7. Refactor | `.cursor/prompts/refactor.md` | Cleaned-up source files |

---

## Stage 1: Ideate → TRD

**When to use:** You have a rough feature idea and need to formalize it into a spec.

```
Using @.cursor/workflows/ideate-to-trd.md, convert these requirements into a TRD:

@docs/spec/01-user-module.trd.md
@.cursor/rules/system.md
@src/repository/database/model.js

Requirements:
- Users should be able to place orders
- Each order has line items with quantity and price
- Orders go through states: DRAFT → CONFIRMED → FULFILLED → CANCELLED
- Only ADMIN and MANAGER roles can confirm orders

Save output as docs/spec/05-order-module.trd.md
```

---

## Stage 2: TRD → Implementation Design

**When to use:** You have a finalized TRD and need an implementation design before coding.

```
Using @.cursor/workflows/trd-to-design.md, create an implementation design from this TRD:

@docs/spec/{NN}-{name}-module.trd.md
@AGENTS.md
@.cursor/rules/system.md
```

**What to expect:** The AI will ask for confirmation if it finds critical ambiguities in the TRD before producing the design doc.

---

## Stage 3: Design → Knex Migration

**When to use:** The design doc has been finalized and you need the DB migration before writing code.

```
Using @.cursor/workflows/migration.md, create a Knex migration for the SQL in:

@docs/design/{NN}-{name}-module.design.md
```

**After running:** Execute `npm run migrate` to apply.

---

## Stage 4: Design → Code

**When to use:** The design doc and migration are in place. Time to implement.

```
Using @.cursor/workflows/design-to-code.md, implement this design:

@docs/design/{NN}-{name}-module.design.md
```

**What to expect:** Code generated layer by layer: model.js additions, error codes, schemas, mappers, repository, services, handlers, routes, index re-exports, route registration.

---

## Stage 5: Review

**When to use:** Code is generated and you want to check it against the system rules before merging.

```
Using @.cursor/workflows/review.md, review this module:

@src/modules/{module}/routes/index.js
@src/modules/{module}/handlers/
@src/modules/{module}/services/
@src/modules/{module}/schemas/
@src/modules/{module}/mappers/
@src/repository/database/{module}.js
@src/repository/api/{module}.js         (if cross-module calls exist)
@docs/design/{NN}-{name}-module.design.md
```

**What to expect:** A structured report of CRITICAL and WARNING issues with exact rule citations and fix suggestions.

---

## Stage 6: Tests

**When to use:** Module code is reviewed and stable. Generate unit tests.

```
Using @.cursor/prompts/test.md, generate unit tests for:

@src/modules/{module}/services/
@src/modules/{module}/mappers/
@docs/design/{NN}-{name}-module.design.md
```

**After running:** Execute `npm run test` to verify.

---

## Stage 7: Refactor

**When to use:** Code works but needs structural cleanup to match conventions.

```
Using @.cursor/prompts/refactor.md, refactor:

@src/modules/{module}/
@src/repository/database/{module}.js
```

---

## Ad-hoc Prompts

### Add an endpoint to an existing module

```
Using @.cursor/workflows/design-to-code.md, add a GET /{module}/:id endpoint to the existing {module} module.

Design:
- Method: GET
- Path: /api/v1/{module}/:id
- Auth: required, role ADMIN or self
- Response 200: { ... fields ... }
- Errors: 401, 403, 404

Follow the existing patterns in @src/modules/user/
```

### Review a single file

```
Using @.cursor/workflows/review.md, review this file only:

@src/modules/{module}/services/{action}-{module}.js

Focus on: layer boundaries, transaction handling, audit logging, error types.
```

### Explain the architecture to a new contributor

```
Read these files and give me a walkthrough of the system architecture:

@docs/architecture.md
@.cursor/rules/system.md
@src/index.js
@AGENTS.md
```

### Create a new TRD from an existing module pattern

```
Using @.cursor/workflows/ideate-to-trd.md, create a TRD for a {feature} module.
It should follow the same pattern as the user module:

@docs/spec/01-user-module.trd.md

Requirements:
- {requirement 1}
- {requirement 2}
```

---

## Conventions

- **Workflows** (`.cursor/workflows/`) are multi-step pipelines that produce an artifact (document or code). They define a role, steps, and output format.
- **Prompts** (`.cursor/prompts/`) are single-shot instructions for a focused task (refactor, test, debug). They define a role, rules to enforce, and output format.
- **System rules** (`.cursor/rules/system.md`) is the single source of truth for all coding conventions. Every workflow and prompt reads it first.
- **AGENTS.md** is the lightweight version of system rules for non-Cursor AI agents (GitHub Copilot, Codex, etc.).
