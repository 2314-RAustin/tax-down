# Deployment Guide (Railway + GitHub)

This document outlines the exact steps used to deploy the API to Railway, backed by a managed PostgreSQL instance, with full HTTP access via a public domain.

## Prerequisites
- GitHub repository with the application code (NestJS + TypeORM).
- Environment variables ready (DB connection, `PORT`, and optional flags like `DB_POSTGRES_RUN_MIGRATIONS`).
- Railway account.

## Steps

1. Link GitHub Repository
   - In Railway, create a new **Project**.
   - Choose **Deploy from GitHub**, authorize access, and select your repository.
   - Confirm the default build and start commands (e.g., `pnpm install`, `pnpm run build`, `pnpm run start:prod`).

2. Provision PostgreSQL
   - Add a new **Service** → **Database** → **PostgreSQL**.
   - Wait until the DB is provisioned; note host, port, user, password, and database name.
   - Optional: enable **SSL** if required by the platform.

3. Configure Environment Variables on the Node Service
   - Open your Node service → **Variables**.
   - Set values from the PostgreSQL instance (example keys):
     - `DB_POSTGRES_HOST`
     - `DB_POSTGRES_PORT`
     - `DB_POSTGRES_TYPE=postgres`
     - `DB_POSTGRES_USER`
     - `DB_POSTGRES_PASS`
     - `DB_POSTGRES_NAME`
     - `DB_POSTGRES_SSL` ("true" or "false")
     - `DB_POSTGRES_LOGGING` ("false" recommended)
     - `DB_POSTGRES_AUTO_LOAD` ("true" to auto-load entities)
     - `DB_POSTGRES_RUN_MIGRATIONS` ("true" to run migrations on boot)
     - `DB_POSTGRES_MIGRATIONS_TABLE_NAME=migrations`
     - `PORT=3005`
     - `NODE_OPTIONS=--dns-result-order=ipv4first`
   - Tip: you can also paste a complete `.env` into Railway's variables editor; the platform maps each line to a var.

4. Run Migrations
   - If your app runs migrations on boot (e.g., via a loader when `DB_POSTGRES_RUN_MIGRATIONS=true`), simply redeploy and let the app update the schema.
   - Alternatively, run a one-off job or a CLI script to execute TypeORM migrations explicitly (e.g., using a dedicated migration runner). Ensure the Node service has access to the DB variables.

5. Enable Public Networking (HTTP)
   - Go to your Node service → **Networking** → **Domains**.
   - Enable **Public Networking** and assign or generate a domain.
   - Example: `tax-down-production.up.railway.app`.
   - Verify that Railway routes HTTP traffic to your service.

6. Verify the Deployment
   - Check service **Logs** to confirm boot, DB connection, and migrations (look for successful migration messages).
   - Open the public domain in the browser or call endpoints via Postman:
     - `GET https://tax-down-production.up.railway.app/api/v1/customers`
     - `GET https://tax-down-production.up.railway.app/api/v1/customers/by-available-credit?order=desc`
   - If you use a global response envelope, confirm `{ success, statusCode, data }` structure.

## Tips & Troubleshooting
- **Health & Logs:** Use Railway Logs during first boot to catch DB connection issues (wrong host, port, SSL). Ensure the `PORT` matches your NestJS listen port.
- **SSL:** Some managed DBs require SSL; set `DB_POSTGRES_SSL=true` and configure TypeORM SSL options accordingly.
- **Migrations:** Keep migrations idempotent and deterministic; ensure entities and data source paths are correct in production builds.
- **Environments:** For staging vs production, duplicate the project or use separate environments with distinct DBs and variables.
- **Scaling:** Railway plans support vertical scaling; for horizontal scaling and sticky sessions, consider Redis or stateless design.

## Why Not Serverless Framework?
For this technical exercise, the preferred approach mentioned was **Serverless Framework**, but this deployment used **Railway** instead due to familiarity and speed:
- **Rationale:** Rapid setup with GitHub linking, one-click PostgreSQL provisioning, and simple variable management; no need to design Lambda/API Gateway/IAM packaging.
- **Trade-offs:** Serverless can reduce costs at low traffic and auto-scale seamlessly but requires packaging (Webpack/ESBuild), cold start considerations, and explicit DB connectivity (VPC/Secrets). Railway offers a simpler, container-like runtime with persistent networking and straightforward logs.
- **Future Intent:** Despite choosing Railway for convenience, there’s intent to **replicate this deployment using Serverless Framework** (e.g., AWS Lambda + API Gateway + RDS or Aurora Serverless), mapping environment variables to AWS Secrets/SSM and handling migrations (via CI job or migration Lambda). This would align with the preferred style and validate serverless operability.

## References
- Railway: Deploy from GitHub, Variables, Domains, PostgreSQL (see Railway documentation)
- NestJS + TypeORM: production builds, migrations, and environment configuration
- Postman: Import the collection at `docs/postman.collection.json` and set `baseUrl` to your Railway domain
