# My Academy API

NestJS 12 (ESM, TypeScript 6) backend for My Academy, running on Bun 1.4 with Prisma 7
(`@prisma/adapter-pg`) on PostgreSQL and an optional Redis cache.

## Stack

- **Runtime / package manager:** Bun 1.4 (`bun.lock`; do not add npm/pnpm lockfiles)
- **Framework:** NestJS 12 with `@nestjs/swagger` and Scalar API reference
- **Database:** PostgreSQL 16 via Prisma 7 + `pg` adapter
- **Cache:** `@nestjs/cache-manager` backed by Redis when `REDIS_URL` is set, in-memory otherwise
- **Auth:** Firebase Admin ID tokens in production; mock auth for local homologation only

## Setup

Run the full local stack from the repository root (Postgres `:5433`, Redis `:6380`,
seeded API on `:9000` with mock auth):

```bash
docker compose up -d --build
curl -fsS http://localhost:9000/health
```

Or run the API directly:

```bash
cd api
bun install --frozen-lockfile
cp .env.example .env                 # fill DATABASE_URL and auth settings
bun run prisma:generate
bun run prisma:push                  # apply schema to your database
bun run prisma:seed                  # base seed + homologation personas
bun run start:dev
```

API documentation: <http://localhost:9000/reference> (Scalar) and
<http://localhost:9000/docs> (Swagger UI). Routes are served under `/api`; `GET /health`,
`GET /health/ready` and the docs are outside that prefix.

`/health` says the process is running. `/health/ready` also asks the database and answers
`503` when it does not reply in 2 seconds: use it to decide where to send traffic. On
`SIGTERM` the API finishes the requests in progress before it disconnects.

### Environment variables

See [`.env.example`](.env.example) for the complete list.

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port (default `9000`) |
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `REDIS_URL` | Optional Redis URL for the shared cache |
| `CORS_ORIGINS` | Comma-separated allowed origins; empty allows `*` in development and none in production |
| `ENABLE_API_DOCS` | `true` serves `/docs` and `/reference` in production (always on in development) |
| `FIREBASE_ENABLED` | Enables the Firebase auth middleware |
| `SA_*` | Firebase service account fields |
| `AUTH_MOC_ENABLED`, `AUTH_MOC_TOKEN`, `AUTH_MOC_JSON` | Local mock auth only; never in production |
| `TELEGRAM_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_DIGEST_HOUR_UTC` | Optional Telegram alerts, account linking and daily digest |
| `REGISTRATION_INVITE_ONLY` | When `true`, `POST /api/users` requires a valid invite code |
| `ANTHROPIC_API_KEY`, `COACH_MODEL` | Optional AI coach (`POST /api/coach/advice`) |

`NODE_ENV=production` refuses to boot unless `FIREBASE_ENABLED=true` and
`AUTH_MOC_ENABLED` is not `true`. Tests and local Docker Compose use mock auth
(`Authorization: Bearer mock-token:<uid>`); production never runs with mock auth.

## Scripts

Run from `api/`:

| Command | Description |
|---|---|
| `bun run start:dev` | Watch-mode server |
| `bun run build` | Prisma generate + `nest build` to `dist/` |
| `bun run typecheck` | `tsc -p tsconfig.check.json` |
| `bun run lint` | ESLint with `--fix` (CI runs `bunx eslint "{src,test}/**/*.ts"` without `--fix`) |
| `bun run test` | Vitest unit tests |
| `bun run test:cov` | Unit tests with the **100%** coverage gate |
| `bun run test:e2e` | Mocked HTTP e2e suite |
| `bun run test:e2e:db` | Persona journeys against Docker Postgres + Redis |
| `bun run prisma:generate` | Regenerate the Prisma client |
| `bun run prisma:push` | Push the schema to `DATABASE_URL` |
| `bun run prisma:seed` | Seed base data and homologation personas |

## Architecture

- `src/<domain>/` — one NestJS module per domain (`workouts`, `workouts-sessions`,
  `gyms`, `personals`, `progress`, `imports`, `export`, `telegram`, `coach`, ...).
- `src/access/` — `AccessService` ownership rules (self, contracted students, gym owner,
  admin-only catalog writes) plus `@CurrentUserId()`.
- `src/auth/` — Firebase middleware and the local mock-token resolver.
- `src/configs/` — environment config and production auth safety checks.
- `src/cache/` — global cache module (Redis or in-memory).
- `src/prisma.service.ts` — Prisma client with the `pg` adapter and connection pool.
- `prisma/schema.prisma` — data model; `prisma/seed*.ts` — seeds.
- `test/` — mocked and real-DB end-to-end suites.

Catalog endpoints (`/api/exercises`, `/api/methods`) use `CacheInterceptor` and are
invalidated on writes. Imports accept Strong/Hevy/FitNotes-style CSV, My Academy JSON
backups, Hevy Pro API data and Apple Health body-weight exports; imports skip days that
already have a matching log so re-importing is idempotent.

## Tests

```bash
cd api
bun run prisma:generate
bun run typecheck
bunx eslint "{src,test}/**/*.ts"
bun run test:cov
bun run test:e2e
bun run build
```

Unit and mocked e2e tests do not need a database. The real-DB persona suite
(`bun run test:e2e:db`) expects the local Docker stack or `E2E_DATABASE_URL` and
`E2E_REDIS_URL` to be reachable.
