# Module: Audit Log

**Owner:** All module leads — shared responsibility
**Depends on:** None
**Referenced by:** All state-changing modules (user, customer, auth, etc.)

---

## Context

`audit_log` is shared infrastructure. Every state-changing module is responsible for dispatching an audit log entry after the operation succeeds. It is append-only — no updates, no deletes.

This module owns:
- The `audit_log` table
- The `POST /api/v1/audit-log` HTTP endpoint (for external/async callers)

Cross-module writes happen via the `POST /api/v1/audit-log` HTTP endpoint or a future event emitter (delivery mechanism TBD). Audit logs are eventually consistent — not transactionally coupled to the state change. This TRD covers the table schema, the HTTP endpoint, and the standard action names used across the system.

---

## Enums

Defined at schema / constants layer:

```
ACTOR_TYPES: USER | CUSTOMER | SYSTEM
```

No status lifecycle — audit logs are immutable (no state transitions, no soft delete).

---

## Schema

### `audit_log`

```sql
CREATE TABLE audit_log (
  audit_log_id  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_type    TEXT        NOT NULL,
  actor_id      UUID,
  -- null when actor_type = SYSTEM (cron jobs, background workers)
  action        TEXT        NOT NULL,
  -- format: {domain}.{event} e.g. user.created, customer.login, role.assigned
  entity_type   TEXT,
  entity_id     UUID,
  diff          JSONB,
  -- shape: { "before": {}, "after": {} } — only changed fields
  created_at    TIMESTAMPTZ NOT NULL
  -- NO default — application MUST provide this value via getCurrentTimestamp()
);

CREATE INDEX idx_audit_actor  ON audit_log (actor_id, actor_type);
CREATE INDEX idx_audit_entity ON audit_log (entity_id, entity_type);
CREATE INDEX idx_audit_action ON audit_log (action, created_at DESC);
```

**Design notes:**
- No FK constraints — `audit_log` is shared infrastructure using `entity_type + entity_id` pattern.
- No `DEFAULT now()` on `created_at` — application generates timestamps via `getCurrentTimestamp()` from `src/commons/mappers/audit-mapper.js`.
- `actor_id` is nullable at DB level; nullability enforcement for `SYSTEM` type is in the AJV schema layer (`allOf` conditional).
- No `last_modified_at` / `last_modified_by` — audit logs are immutable, never updated.

---

## Standard Action Names

| Module | Action |
|---|---|
| User | `user.created` `user.updated` `user.deleted` `user.login` `user.logout` `user.logout_all` |
| User | `user.roles_assigned` `user.role_removed` |
| Customer | `customer.created` `customer.updated` `customer.deleted` `customer.login` `customer.logout` |
| Roles | `role.created` |
| Auth | `entity.logout` `entity.logout_all` `auth.token_refreshed` |

---

## APIs

Base path: `/api/v1`

---

### `POST /audit-log`

Create a new audit log entry. This is an internal endpoint — no JWT or role guard required.

**Auth:** None

**Flow:**
1. Validate request body — AJV enforces required fields, enum values, `additionalProperties: false`.
2. AJV `allOf` conditional enforces: if `actor_type = SYSTEM` then `actor_id` must be `null`.
3. Service validates `diff` key symmetry (if `diff` is present) — `Object.keys(diff.before)` must equal `Object.keys(diff.after)`.
4. Map input to DB format via `mapAuditLogToDb()` — falls back to `getCurrentTimestamp()` if `created_at` is missing.
5. Insert into `audit_log` via `AuditLogRepo.createAuditLog`.
6. Return the generated `audit_log_id`.

**Request:**
```json
{
  "actor_type": "USER",
  "actor_id": "<uuid>",
  "action": "user.created",
  "entity_type": "USER",
  "entity_id": "<uuid>",
  "diff": {
    "before": { "status": "ACTIVE" },
    "after": { "status": "INACTIVE" }
  },
  "created_at": "2026-03-22T12:00:00.000Z"
}
```

**Response `200`:**
```json
{
  "audit_log_id": "<uuid>"
}
```

**Errors:**

| Code | Reason |
|---|---|
| `400` | Missing required field (`actor_type`, `action`, `created_at`) |
| `400` | `actor_type` not one of `USER`, `CUSTOMER`, `SYSTEM` |
| `400` | `actor_type = SYSTEM` but `actor_id` is not null |
| `400` | `diff.before` and `diff.after` have different key sets |

---

## Cross-cutting Design Rules

These rules apply to all modules and are maintained in `.cursor/rules/system.md`.

Key rules affecting this module:
- Audit logs are eventually consistent; delivery mechanism is TBD — HTTP endpoint or event emitter (system.md — Audit Rules)
- No FK constraints on `audit_log` (system.md — Data Rules, No FK on Shared Tables)
- App-generated timestamps via `getCurrentTimestamp()`, no `DEFAULT now()` (system.md — Data Rules, IDs and Timestamps)
