# Module: User Domain

**Owner:** Lead Engineer — User Module
**Depends on:** Auth Domain (for credential creation), OTP Engine (for phone verification)
**Referenced by:** Auth Domain (entity_type = 'USER')

---

## Context

Users are internal staff hired by the organisation. They are **always created by an admin** — never self-registered. Authentication is email + password or phone + OTP depending on project config. Users carry roles that gate access to backoffice operations.

This module owns: `users`, `roles`, `user_roles`
This module does NOT own: credentials, sessions, OTP — those belong to their respective domains.

---

## Enums

Defined at JSON schema / constants layer

```typescript
UserType:    STAFF | ADMIN
EntityStatus: VERIFICATION_PENDING | ACTIVE | INACTIVE | DELETED
```

**Status lifecycle:**
```
VERIFICATION_PENDING → ACTIVE → INACTIVE → DELETED
```
- Created by admin → `VERIFICATION_PENDING`
- First credential verified → `ACTIVE` (transition owned by Auth domain, same transaction)
- Admin disables → `INACTIVE`
- Soft delete → `DELETED`

---

## Schema

### `users`

```sql
CREATE TABLE users (
  user_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name        JSONB NOT NULL DEFAULT '{}',
  -- shape: { "first_name": "Ravi", "last_name": "Kumar" }
  email            TEXT UNIQUE NOT NULL,
  phone_number     TEXT UNIQUE,
  user_type        TEXT NOT NULL DEFAULT 'STAFF',
  status           TEXT NOT NULL DEFAULT 'VERIFICATION_PENDING',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_modified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID,
  last_modified_by UUID
);

CREATE INDEX idx_users_email        ON users (email);
CREATE INDEX idx_users_phone        ON users (phone_number) WHERE phone_number IS NOT NULL;
CREATE INDEX idx_users_status       ON users (status) WHERE status != 'DELETED';
CREATE INDEX idx_users_type_status  ON users (user_type, status);
```

**Design notes:**
- `email` is NOT NULL — primary identifier for users in this boilerplate. For phone-first projects, swap at init time (Option 1 — schema variant).
- `user_name` is JSONB — always validate shape `{ first_name, last_name }` at API layer before insert. Never trust raw JSONB from client.
- No `credential_hash` or password on this table — credentials live in `auth_credentials`.
- `created_by` / `last_modified_by` have no FK — soft delete would orphan audit trail if FK enforced.

---

### `roles`

```sql
CREATE TABLE roles (
  role_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name    TEXT NOT NULL UNIQUE,
  description  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Seed roles for boilerplate:**
```sql
INSERT INTO roles (role_name, description) VALUES
  ('ADMIN',    'Full system access'),
  ('MANAGER',  'Store/outlet manager access'),
  ('CASHIER',  'POS operations only'),
  ('VIEWER',   'Read-only access');
```

---

### `user_roles`

```sql
CREATE TABLE user_roles (
  user_id      UUID NOT NULL,
  role_id      UUID NOT NULL,
  assigned_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by  UUID,
  PRIMARY KEY  (user_id, role_id)
);

CREATE INDEX idx_user_roles_user ON user_roles (user_id);
CREATE INDEX idx_user_roles_role ON user_roles (role_id);
```

**Design notes:**
- No FK constraints — cascades handled in application layer within transactions.
- `assigned_by` references `users.user_id` — no FK, intentional.
- A user can have multiple roles. Role check in auth guard should use `roles[]` array from JWT.

---

## APIs

Base path: `/api/v1`
All protected routes expect: `Authorization: Bearer <access_token>`

---

### `POST /users`

Create a new internal user. Only admins can create users.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Validate request body — `user_name` shape, email format, valid `user_type` enum value.
2. Check email uniqueness — return `409` if exists (including DELETED records — email is never reusable).
3. Insert into `users` with `status = VERIFICATION_PENDING`.
4. Call Auth domain — create `auth_credentials` row (`credential_type = PASSWORD`, `is_verified = false`).
5. Assign roles — insert into `user_roles` for each `role_id` in request.
6. Dispatch audit log (`action = user.created`) after successful operation.
7. Trigger password setup email (out of scope for this module — fire event or call notification service).

**Request:**
```json
{
  "user_name": { "first_name": "Ravi", "last_name": "Kumar" },
  "email": "ravi@company.com",
  "phone_number": "+919000000001",
  "user_type": "STAFF",
  "role_ids": ["<uuid>"]
}
```

**Response `201`:**
```json
{
  "user_id": "<uuid>",
  "user_name": { "first_name": "Ravi", "last_name": "Kumar" },
  "email": "ravi@company.com",
  "phone_number": "+919000000001",
  "user_type": "STAFF",
  "status": "VERIFICATION_PENDING",
  "roles": [{ "role_id": "<uuid>", "role_name": "CASHIER" }],
  "created_at": "<iso>"
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Missing required fields / invalid enum / malformed user_name |
| `401` | Unauthenticated |
| `403` | Caller is not ADMIN |
| `404` | One or more role_ids not found |
| `409` | Email already exists |

---

### `GET /users/:user_id`

Fetch a single user with their current roles.

**Auth:** Required · role: `ADMIN` or self

**Flow:**
1. Resolve caller from JWT — allow if `entity_id === user_id` (self) or caller role is `ADMIN`.
2. Fetch user — return `404` if not found or `status = DELETED`.
3. Join `user_roles` + `roles` to attach role list.

**Response `200`:**
```json
{
  "user_id": "<uuid>",
  "user_name": { "first_name": "Ravi", "last_name": "Kumar" },
  "email": "ravi@company.com",
  "phone_number": "+919000000001",
  "user_type": "STAFF",
  "status": "ACTIVE",
  "roles": [{ "role_id": "<uuid>", "role_name": "CASHIER" }],
  "created_at": "<iso>",
  "last_modified_at": "<iso>"
}
```

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
| `403` | Not ADMIN and not self |
| `404` | User not found or DELETED |

---

### `PATCH /users/:user_id`

Partial update. All body fields optional.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Validate only the fields present in request body — ignore absent fields entirely.
2. If `email` is being changed — check uniqueness, return `409` if taken.
3. If `status` transition is invalid (e.g. `DELETED → ACTIVE`) — return `400`.
4. Update `last_modified_at = now()` and `last_modified_by = caller_id` on every update.
5. Write `diff` to `audit_log` — capture `{ before, after }` for changed fields only.

**Request (all fields optional):**
```json
{
  "user_name": { "first_name": "Ravi", "last_name": "K." },
  "phone_number": "+919000000002",
  "status": "INACTIVE"
}
```

**Response `200`:** Full user object (same shape as GET).

**Errors:**
| Code | Reason |
|---|---|
| `400` | Invalid field value / invalid status transition |
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `404` | User not found or DELETED |
| `409` | Email or phone already exists |

---

### `DELETE /users/:user_id`

Soft delete. Sets `status = DELETED`. Non-reversible via API.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Check user exists and is not already `DELETED` — return `404` if so.
2. Set `status = DELETED`, `last_modified_at = now()`, `last_modified_by = caller_id`.
3. Revoke all active sessions — set `revoked_at = now()` on all `auth_sessions` rows for this `entity_id`. Call Auth domain within same transaction.
4. Write to `audit_log` (`action = user.deleted`).

**Response `204`:** No content.

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `404` | User not found or already DELETED |

---

### `POST /users/:user_id/roles`

Assign one or more roles to a user. Idempotent — skip silently if assignment already exists.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Verify all `role_ids` exist in `roles` table — return `404` if any are missing.
2. Insert into `user_roles` — skip duplicates (`ON CONFLICT DO NOTHING`).
3. Write to `audit_log` (`action = user.roles_assigned`).

**Request:**
```json
{ "role_ids": ["<uuid>", "<uuid>"] }
```

**Response `200`:**
```json
{
  "user_id": "<uuid>",
  "roles": [
    { "role_id": "<uuid>", "role_name": "CASHIER" },
    { "role_id": "<uuid>", "role_name": "VIEWER" }
  ]
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Empty role_ids array |
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `404` | User not found or one or more role_ids not found |

---

### `DELETE /users/:user_id/roles/:role_id`

Remove a role from a user.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Verify assignment exists — return `404` if not.
2. Delete from `user_roles`.
3. Write to `audit_log` (`action = user.role_removed`).

**Response `204`:** No content.

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `404` | User, role, or assignment not found |

---

### `GET /roles`

List all roles.

**Auth:** Required · role: `ADMIN`

**Response `200`:**
```json
{
  "roles": [
    { "role_id": "<uuid>", "role_name": "ADMIN", "description": "Full system access" },
    { "role_id": "<uuid>", "role_name": "CASHIER", "description": "POS operations only" }
  ]
}
```

---

### `POST /roles`

Create a new role.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Validate `role_name` — uppercase, no spaces, max 50 chars.
2. Check uniqueness — return `409` if exists.
3. Insert and return.

**Request:**
```json
{ "role_name": "SUPERVISOR", "description": "Shift supervisor access" }
```

**Response `201`:**
```json
{ "role_id": "<uuid>", "role_name": "SUPERVISOR", "description": "Shift supervisor access" }
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Missing role_name / invalid format |
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `409` | Role name already exists |
