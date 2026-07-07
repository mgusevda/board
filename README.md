# Board — Ticketing System

A Kanban-style ticketing system: React SPA frontend, Express API backend,
PostgreSQL persistence — each its own container, wired together with
Docker Compose.

## Prerequisites

- Docker or Podman, with Compose support (`docker compose` / `podman compose`)
- Nothing else — no host-installed Node, npm, or Postgres is required.
  All builds and installs happen inside the containers.

## Configuration

Environment variables are read from a root `.env` file (Docker/Podman
Compose loads it automatically) or the host shell. Copy the template and
fill it in before your first run:

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Recommended | Postgres credentials/database name. Falls back to `board`/`board`/`board` if unset — fine for a throwaway local try, **not for anything you'd leave running**. |
| `JWT_SECRET` | Recommended | Signs the auth session cookie. Falls back to a well-known dev placeholder (`dev-insecure-secret-change-me`) if unset — anyone who reads the source could forge a session. Always set a real value outside of a quick local test. |
| `COOKIE_SECURE` | No | `true` to mark the auth cookie `Secure` (requires HTTPS). Keep `false` for local plain-HTTP Compose. |
| `APP_BASE_URL` | No | Base URL used to build the emailed verification link. Defaults to `http://localhost:8080`. |
| `TOKEN_TTL_HOURS` | No | Email verification token lifetime. Defaults to `24`. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | No | Outbound SMTP relay for verification emails. Leave `SMTP_HOST` unset for local dev — verification links are logged to the backend's stdout instead of emailed (`grep` the backend logs for `verify-email?token=`). |

**Generating secure values** for `JWT_SECRET` and `POSTGRES_PASSWORD`:

```bash
# JWT_SECRET
openssl rand -hex 32

# POSTGRES_PASSWORD
openssl rand -hex 16
```

Paste the results into `.env`. `.env` is gitignored — never commit real
secrets; `.env.example` stays the only checked-in template.

## Running it

```bash
docker compose up --build
# or: podman compose up --build
```

This builds and starts four services in order: `postgres` → `migrate`
(applies the database schema, then exits) → `backend` → `frontend`. A
fresh database starts empty — no seed/demo data is loaded; create
accounts, teams, epics, and tickets through the UI or API.

Once it's up:

| Service | URL |
|---|---|
| Frontend (SPA) | http://localhost:8080 |
| Backend API | http://localhost:4000 |
| Postgres | localhost:5432 |

Stop everything with `docker compose down` (add `-v` to also wipe the
Postgres volume and start fully fresh next time).

## Local development (without full Compose rebuilds)

Requires a local Node.js install:

```bash
npm run dev:backend    # from repo root; point DATABASE_URL at a running Postgres
npm run dev:frontend
```

New migration: add a file to `packages/backend/src/db/migrations`, then
either rebuild the `migrate` service or run
`npm run migrate --workspace packages/backend -- up` against a running DB.

## Testing

- Backend: Jest, with the repository layer mocked (no database needed).
  `npm run test --workspace packages/backend`
- Frontend: Vitest + React Testing Library.
  `npm run test --workspace packages/frontend`

Both require a local Node install; without one, run them inside a
throwaway container instead, e.g.:

```bash
docker run --rm -v "$(pwd):/app" -w /app node:20-alpine \
  sh -c "npm install --workspace packages/backend --include-workspace-root && \
         npm run test --workspace packages/backend"
```
