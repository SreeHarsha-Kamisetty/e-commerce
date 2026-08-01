# Shopline — E-commerce Frontend

React + Vite + Material UI storefront for the Fastify e-commerce backend.

## Stack
- React 18 + React Router 6
- Material UI v6 (Inter font, clean storefront theme)
- Axios (JWT interceptor, `x-channel-id: WEB` header)
- Vite dev server with proxy to backend on `:4444`

## Pages
- `/` — Product listing (PLP) with category / brand filters
- `/search?q=` — Search results
- `/product/:id` — Product detail (PDP) + add to cart
- `/login`, `/signup` — JWT auth
- `/cart` — Cart with line items + checkout (places order)
- `/orders` — Order history
- `/orders/:id` — Order detail + pay (CARD / UPI / WALLET / COD) + invoice

## Run

```bash
# 1) start the backend (in repo root)
npm run start:dev   # listens on :4444

# 2) start the frontend
cd frontend
npm install
npm run dev         # opens http://localhost:5173
```

`/api/*` requests are proxied to `http://localhost:4444`. Override with `VITE_API_BASE_URL`.

## End-to-end smoke test
1. `Sign up` → JWT stored in `localStorage`
2. Seed a product via backend Postman (`/catalog/product` then `/price`)
3. Refresh storefront → product appears on `/`
4. Add to cart → `/cart` → Checkout → order is placed
5. On order page, choose a payment method → Pay → status flips to `PAID` and invoice appears

## Notes
- Money is rendered from `cent_amount` + `currency` + `fraction` via `Intl.NumberFormat`.
- The cart context refreshes after every mutation so the badge in the header stays in sync.
- Admin endpoints (catalog/price) are intentionally not exposed in the UI — they're meant to be hit via Postman per `docs/ECOMMERCE.md`.
