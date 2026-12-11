# Transfers Service

A simple remittance service.

## Overview

An employee-facing application for creating, viewing, filtering and cancelling customer transfers.

## Technology Stack

- Database: PostgreSQL, raw SQL
- Backend: Python, uv, FastAPI, Pydantic, Psycopg
- Frontend: React, TypeScript, Vite, pnpm, Tailwind CSS, TanStack Query, Lucide React
- Testing: pytest, HTTPX
- Infrastructure: Docker Compose, GitHub Actions

## Getting Started

Prerequisites:

- Docker
- Docker Compose

If `.env` does not exist, create it from the example:

```bash
cp .env.example .env
```

Start the application:

```bash
docker compose up --build -d
```

The database schema and sample data are loaded automatically on first initialization.

- Dashboard: [localhost:8080](http://localhost:8080)
- API documentation: [localhost:8000/docs](http://localhost:8000/docs)

Stop the application:

```bash
docker compose down
```

Reset the database to its original seeded state. This deletes all data in the Compose database volume.

```bash
docker compose down -v
docker compose up -d
```

## API

| Method | Endpoint                     | Description                                            |
| ------ | ---------------------------- | ------------------------------------------------------ |
| GET    | `/health`                    | Check service and database availability                |
| POST   | `/transfers`                 | Create a transfer                                      |
| GET    | `/transfers/{id}`            | Retrieve a transfer                                    |
| PATCH  | `/transfers/{id}/cancel`     | Cancel a pending transfer                              |
| GET    | `/customers`                 | List customers                                         |
| GET    | `/customers/{id}/recipients` | List customer recipients                               |
| GET    | `/customers/{id}/transfers`  | List customer transfers with optional status filtering |

## Database

The `db/` directory contains:

- `schema.sql` — database schema, constraints and indexes.
- `seed.sql` — sample customers, recipients and transfers.
- `queries.sql` — demonstration queries.

Run the demonstration queries against the running database:

```bash
docker compose exec -T db psql -U postgres -d transfers < db/queries.sql
```

## Testing

With the database service running, initialize the dedicated test database once:

```bash
docker compose exec db createdb -U postgres transfers_test
docker compose exec -T db psql -U postgres -d transfers_test < db/schema.sql
docker compose exec -T db psql -U postgres -d transfers_test < db/seed.sql
```

Install dependencies and run the tests:

```bash
uv sync --locked
uv run python -m pytest -q
```

Integration tests use a separate database and roll back changes after each test. GitHub Actions runs the automated test suite on every push.

## Assumptions

- The service operates within an existing employee-facing system where employees facilitate transfers on behalf of customers.
- Authentication, authorization and customer and recipient onboarding are not in scope.
- All monetary values are denominated in USD.
- Transfer fees are rounded to two decimal places using half-up rounding.
- Monthly transfer summaries include all transfer statuses.
- The application manages transfer records rather than executing actual movement of funds.

## Engineering Focus

The primary focus is backend engineering, particularly correctness, data integrity, testability and simplicity.

Development follows a test-driven approach, with incremental implementation and Git commits.

Key decisions include:

- Raw SQL for explicit and transparent database operations.
- Database-level constraints to enforce business rules.
- Decimal arithmetic to preserve monetary precision.
- Atomic transfer cancellation to prevent race conditions.
- Isolated integration tests against PostgreSQL.
- A lightweight frontend demonstrating end-to-end API integration.

## Future Improvements

- Idempotent transfer creation.
- Database connection pooling.
- ORM adoption.
- Versioned database migrations.
- Audit logging and observability.
- Pagination for larger datasets.
- Additional concurrency and end-to-end tests.
- Fleshing out the service and its web client.
