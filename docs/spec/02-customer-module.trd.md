# Module: Customer Domain

**Owner:** Lead Engineer — Customer Module
**Depends on:** OTP Engine (for phone/email verification), Auth Domain (for credential creation)
**Referenced by:** Auth Domain (entity_type = 'CUSTOMER')

---

## Context

Customers are external individuals who purchase or subscribe. They are **always self-registered** — never created by an admin. Primary identifier is `phone_number` in this boilerplate variant. For email-first projects, swap schema at init time (see Option 1 — schema variants).

This module owns: `customers`
This module does NOT own: credentials, sessions, OTP challenges — those belong to their respective domains.

---

## Enums

Defined at JSON schema / constants layer.

```typescript
EntityStatus: VERIFICATION_PENDING | ACTIVE | INACTIVE | DELETED
Gender:       MALE | FEMALE | OTHER | PREFER_NOT_TO_SAY
```

**Status lifecycle:**
```
VERIFICATION_PENDING → ACTIVE → INACTIVE → DELETED
```
- Customer record created on first OTP send → `VERIFICATION_PENDING`
- First verification challenge completed → `ACTIVE` (transition owned by Auth domain, same transaction)
- Admin disables → `INACTIVE`
- Soft delete → `DELETED`

**Important:** `VERIFICATION_PENDING` customers should not be able to access any protected resource. Auth guard must reject tokens where entity `status != ACTIVE`.

---

## Schema

### `customers` — phone-first variant

```sql
CREATE TABLE customers (
  customer_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name    JSONB DEFAULT '{}',
  -- shape: { "first_name": "Ankit", "last_name": "Shah" }
  -- nullable — customer may not fill profile on first login
  phone_number     TEXT UNIQUE NOT NULL,
  email            TEXT UNIQUE,
  gender           TEXT
  status           TEXT NOT NULL DEFAULT 'VERIFICATION_PENDING',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_modified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_customers_phone  ON customers (phone_number);
CREATE INDEX idx_customers_email  ON customers (email) WHERE email IS NOT NULL;
CREATE INDEX idx_customers_status ON customers (status) WHERE status != 'DELETED';
```

### `customers` — email-first variant

```sql
CREATE TABLE customers (
  customer_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name    JSONB DEFAULT '{}',
  email            TEXT UNIQUE NOT NULL,
  phone_number     TEXT UNIQUE,
  gender           TEXT,
  status           TEXT NOT NULL DEFAULT 'VERIFICATION_PENDING',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_modified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_customers_email  ON customers (email);
CREATE INDEX idx_customers_phone  ON customers (phone_number) WHERE phone_number IS NOT NULL;
CREATE INDEX idx_customers_status ON customers (status) WHERE status != 'DELETED';
```

**Design notes:**
- `customer_name` is nullable JSONB — a new customer completing OTP for the first time has no name yet. Profile is filled progressively.
- `gender` is nullable — never required. Customer should not be forced to disclose.
- No `created_by` / `last_modified_by` — customers are self-managed. Admin changes are tracked via `audit_log` only.
- No credentials on this table. `auth_credentials` holds all login methods per identifier.

---

## APIs

Base path: `/api/v1`
All protected routes expect: `Authorization: Bearer <access_token>`

---

### `GET /customers/:customer_id`

Fetch customer profile.

**Auth:** Required · role: `ADMIN` | `MANAGER`, or customer self

**Flow:**
1. Resolve caller from JWT — allow if `entity_id === customer_id` (self) or caller role is `ADMIN` / `MANAGER`.
2. Fetch customer — return `404` if not found or `status = DELETED`.
3. Return profile. Never return credential or session data.

**Response `200`:**
```json
{
  "customer_id": "<uuid>",
  "customer_name": { "first_name": "Ankit", "last_name": "Shah" },
  "phone_number": "+919876543210",
  "email": "ankit@gmail.com",
  "gender": "MALE",
  "status": "ACTIVE",
  "created_at": "<iso>",
  "last_modified_at": "<iso>"
}
```

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
| `403` | Not ADMIN/MANAGER and not self |
| `404` | Customer not found or DELETED |

---

### `PATCH /customers/:customer_id`

Update customer profile. All fields optional. Customer updates own profile; admin can update any.

**Auth:** Required · customer self or `ADMIN`

**Flow:**
1. Validate only fields present in request — ignore absent fields.
2. If `email` is being added or changed — check uniqueness, return `409` if taken.
3. Validate `gender` against enum if present.
4. Update `last_modified_at = now()`.
5. Write `diff` to `audit_log` — `{ before, after }` for changed fields only.

**Request (all fields optional):**
```json
{
  "customer_name": { "first_name": "Ankit", "last_name": "Shah" },
  "email": "ankit.new@gmail.com",
  "gender": "PREFER_NOT_TO_SAY"
}
```

**Response `200`:** Full customer object (same shape as GET).

**Errors:**
| Code | Reason |
|---|---|
| `400` | Invalid field value / invalid gender enum |
| `401` | Unauthenticated |
| `403` | Not self or ADMIN |
| `404` | Customer not found or DELETED |
| `409` | Email already taken |

---

### `DELETE /customers/:customer_id`

Soft delete. Sets `status = DELETED`. Admin only.

**Auth:** Required · role: `ADMIN`

**Flow:**
1. Check customer exists and is not already `DELETED`.
2. Set `status = DELETED`, `last_modified_at = now()`.
3. Revoke all active sessions — set `revoked_at = now()` on all `auth_sessions` rows for this `entity_id`. Call Auth domain within same transaction.
4. Write to `audit_log` (`action = customer.deleted`).

**Response `204`:** No content.

**Errors:**
| Code | Reason |
|---|---|
| `401` | Unauthenticated |
| `403` | Not ADMIN |
| `404` | Customer not found or already DELETED |
