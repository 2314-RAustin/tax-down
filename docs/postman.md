# Postman Guide

This guide helps you exercise the Customers API using Postman. It includes full endpoint URLs (production and local), import steps, variables, and example requests.

## Quick Start

1. Import the collection: [docs/postman.collection.json](postman.collection.json)
2. Set `baseUrl` to either:
   - Production: `https://tax-down-production.up.railway.app`
   - Local: `http://localhost:3005`
3. Run the requests inside the "Customers" folder.

## Collection Variables

- `baseUrl`: API base URL (prod or local)
- `includeArchived`: `true|false` (defaults to `false` if omitted)
- `order`: `asc|desc` (defaults to `desc` on the by-available-credit endpoint)
- `customerId`: UUID for item-specific operations
- `customerEmail`: Customer email for lookup

Tip: You can set these as Collection variables (default) or create Postman Environments (e.g., "Local" and "Production") with different `baseUrl` values.

## Endpoints (Full URLs)

Production base: `https://tax-down-production.up.railway.app`
Local base: `http://localhost:3005`

- Create Customer
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers
  - Local: http://localhost:3005/api/v1/customers
- Update Customer
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id
  - Local: http://localhost:3005/api/v1/customers/:id
- Archive Customer
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id/archive
  - Local: http://localhost:3005/api/v1/customers/:id/archive
- Unarchive Customer
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id/unarchive
  - Local: http://localhost:3005/api/v1/customers/:id/unarchive
- Set Available Credit
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id/available-credit
  - Local: http://localhost:3005/api/v1/customers/:id/available-credit
- Destroy Customer
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id
  - Local: http://localhost:3005/api/v1/customers/:id
- Get Customer By ID (supports `includeArchived=true|false`)
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/:id?includeArchived=true|false
  - Local: http://localhost:3005/api/v1/customers/:id?includeArchived=true|false
- Get Customer By Email (supports `includeArchived=true|false`)
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/by-email?email=...&includeArchived=true|false
  - Local: http://localhost:3005/api/v1/customers/by-email?email=...&includeArchived=true|false
- List All Customers (supports `includeArchived=true|false`)
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers?includeArchived=true|false
  - Local: http://localhost:3005/api/v1/customers?includeArchived=true|false
- List Customers By Available Credit (`order=asc|desc`, `includeArchived=true|false`)
  - Prod: https://tax-down-production.up.railway.app/api/v1/customers/by-available-credit?order=asc|desc&includeArchived=true|false
  - Local: http://localhost:3005/api/v1/customers/by-available-credit?order=asc|desc&includeArchived=true|false

## Example Requests

Create Customer (POST `/api/v1/customers`):
```json
{
  "names": ["Ada", "Lovelace"],
  "lastName": "García",
  "email": "ada@example.com",
  "phoneNumber": "+34 600 123 456"
}
```

Update Customer (PATCH `/api/v1/customers/{{customerId}}`):
```json
{
  "names": ["Grace", "Hopper"],
  "lastName": "Perez",
  "email": "grace@example.com",
  "phoneNumber": "+34 655 987 654"
}
```

Set Available Credit (PATCH `/api/v1/customers/{{customerId}}/available-credit`):
```json
{
  "availableCredit": 1500.75
}
```

Get By Email (GET `/api/v1/customers/by-email`):
- Query: `email={{customerEmail}}&includeArchived={{includeArchived}}`

List By Available Credit (GET `/api/v1/customers/by-available-credit`):
- Query: `order={{order}}&includeArchived={{includeArchived}}`

## Response Envelope

Every response is wrapped in a standard envelope by a global interceptor:
```json
{
  "success": true,
  "statusCode": 200,
  "timestamp": "2025-01-01T00:00:00.000Z",
  "path": "/api/v1/...",
  "method": "GET|POST|PATCH|DELETE",
  "data": { /* resource */ },
  "error": null
}
```
On errors, `success=false`, `data=null`, and `error` includes `name`, `message`, and optional `details`.

## Switching Environments

- Keep two environments in Postman:
  - Production: `baseUrl = https://tax-down-production.up.railway.app`
  - Local: `baseUrl = http://localhost:3005`
- The rest of the variables can remain as Collection variables or be duplicated per environment if you prefer.

## Troubleshooting

- 404s on archived items: add `includeArchived=true` on read operations where you expect archived records to appear.
- Ordering: `by-available-credit` defaults to `desc` if `order` is omitted.
- Validation errors: payload is sanitized; field errors are in `error.details`.
