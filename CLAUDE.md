# Board — Ticketing System

## What this is

A ticketing system built to demonstrate a cleanly tiered, fully containerized
web app: SPA frontend, HTTP API backend, PostgreSQL persistence. Everything
must run from a clean checkout with a single `docker compose up --build` —
no host-installed Node, npm, or Postgres required.

## Architecture

npm workspaces monorepo, three logical tiers mapped to three containers:

```
packages/
  backend/    Express + TypeScript API, talks to Postgres via `pg`
  frontend/   React + Vite SPA, built to static assets, served by nginx
```

- **Presentation tier** — `frontend` container (nginx serving the Vite
  build). nginx proxies `/api/*` to the backend container so the SPA only
  ever talks to same-origin `/api`.
- **Application/API tier** — `backend` container (Express). Routes live
  under `/api`, structured by feature module
  (`src/modules/<feature>/{controller,service,repository,routes}.ts`).
- **Persistence tier** — dedicated `postgres:16-alpine` container. All
  persistent state lives here — no other datastore is used.

Tiers are only separate containers; nothing is shared beyond the
`DATABASE_URL` env var (backend → postgres) and the nginx proxy (frontend →
backend). This keeps the option open to later have backend serve the built
SPA directly instead, without changing the API or DB layers.

## Migrations

Schema is managed with `node-pg-migrate` (`packages/backend/src/db/migrations`).
A dedicated `migrate` Dockerfile stage/compose service applies migrations
and exits; `backend` won't start until `migrate` completes successfully
(`condition: service_completed_successfully`). This was a deliberate fix —
initially migrations required a manual `docker compose exec` step, which
violated the "single `docker compose up --build`, no extra steps" requirement.
Any new migration just needs a new file in that directory; no compose/Dockerfile
changes needed.

## Requirements this design is satisfying

- SPA frontend, HTTP API backend, RDBMS-only persistence.
- Clear tier separation (frontend / backend / db), deployable as separate
  containers.
- Dedicated server-based RDBMS container (Postgres, not embedded/sqlite).
- Cross-platform, no host runtime dependency beyond Docker/Podman + Compose.
- `docker compose up --build` from repo root is fully sufficient for a
  clean Windows/macOS/Linux checkout (validated with `podman compose`).

## Non-functional requirements (apply to every change)

These are standing constraints on the development process, not a one-time
checklist — any new feature or fix must keep the codebase conformant:

- **Security**: every non-public endpoint must sit behind `requireAuth`
  (or its future equivalent); passwords are always hashed (Argon2id, never
  plain text or reversible encryption); all user input is validated
  server-side (not just in the frontend); no credentials, JWT secrets, or
  SMTP secrets are ever committed — they're env-driven (`.env`, compose
  pass-through) and `.env` stays gitignored.
- **Reliability**: all application state lives in Postgres. A browser
  refresh or a full `docker compose` restart must never lose data that was
  already persisted — no in-memory-only state for anything the user
  expects to survive a reload.
- **Usability**: any UI that fetches or mutates data must handle loading,
  empty, success, and error states explicitly — no bare unhandled
  promises or silent failures in the frontend.
- **Compatibility**: target a current desktop version of Chrome, Edge, or
  Firefox. No mobile-specific or legacy-browser support required.
- **Maintainability**: keep the root `README.md` current with
  prerequisites, configuration (env vars), and startup commands whenever
  either changes.
- **Testing**: every feature branch of meaningful size should add or
  extend automated tests covering at least one backend business flow
  (e.g. an auth or ticket service test) and at least one frontend-or-API
  flow (e.g. a component test or an end-to-end API test), not manual
  curl/Postman verification alone.

## Authentication

Local email/password accounts with mandatory email verification, backend
and frontend both implemented (see "Current state").

- **Stateless JWT in an httpOnly cookie** (`board_token`, `sameSite=lax`,
  `secure` controlled by `COOKIE_SECURE` — must be `false` for the current
  plain-HTTP compose setup, `true` behind real TLS). No server-side
  session store; logout just clears the cookie. Chosen over DB-backed
  sessions specifically to avoid a new persistence mechanism, at the cost
  of not being able to revoke a token before it expires.
- **Passwords**: Argon2id via `@node-rs/argon2`
  ([password.ts](packages/backend/src/modules/auth/password.ts)) — chosen
  over the more common `argon2` package because it ships prebuilt
  Alpine/musl binaries, so the Dockerfile needs no build toolchain.
- **Email verification**: opaque random token, only its sha-256 hash is
  stored (`email_verification_tokens`), expires after `TOKEN_TTL_HOURS`
  (default 24h), single-use, and issuing a new one invalidates all prior
  unconsumed tokens for that user. Unverified users get a `403
  EMAIL_NOT_VERIFIED` on login (no cookie issued) rather than being let
  into a gated app.
- **SMTP is fully env-driven** (`SMTP_HOST`/`PORT`/`USER`/`PASS`/`FROM` in
  [docker-compose.yml](docker-compose.yml), passed through from the host
  shell or a root `.env` — never hardcoded). This is meant to support
  whatever real SMTP relay a deployment needs without the codebase ever
  naming a specific one.
  **Dev fallback**: if `SMTP_HOST` is unset (the default), verification
  links are logged to backend stdout instead of emailed, so
  `docker compose up --build` stays fully testable with zero external
  services — grep the backend logs for `verify-email?token=`.
- All `/api/*` routes require the auth cookie except
  `/api/auth/{signup,login,verify-email,resend-verification}` and
  `/api/health` (see [routes.ts](packages/backend/src/routes.ts)).
- **Frontend**: `react-router-dom` routes for `/login`, `/signup`,
  `/verify-email` (reads `?token=` from the URL, matching the emailed link),
  and `/` (wrapped in `ProtectedRoute`, redirects to `/login` when logged
  out). `AuthContext` calls `GET /api/auth/me` once on mount to establish
  session state client-side; the cookie itself is never read/stored in JS.
  Each page handles loading/empty/success/error states explicitly (e.g.
  `LoginPage` shows a "Resend email" form inline on `EMAIL_NOT_VERIFIED`,
  `VerifyEmailPage` shows a loading → success/error transition) per the
  Usability non-functional requirement.

## Current state

- Two resources: `tickets` (`id`, `title`, `description`, `status`,
  `created_at`) and `users`/`email_verification_tokens` (see
  Authentication above).
- Backend exposes `GET/POST /api/tickets` (now auth-gated),
  `GET /api/health`, and the `/api/auth/*` endpoints above.
- Frontend has Login/Signup/Verify-Email screens and route gating (see
  Authentication above); `TicketsPage` itself is unchanged, just now sits
  behind `ProtectedRoute`.
- `.claude/launch.json` defines a `board` preview config
  (`podman compose up --build` on port 8080) for browser-based verification
  with the Claude Preview tools.
- A single root `package-lock.json` (generated via `npm install` from the
  repo root, covering both workspaces) is now committed, so installs are
  reproducible across rebuilds — both the root `npm ci` path and each
  Dockerfile's per-workspace `npm install --workspace ...` path were
  verified to work against it.
- Basic automated tests exist: backend Jest tests mock the repository
  layer (`auth.service.test.ts`, `ticket.service.test.ts`, no DB needed),
  frontend Vitest + React Testing Library covers a pure helper
  (`formatSmartDate.test.ts`) and a component (`SignupPage.test.tsx`).
  Run via `npm run test --workspace packages/backend` /
  `packages/frontend` (see README's Testing section for the no-local-Node
  container fallback). This is deliberately minimal, not full coverage.

## Local development

- Full stack: `docker compose up --build` (or `podman compose up --build`).
  Ports: frontend `:8080`, backend `:4000`, postgres `:5432`.
- Per-service dev loop (needs local Node): `npm run dev:backend` /
  `npm run dev:frontend` from repo root; point `DATABASE_URL` at a local or
  containerized Postgres.
- New migration: add a file to `packages/backend/src/db/migrations`, then
  either rebuild the `migrate` service or run
  `npm run migrate --workspace packages/backend -- up` against a running DB.
