# Module: OTP Engine

**Owner:** Lead Engineer — OTP Engine
**Depends on:** Nothing — this is a leaf module
**Referenced by:** Auth Domain (calls OTP engine during customer login flow)

---

## Context

OTP Engine is **infrastructure, not a domain**. It generates, delivers, and verifies one-time challenge codes. It is deliberately decoupled from both customer and auth domains — it does not know what happens after a challenge is verified. It only answers: "is this code valid for this request?"

Supports two delivery channels: `SMS` (phone number) and `EMAIL`. The actual delivery (SMS gateway, email SMTP) is handled by a notification service — OTP engine fires the delivery event and stores the hashed challenge.

This module owns: `verification_challenges`

---

## Enums

```typescript
DeliveryChannel: SMS | EMAIL
EntityType:      USER | CUSTOMER
```

---

## Schema

### `verification_challenges`

```sql
CREATE TABLE verification_challenges (
  challenge_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type       TEXT NOT NULL,
  entity_id         UUID,
  -- nullable: entity may not exist yet on first-time customer registration
  delivery_channel  TEXT NOT NULL,
  delivery_address  TEXT NOT NULL,
  -- holds phone_number for SMS, email for EMAIL
  code_hash         TEXT NOT NULL,
  -- bcrypt hash of the 6-digit numeric code — never store plaintext
  attempts          INT NOT NULL DEFAULT 0,
  -- incremented on each failed verify attempt
  expires_at        TIMESTAMPTZ NOT NULL,
  -- set to now() + 5 minutes on creation
  verified_at       TIMESTAMPTZ,
  -- null = pending, non-null = already used. Single use only.
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vc_address_active ON verification_challenges (delivery_address, created_at DESC)
  WHERE verified_at IS NULL;

CREATE INDEX idx_vc_entity ON verification_challenges (entity_id, entity_type)
  WHERE entity_id IS NOT NULL;
```

**Design notes:**
- `entity_id` is nullable — a first-time customer sending OTP has no record yet. Entity is created during the auth flow after verification, not before.
- `code_hash` — always bcrypt (cost 10). Never log or return the raw code after generation.
- `verified_at` non-null means the challenge is consumed. Once used, reject any further verification attempts against the same `challenge_id`.
- Max attempts is 3 — enforced at application layer. On 4th attempt, return `429` without checking the code.
- Rate limiting on `POST /otp/send` — max 3 sends per `delivery_address` per 10 minutes. Enforced at application layer (Redis or DB query on recent rows).

---

## APIs

Base path: `/api/v1`
No auth required — OTP is the first step in authentication itself.

---

### `POST /otp/send`

Generate a 6-digit OTP and dispatch to the delivery address.
If a customer with this phone/email does not exist, create a stub record with `status = VERIFICATION_PENDING`.

**Auth:** None

**Flow:**
1. Validate `delivery_address` format — E.164 for phone, RFC 5322 for email.
2. Rate limit check — if 3 or more unverified challenges exist for this `delivery_address` in the last 10 minutes, return `429`.
3. If `entity_type = CUSTOMER` and no customer exists for this `delivery_address` — create stub customer record (`status = VERIFICATION_PENDING`, name/gender empty). This is the customer's entry point into the system.
4. Generate cryptographically random 6-digit code.
5. Hash code with bcrypt (cost 10).
6. Insert into `verification_challenges` with `expires_at = now() + 5 min`.
7. Fire delivery event to notification service (async) — pass raw code here, it is never stored again after this point.
8. Return `challenge_id` and `expires_in` — never return the code.

**Request:**
```json
{
  "delivery_channel": "SMS",
  "delivery_address": "+919876543210",
  "entity_type": "CUSTOMER"
}
```

**Response `200`:**
```json
{
  "challenge_id": "<uuid>",
  "expires_in": 300
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Invalid delivery_address format / invalid enum values |
| `429` | Too many OTP requests for this address — try after 10 minutes |

---

### `POST /otp/verify`

Verify a submitted code against an existing challenge.
This endpoint only confirms validity — it does not issue tokens. Token issuance is Auth domain's responsibility.

**Auth:** None

**Flow:**
1. Fetch challenge by `challenge_id` — return `404` if not found.
2. Check `verified_at IS NULL` — return `410` if already used.
3. Check `expires_at > now()` — return `410` if expired.
4. Check `attempts < 3` — return `429` if exceeded.
5. Increment `attempts` before checking the code — prevents timing attacks.
6. Compare submitted code against `code_hash` using bcrypt — return `400` if mismatch.
7. On match — set `verified_at = now()`. Return `entity_type` and `entity_id` to caller (Auth domain).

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
  "verified": true,
  "entity_type": "CUSTOMER",
  "entity_id": "<uuid>"
}
```

**Errors:**
| Code | Reason |
|---|---|
| `400` | Invalid code |
| `404` | Challenge not found |
| `410` | Challenge expired or already used |
| `429` | Max attempts (3) exceeded |
