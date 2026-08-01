# E-commerce Backend — How It Works

A simple, modular e-commerce backend built on the Fastify boilerplate. Customers can register, browse products, add to cart, place orders, pay, and receive invoices. Authentication is JWT-based.

---

## 1. Architecture at a glance

The service follows the boilerplate convention:

```
HTTP request
  ↓
routes/index.js       (URL + JSON schema + preHandler + handler binding)
  ↓
handlers/*.js         (extract input from request, call service, send reply)
  ↓
services/*.js         (business logic, transactions, cross-module orchestration)
  ↓
repository/database/* (raw Knex queries, scoped to one table family)
```

Services in one module never import another module's services directly. Cross-module calls go through `src/repository/api/<module>.js` — every such function carries a `// DISTRIBUTED_SEAM` comment so it can later be swapped for an HTTP/event call without touching callers.

### Modules

| Module     | Folder                       | Responsibility                                              |
| ---------- | ---------------------------- | ----------------------------------------------------------- |
| `customer` | `src/modules/customer`       | Sign up, log in (JWT issue), get profile                    |
| `catalog`  | `src/modules/catalog`        | Product master data (admin: create / list / get)            |
| `price`    | `src/modules/price`          | Per-product pricing in any currency (admin: upsert / get)   |
| `product`  | `src/modules/product`        | Storefront read API: PLP, PDP, search (composes catalog+price) |
| `cart`     | `src/modules/cart`           | Customer cart: add / view / remove / clear                  |
| `order`    | `src/modules/order`          | Place order from cart (transactional), list / get orders    |
| `payment`  | `src/modules/payment`        | Stub payment provider that always succeeds; marks order paid and creates invoice in one transaction |
| `invoice`  | `src/modules/invoice`        | Generated automatically after a successful payment          |

### Tables (singular, snake_case)

`customer`, `product`, `price`, `cart`, `cart_item`, `customer_order`, `order_item`, `payment`, `invoice` — one migration each in `migrations/`.

(Note: the order table is named `customer_order` because `order` is reserved in PostgreSQL.)

---

## 2. End-to-end flow

```
┌──────────┐   POST /customer/signup    ┌──────────┐
│ Customer │ ─────────────────────────▶ │  Server  │
└──────────┘ ◀── JWT access_token ───── └──────────┘
     │
     │  (admin) POST /catalog/product   → creates product
     │  (admin) POST /price             → sets price for product
     │
     │  GET  /product                   → PLP (product + price)
     │  GET  /product/:id               → PDP
     │  GET  /product/search?q=...      → search
     │
     │  POST /cart/item                 → ensure-or-create cart, upsert item
     │  GET  /cart                      → returns items + totals
     │
     │  POST /order                     → BEGIN TX
     │                                       insert customer_order
     │                                       insert order_items
     │                                       soft-delete cart_items
     │                                       cart.status = CHECKED_OUT
     │                                    COMMIT
     │
     │  POST /payment {order_id, method}   → BEGIN TX
     │                                          insert payment (SUCCEEDED)
     │                                          customer_order.payment_status = PAID
     │                                          insert invoice (auto)
     │                                       COMMIT
     │
     │  GET  /invoice/order/:order_id      → invoice + order details
     ▼
```

Money is stored as integer minor units (`cent_amount` + `currency` + `fraction`) — never float — following the boilerplate's `amount` schema.

---

## 3. Authentication

- `POST /api/v1/customer/signup` and `POST /api/v1/customer/login` return `{ access_token: "<jwt>" }`.
- All customer-scoped endpoints (`/cart/*`, `/order/*`, `/payment`, `/invoice/*`, `/customer/me`) require:
  ```
  Authorization: Bearer <access_token>
  ```
- Token contents: `{ customer_id, email, exp }`. Verified on every protected route by `requireCustomerAuth` in `src/commons/utils/jwt-auth.js`, which sets `request.customer` for handlers to use.
- TTL defaults to 7 days (`AUTH_TOKEN_TTL`).
- Passwords are hashed with `bcryptjs` (cost factor 10) before storage.

> **Catalog and Price endpoints are intentionally open** in this simple build — wire them behind admin auth (`requireAdminAuth`) before exposing in production.

---

## 4. Endpoint reference

Base: `http://localhost:4444/api/v1` · Required header on every request: `x-channel-id: WEB` (or `AND`/`IOS`/`POS`).

### Customer
| Method | Path                | Auth | Body / Query                                                  |
| ------ | ------------------- | ---- | ------------------------------------------------------------- |
| POST   | `/customer/signup`  | —    | `{ email, password, customer_name, phone_number? }`           |
| POST   | `/customer/login`   | —    | `{ email, password }`                                         |
| GET    | `/customer/me`      | JWT  | —                                                             |

### Catalog (admin)
| Method | Path                              | Body / Query                                                                       |
| ------ | --------------------------------- | ---------------------------------------------------------------------------------- |
| POST   | `/catalog/product`                | `{ sku, name, description?, brand?, category?, image_url? }`                       |
| GET    | `/catalog/product`                | `?category&brand&search&limit&offset`                                              |
| GET    | `/catalog/product/:product_id`    | —                                                                                  |

### Price (admin)
| Method | Path                              | Body / Query                                                  |
| ------ | --------------------------------- | ------------------------------------------------------------- |
| POST   | `/price`                          | `{ product_id, currency, cent_amount, fraction? }` (upsert)  |
| GET    | `/price/product/:product_id`      | `?currency=USD`                                               |

### Product (storefront)
| Method | Path                          | Query                                                    |
| ------ | ----------------------------- | -------------------------------------------------------- |
| GET    | `/product`                    | `?category&brand&currency=USD&limit&offset` — PLP        |
| GET    | `/product/search`             | `?q=keyword&currency=USD&limit&offset`                   |
| GET    | `/product/:product_id`        | `?currency=USD` — PDP                                    |

### Cart (JWT)
| Method | Path                       | Body / Query                                  |
| ------ | -------------------------- | --------------------------------------------- |
| GET    | `/cart`                    | —                                             |
| POST   | `/cart/item`               | `{ product_id, quantity, currency? }`         |
| DELETE | `/cart/item/:product_id`   | —                                             |
| DELETE | `/cart`                    | —                                             |

### Order (JWT)
| Method | Path                  | Body / Query           |
| ------ | --------------------- | ---------------------- |
| POST   | `/order`              | — (uses current cart)  |
| GET    | `/order`              | `?limit&offset`        |
| GET    | `/order/:order_id`    | —                      |

### Payment (JWT)
| Method | Path        | Body                                              |
| ------ | ----------- | ------------------------------------------------- |
| POST   | `/payment`  | `{ order_id, method: CARD\|UPI\|WALLET\|COD }`    |

### Invoice (JWT)
| Method | Path                                | Notes                                             |
| ------ | ----------------------------------- | ------------------------------------------------- |
| GET    | `/invoice/:invoice_id`              | Includes order summary                            |
| GET    | `/invoice/order/:order_id`          | Same payload, lookup by order                     |

---

## 5. Quick-start

### Prereqs
- Node.js 22+
- A running PostgreSQL (`gen_random_uuid()` requires `pgcrypto` extension on older Postgres; PG 13+ has it built in)

### Install & run
```bash
npm ci
cp .env.example .env   # then set DB_* and JWT_SECRET_KEY
npm run migrate
npm run start:dev
```

Server listens on `http://localhost:4444`. Swagger UI: `http://localhost:4444/documentation`.

### Required env vars
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ecommerce
JWT_SECRET_KEY=<long-random-string>     # default "change-me-in-production"
AUTH_TOKEN_TTL=7d
APPLICATION_BASE_URL=http://localhost:4444
```

---

## 6. Postman collection

Import `docs/postman/ecommerce.postman_collection.json` into Postman. It exposes all endpoints grouped by module, with `base_url`, `access_token`, `product_id`, `order_id`, `invoice_id` as collection variables.

Recommended walk-through (run in order — variables auto-populate from response bodies via test scripts):
1. **Customer → Signup** (or Login) — saves `access_token`
2. **Catalog → Create product** — saves `product_id`
3. **Price → Set price** — sets a USD price for the product
4. **Product → PLP / PDP / Search** — verify storefront sees it
5. **Cart → Add to cart**, then **Get cart**
6. **Order → Place order** — saves `order_id`, clears the cart
7. **Payment → Pay for order** — saves `invoice_id`, marks order PAID
8. **Invoice → Get invoice by id** — see the final invoice with order details

Bearer auth at the collection level pulls from the saved `{{access_token}}` automatically; protected endpoints work without per-request auth tweaks.

---

## 7. Key design decisions

- **Money is integer minor units (`cent_amount` + `currency` + `fraction`)** — no floating-point arithmetic anywhere.
- **Order placement and payment are transactional.** Cart→Order conversion happens in one Knex transaction (atomically inserts order, items, and clears cart). Payment processing wraps payment-insert + order-paid + invoice-creation in another transaction so we never leave an order in `PAID` state without an invoice.
- **Stub payment provider.** `payment/services/pay-order.js` calls `stubProviderCharge()` which always succeeds. Replace with a real Stripe/Razorpay client without touching upstream services.
- **Soft deletes.** `cart_item` removal flips `status` to `DELETED` rather than hard-deleting (per boilerplate rules).
- **Singular naming everywhere** — module folders, table names, route paths.
- **Cross-module access only via `repository/api/<module>.js`** — direct service-to-service imports are forbidden. This is what makes future extraction into separate services tractable.

---

## 8. What's intentionally NOT included

To keep the build small and focused on the brief:
- No inventory/stock tracking
- No shipping addresses, taxes, discounts, or coupons
- No order status beyond `payment_status`
- No real payment provider integration (Stripe/Razorpay/etc.)
- No admin role / role-based authorization (catalog and price endpoints are open)
- No refunds, partial captures, or webhook handling
- No audit-log dispatch (the modules in this build don't call `dispatchAuditLog` — wire it in via `src/commons/utils/audit-dispatch.js` if you need it)

These are all natural extension points; each lives in a clean module boundary that keeps additions local.
