# Fastify Boilerplate v2

Production-oriented Fastify boilerplate using a modular monolith layout:
`routes -> handlers -> services -> repository`.

> **E-commerce service is built on top of this boilerplate.** See [`docs/ECOMMERCE.md`](docs/ECOMMERCE.md) for the customer/catalog/price/product/cart/order/payment/invoice flow, endpoint reference, JWT auth, and the Postman collection at [`docs/postman/ecommerce.postman_collection.json`](docs/postman/ecommerce.postman_collection.json).

## Tech Stack
- Node.js 22+
- Fastify 5
- Knex + PostgreSQL
- AJV (`ajv-errors`, `ajv-formats`, `ajv-keywords`)
- Pino logger
- Jest + ESLint
- Docker (runtime image via `Dockerfile`)

## Quick Start
```bash
npm ci
cp .env.example .env
npm run migrate
npm run start:dev
```

Server defaults:
- Host: `0.0.0.0`
- Port: `4444`
- Swagger UI: `http://localhost:4444/documentation`
- Healthcheck: `http://localhost:4444/health`

## Available Scripts
- `npm run start:dev` - run local dev server with nodemon + pretty logs
- `npm run start` - run production server
- `npm run lint` - run ESLint
- `npm run lint:fix` - fix lint issues where possible
- `npm run test` - run unit tests
- `npm run migrate` - run latest Knex migrations
- `npm run migrate:down` - rollback latest migration
- `npm run migrate:make` - create a new migration file
- `npm run seed` - run seeds

## Environment Variables
Required DB variables (validated in `src/commons/schemas/env-schema.js`):
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_HOST`
- `DB_PORT`

Commonly used optional variables:
- `NODE_ENV`, `ENVIRONMENT`, `HOST`, `PORT`, `LOG_LEVEL`
- `DB_MIN_CONNECTION`, `DB_MAX_CONNECTION`, `DB_CONNECTION_TIMEOUT`, `DB_STATEMENT_TIMEOUT`
- `JWT_SECRET_KEY`, `AUTH_TOKEN_TTL`, `CORE_USER_URL`

Start from `.env.example`.

## Project Structure
```text
src/
  index.js                          # Fastify bootstrap and registration
  shutdown.js                       # graceful shutdown handlers
  commons/                          # shared constants/config/schemas/mappers/errors/utils
  modules/
    user/
      routes/ handlers/ services/ schemas/ mappers/
    audit-log/
      routes/ handlers/ services/ schemas/ mappers/
  repository/
    database/                       # DB repositories + model constants
    api/                            # downstream API repositories
  server/
    hooks/                          # request/response logging hooks
    plugins/                        # ajv, knex, http-client, mem-cache
    error-handler/                  # centralized error mapping/response
migrations/                         # Knex migrations
docs/                               # TRD, design docs, architecture notes
```

## HTTP APIs (Current)
All module routes are registered under `/api/v1`.

- `POST /api/v1/user`
- `POST /api/v1/audit-log`

Infrastructure endpoints:
- `GET /health`
- `GET /documentation`

## Database Migrations (Current)
- `20260321160500_create_table_user.js`
- `20260322120000_create_table_audit_log.js`

Run `npm run migrate` after pulling changes.

## Development Notes
- Keep module boundaries strict: route -> handler -> service -> repository.
- Keep all table/column constants in `src/repository/database/model.js`.
- Use centralized errors in `src/commons/errors`.
- Reference docs before implementation:
  - [AGENTS.md](AGENTS.md)
  - [`docs/spec`](docs/spec)
  - [`docs/design`](docs/design)