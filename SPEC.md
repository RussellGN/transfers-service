# High-level mvp implementation spec

## Data - Postgres with raw SQL

- Define schema with customers, recipients and transfers tables.
- Define seed script with at least 3 customers, 4 recipients and 10 transfers of varying statuses and dates.
- Define demo queries for:
   - Pending transfers older than one hour, including customer and recipient names.
   - Total transfer amounts and fees per customer for the current month, highest first.
   - Customers who have never made a transfer.

## Backend - Python, uv, FastAPI, Pydantic, Psycopg

- Implement and unit-test the fee calculation utility.
- Define environment-based configuration and provide `.env.example`.
- Set up app config and database connectivity.
- Implement the following endpoints, following TDD:
   - `GET /health` - check service and database health.
   - `POST /transfers` - create a pending transfer.
   - `GET /transfers/{id}` - retrieve a transfer.
   - `PATCH /transfers/{id}/cancel` - cancel a pending transfer.
   - `GET /customers/{id}/transfers` - list customer transfers, with optional status filtering.
- Provide supplementary customer and recipient retrieval endpoints for frontend integration.

## DevOps - Docker Compose, GitHub Actions

- Define Dockerfile for the backend.
- Define Docker Compose for the full stack, including automatic schema and seed initialization.
- Define CI workflow to run automated tests on every push.
- Complete README documentation.

## Frontend - Vite, React, TypeScript, TanStack-Query, Tailwind, Lucide

- Scaffold the frontend application.
- Implement lightweight employee-facing transfer management dashboard.
- Implement customer and recipient selection.
- Implement transfer creation with fee and total previews.
- Implement transfer listing, filtering and cancellation.
- Containerize and integrate the frontend into Docker Compose.
- Perform end-to-end verification.
