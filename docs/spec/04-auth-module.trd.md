# Module: Auth Domain

**Owner:** Lead Engineer — Auth Module
**Depends on:** User Domain, Customer Domain, OTP Engine
**Referenced by:** All protected routes (via JWT guard)

---

## Context

Auth domain is the **orchestrator of identity**. It owns credentials and sessions for both `users` and `customers`. It is the only module that talks to `auth_credentials` and `auth_sessions` directly.

All four login methods are supported:
- `phone_number + OTP` — customer default
- `email + OTP` — customer alternate
- `email + password` — user default
- `phone_number + password` — user alternate

Login method is determined by what the caller sends — not by a config flag. Auth domain routes to the correct verification path based on the request shape.

This module owns: `auth_credentials`, `auth_sessions`
This module calls: OTP Engine (`/otp/verify`) for OTP-based flows

---

## Enums

```typescript
CredentialType:  PASSWORD | OTP | GOOGLE | GITHUB
EntityType:      USER | CUSTOMER
EntityStatus:    VERIFICATION_PENDING | ACTIVE | INACTIVE | DELETED
DeliveryChannel: SMS | EMAIL
```

---

## Schema

### `auth_credentials`

One row per `(entity_id, credential_type, identifier)` combination. A customer can have both phone+OTP and email+password — each is a separate row.

```sql
CREATE TABLE auth_credentials (
  credential_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type      TEXT NOT NULL,
  entity_id        UUID NOT NULL,
  identifier       TEXT NOT NULL,
  -- the email or phone_number this credential is tied to
  credential_type  TEXT NOT NULL,
  credential_hash  TEXT,
  -- bcrypt hash for PASSWORD · null for OTP and OAuth
  provider_id      TEXT,
  -- external uid for OAuth providers · null for PASSWORD and OTP
  is_verified      BOOLEAN NOT NULL DEFAULT false,
  expires_at       TIMESTAMPTZ,
  -- null for permanent credentials
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (entity_id, credential_type, identifier)
);

CREATE INDEX idx_auth_cred_entity     ON auth_credentials (entity_id, entity_type);
CREATE INDEX idx_auth_cred_identifier ON auth_credentials (identifier, credential_type);
```

**Design notes:**
- `identifier` column makes the unique constraint cover `(entity_id, credential_type, identifier)` — a customer can have both `(OTP, phone)` and `(OTP, email)` as separate rows.
- `credential_hash` is null for OTP — OTP codes are never stored here. They live in `verification_challenges`.
- `OTP` credential type row signals "this identifier uses OTP auth" — `is_verified` tracks whether the identifier has ever been verified.
- On first successful OTP verification, flip `is_verified = true` on the matching `auth_credentials` row AND flip entity `status = ACTIVE` if currently `VERIFICATION_PENDING` — both in the same transaction.

---

### `auth_sessions`

One row per active session. Single-use refresh tokens — rotated on every refresh call.

```sql
CREATE TABLE auth_sessions (
  session_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type   TEXT NOT NULL,
  entity_id     UUID NOT NULL,
  token_hash    TEXT NOT NULL,
  -- SHA-256 hash of the refresh token UUID
  device_info   JSONB,
  -- { "ua": "...", "ip": "...", "device_type": "mobile" }
  expires_at    TIMESTAMPTZ NOT NULL,
  -- now() + 30 days
  revoked_at    TIMESTAMPTZ,
  -- null = active · non-null = revoked
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_auth_sess_entity ON auth_sessions (entity_id, entity_type);
CREATE INDEX idx_auth_sess_active ON auth_sessions (expires_at)
  WHERE revoked_at IS NULL;
```

---

## JWT Design

```
Access token  — 15 minutes · signed HS256 or RS256
Refresh token — 30 days · UUID stored as SHA-256 hash in auth_sessions

Access token payload:
{
  "sub": "<entity_id>",
  "entity_type": "USER" | "CUSTOMER",
  "user_type": "STAFF" | "ADMIN",    -- users only · omitted for customers
  "roles": ["CASHIER", "VIEWER"],    -- users only · omitted for customers
  "iat": <epoch>,
  "exp": <epoch>
}
```

**Auth guard behavior (preHandler hook):**
- Verify JWT signature and expiry.
- Reject if entity `status != ACTIVE` — fetch from DB on every request or embed in token and re-validate on sensitive routes.
- For role-protected routes — check `roles[]` in token payload.
- Never trust `entity_type` from request body for protected operations — always read from JWT.

---

## APIs

Base path: `/api/v1`

---

### `POST /auth/user/login`

Email + password login for internal staff.

**Auth:** None

**Flow:**
1. Fetch `auth_credentials` where `entity_type = USER`, `credential_type = PASSWORD`, `identifier = email`.
2. Return `401` if no credential row found — do not reveal whether email exists.
3. Fetch user — return `403` if `status = INACTIVE` or `DELETED`.
4. Compare submitted password against `credential_hash` using bcrypt — return `401` on mismatch.
5. Create `auth_sessions` row — generate UUID refresh token, store SHA-256 hash.
6. Sign and return JWT access token + refresh token.
7. Write to `audit_log` (`action = user.login`).

**Request:**
```json
{
  "email": "ravi@company.com",
  "password": "plaintext"
}
```

**Response `200`:**
```json
{
  "access_token": "<jwt>",
  "refresh_token": "<uuid>",
  "expires_in": 900,
  "entity": {
    "user_id": "<uuid>",
    "user_name": { "first_name": "Ravi", "last_name": "Kumar" },
    "email": "ravi@company.com",
    "user_type": "STAFF",
    "roles": ["CASHIER"]
  }
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Missing email or password |
| `401` | Invalid credentials (email not found or wrong password — same message, don't distinguish) |
| `403` | Account INACTIVE or DELETED |

---

### `POST /auth/customer/login`

OTP-based login for customers. Delegates verification to OTP Engine.

**Auth:** None

**Flow:**
1. Call `POST /otp/verify` internally — pass `challenge_id` and `code`. Return OTP engine errors directly if verification fails.
2. On successful verification — fetch customer by `entity_id` returned from OTP engine.
3. Return `403` if customer `status = INACTIVE` or `DELETED`.
4. Upsert `auth_credentials` — set `is_verified = true` for `(entity_id, OTP, delivery_address)`.
5. If customer `status = VERIFICATION_PENDING` — set `status = ACTIVE`. All in same transaction.
6. Create `auth_sessions` row — generate UUID refresh token, store SHA-256 hash.
7. Sign and return JWT access token + refresh token.
8. Write to `audit_log` (`action = customer.login`).

**Request:**
```json
{
  "challenge_id": "<uuid>",
  "code": "482910"
}
```

**Response `200`:**
```json
{
  "access_token": "<jwt>",
  "refresh_token": "<uuid>",
  "expires_in": 900,
  "entity": {
    "customer_id": "<uuid>",
    "customer_name": { "first_name": "Ankit", "last_name": "Shah" },
    "phone_number": "+919876543210",
    "status": "ACTIVE"
  }
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Invalid code |
| `403` | Account INACTIVE or DELETED |
| `404` | Challenge not found |
| `410` | Challenge expired or already used |
| `429` | Max OTP attempts exceeded |

---

### `POST /auth/refresh`

Rotate access token. Works for both users and customers. Single-use refresh token.

**Auth:** None

**Flow:**
1. Hash submitted refresh token (SHA-256) — look up matching `auth_sessions` row.
2. Return `401` if not found, `revoked_at IS NOT NULL`, or `expires_at < now()`.
3. Revoke old session — set `revoked_at = now()`.
4. Create new `auth_sessions` row — new refresh token UUID, new hash.
5. Re-fetch entity to get latest `status`, `roles` (user) — do not reuse stale JWT claims.
6. Sign and return new access token + new refresh token.

**Request:**
```json
{ "refresh_token": "<uuid>" }
```

**Response `200`:**
```json
{
  "access_token": "<jwt>",
  "refresh_token": "<uuid>",
  "expires_in": 900
}
```

**Errors:**
| Code | Reason |
|---|---|
| `401` | Token not found, expired, or already revoked |

---

### `POST /auth/logout`

Revoke current session. Works for both users and customers.

**Auth:** Required

**Flow:**
1. Extract `entity_id` and `entity_type` from JWT.
2. Hash the submitted refresh token — find matching `auth_sessions` row.
3. Set `revoked_at = now()`.
4. Write to `audit_log` (`action = entity.logout`).

**Request:**
```json
{ "refresh_token": "<uuid>" }
```

**Response `204`:** No content.

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated or token already revoked |

---

### `POST /auth/logout/all`

Revoke all active sessions for the caller. Useful for "logout everywhere".

**Auth:** Required

**Flow:**
1. Extract `entity_id` and `entity_type` from JWT.
2. Set `revoked_at = now()` on all `auth_sessions` rows where `entity_id` matches and `revoked_at IS NULL`.
3. Write to `audit_log` (`action = entity.logout_all`).

**Response `204`:** No content.

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
