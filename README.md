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
