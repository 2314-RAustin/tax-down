# Project Overview

Customer management API built with NestJS, TypeORM (PostgreSQL), and CQRS following a DDD-oriented structure. It provides a clean separation of concerns, strong domain modeling via Value Objects, a soft-archive lifecycle, and an "available credit" capability throughout the stack.

## Architecture
- Layers:
  - Application: use-cases (commands/queries) orchestrating domain operations
  - Domain: models (aggregates/entities), value objects, domain events, exceptions, schemas
  - Infrastructure: controllers (HTTP), persistence (TypeORM), framework adapters
- CQRS:
  - Commands: create, update, archive, unarchive, destroy, set available credit
  - Queries: get by id, get by email, list all, list by available credit (ASC|DESC)
- Globals:
  - Filters, interceptors (logging, timeout, transform), pipes (validation, uuid/int parsing)
  - Unified response envelope applied by a transform interceptor

## Domain: Customer
- Fields: `id`, `names[]`, `lastName`, `email`, `phoneNumber`, `availableCredit`, `createdAt`, `updatedAt`, `archivedAt|null`
- Invariants:
  - `email` is unique and normalized to lowercase
  - `availableCredit` cannot be negative
  - `archivedAt` drives soft-archive (excluded by default unless explicitly included)

## API Surface
- POST `/api/v1/customers`
- PATCH `/api/v1/customers/:id`
- PATCH `/api/v1/customers/:id/archive`
- PATCH `/api/v1/customers/:id/unarchive`
- PATCH `/api/v1/customers/:id/available-credit`
- DELETE `/api/v1/customers/:id`
- GET `/api/v1/customers/:id` (supports `includeArchived=true`)
- GET `/api/v1/customers/by-email?email=...` (supports `includeArchived=true`)
- GET `/api/v1/customers` (supports `includeArchived=true`)
- GET `/api/v1/customers/by-available-credit?order=asc|desc&includeArchived=true`

### Response Envelope
All controllers return Output DTOs; an interceptor wraps them consistently as:
```json
{
  "success": true,
  "statusCode": 200,
  "timestamp": "2025-01-01T00:00:00.000Z",
  "path": "/api/v1/...",
  "method": "GET|POST|PATCH|DELETE",
  "data": {}
}
```
On errors: `success=false`, `data=null`, and an `error` payload with `name`, `message`, and optional `details`.

## Persistence & Migrations
- TypeORM entities mapped under the customer infrastructure layer
- Migrations under `src/core/database/migrations`
- `available_credit` column added with `numeric(15,2) not null default 0`
- Numeric transformers ensure DB numeric ↔ JS number mapping for `availableCredit`

## Configuration
- Environment variables in `.env.local` (DB connection, flags for migrations/logging, API `PORT`)
- Optionally run migrations automatically on boot via `DB_POSTGRES_RUN_MIGRATIONS=true`

## Running Locally
```bash
pnpm install
pnpm run start:dev
# or build + prod
pnpm run build
pnpm run start:prod
```
Ensure PostgreSQL is reachable and `.env.local` is configured.

## Testing
- E2E: Jest + Supertest with a test application factory bootstrapping Nest + DB cleanup
- Run tests:
```bash
pnpm run test:e2e
# serial execution to avoid DB races
pnpm run test:e2e -- --runInBand
```

## Postman
A ready-to-import collection is available (endpoints include `includeArchived` and sorting by available credit). Use `baseUrl`, `includeArchived`, `order`, `customerId`, and `customerEmail` variables.

---

## Folder Structure

```text
.
├─ collection-postman.json
├─ eslint.config.mjs
├─ nest-cli.json
├─ package.json
├─ pnpm-lock.yaml
├─ README.md
├─ tsconfig.build.json
├─ tsconfig.json
├─ scripts/
│  ├─ migration-create.js
│  └─ migration-generate.js
├─ src/
│  ├─ common/
│  │  └─ domain/
│  │     ├─ exceptions/
│  │     └─ value-object/
│  ├─ contexts/
│  │  └─ customer/
│  │     ├─ application/
│  │     │  └─ use-cases/
│  │     │     ├─ commands/
│  │     │     └─ queries/
│  │     │        └─ list-customers-by-available-credit/
│  │     ├─ domain/
│  │     │  ├─ contracts/
│  │     │  ├─ events/
│  │     │  ├─ exceptions/
│  │     │  ├─ models/
│  │     │  └─ schemas/
│  │     └─ infrastructure/
│  │        ├─ controllers/
│  │        │  └─ http/
│  │        │     └─ queries/
│  │        │        └─ list-customers-by-available-credit/
│  │        ├─ event-handlers/
│  │        ├─ framework/
│  │        └─ persistence/
│  └─ core/
│     ├─ app.module.ts
│     ├─ main.ts
│     ├─ database/
│     │  ├─ data-source.ts
│     │  └─ migrations/
│     ├─ globals/
│     │  ├─ filters/
│     │  ├─ interceptors/
│     │  └─ pipes/
│     ├─ loaders/
│     └─ options/
├─ test/
│  ├─ jest-e2e.json
│  ├─ setup-tests.ts
│  └─ contexts/
│     └─ customer/
│        ├─ application/
│        │  └─ use-cases/
│        │     ├─ commands/
│        │     └─ queries/
│        │        └─ list-customers-by-available-credit/
│        └─ infrastructure/
│           └─ object-mothers/
└─ docs/
   └─ README.en.md
```

## Conventions
- Path aliases: `@core`, `@customer`, `@common`
- DTO In/Out separation; controllers return Output DTOs and rely on the global envelope interceptor
- Strict validation (whitelist, forbid non-whitelisted)
- Logging + timeout via interceptors; consistent error mapping via filters
