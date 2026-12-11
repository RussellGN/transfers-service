# Transfers service

Transfer Desk is a single-page dashboard for managing customer USD transfers. It uses
the FastAPI service and PostgreSQL, with a React frontend served by Nginx in Docker.

## Run with Docker Compose

Create `.env` from `.env.example` if it does not already exist, then start the stack.

```sh
docker compose up --build
```

Open the dashboard at [localhost:8080](http://localhost:8080). The dashboard
sends requests to `/api` on the same origin, and Nginx forwards them to FastAPI.
FastAPI also exposes its [API documentation](http://localhost:8000/docs) directly.
PostgreSQL loads the schema and demo records when it initializes a new volume.

## Develop the frontend locally

With the API running on port 8000, use Node.js 24 and pnpm 10.

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:5173](http://localhost:5173). Vite forwards `/api` to the
local API. To change the upstream, copy `frontend/.env.example` to
`frontend/.env.local` and set `API_PROXY_TARGET`. `VITE_API_BASE_URL` controls
the base URL baked into a local build and defaults to `/api`.

## Verify the frontend

Run these commands inside `frontend/`.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

With the Compose stack running, check the same-origin API via
`curl --fail http://localhost:8080/api/health`. In the dashboard, select a
customer, filter their transfers, and create a transfer for one of their
recipients. An amount of `100.50` should preview a fee of `3.02` and a total of
`103.52`. Open the resulting pending transfer, confirm its cancellation, and
check that it appears under the Cancelled filter.
