# AGENTS.md

My Academy: gym management platform. NestJS API (`api/`) and Flutter app (`app/`), plus an MCP server (`mcp/`). Details in `CLAUDE.md`; this file is the short contract for agents.

## Stack

- API: NestJS 12, TypeScript, Bun, Prisma on PostgreSQL, Redis cache, Firebase auth
- App: Flutter (Dart >= 3.13), Riverpod, GoRouter, Dio; web deployed to Netlify
- MCP: Node 20+, Vitest, Bun lockfile
- Food (`food/`): Flutter meal-planning app (WebDiet, Dart >= 3.5, `setState`, l10n) + Express 5 static server on Node 20 / pnpm

## Commands

```bash
# API (run in api/)
bun install --frozen-lockfile
bun run prisma:generate        # after any schema.prisma change
bun run typecheck
bunx eslint "{src,test}/**/*.ts"   # CI form; `bun run lint` adds --fix
bun run test:cov               # Vitest, 100% coverage gate
bun run test:e2e               # mocked database
bun run test:e2e:db            # personas on real Postgres + Redis (local stack up)
bunx vitest run src/users      # one folder
bun run build

# Local stack (repo root): Postgres :5433, Redis :6380, API :9000
docker compose up -d --build
curl -fsS http://localhost:9000/health

# App (run in app/)
flutter pub get
flutter analyze
flutter test
dart run build_runner build --delete-conflicting-outputs   # after @riverpod / json annotations
flutter build web
# See the app with data: local stack up, then sign in as aluno@, personal@ or dono@myacademy.dev (any password)
flutter run -d chrome --dart-define=USE_MOCK_AUTH=true --dart-define=API_BASE_URL=http://localhost:9000/api/

# MCP (run in mcp/)
bun install --frozen-lockfile
bun run test:cov               # Vitest, 100% coverage gate

# Food / WebDiet (run in food/)
pnpm install --frozen-lockfile
pnpm run build             # tsc for server.ts
flutter pub get
flutter gen-l10n
flutter analyze
flutter test
flutter build web --release
```

## Structure

- `api/src/<domain>/` - one NestJS module per domain (exercises, progress, gyms, ...)
- `api/prisma/` - `schema.prisma`, migrations, seeds
- `app/lib/features/<feature>/` - `data/`, `domain/`, `presentation/` (Clean Architecture)
- `app/lib/core/` - network (`ApiClient`), router, exceptions, theme, widgets, utils
- `docs/` - project docs and screenshots; `BUSINESS_RULES.md` for domain rules
- `mcp/` - MCP server package with its own tests
- `food/` - unified WebDiet Flutter app (`lib/`, `test/`, `assets/`, `l10n.yaml`, `web/`, `android/`), Express static server (`server.ts`, `package.json`, `pnpm-lock.yaml`), and its own `README.md`, `docs/screenshots` and `docs/security`

## Conventions

- Max 150 lines per file or widget; refactor when it grows.
- Composition over inheritance for UI components.
- No `dynamic` unless strictly necessary. Use `dartz` `Either` in domain and data layers.
- Every new API code path needs tests; the 100% coverage gate is enforced in CI.
- Workflow: Plan -> Act -> Validate. `flutter test` must pass before any change is done.
- UI text and API messages people read are in Portuguese (pt-BR); code, commits and docs are in English.
- Refresh `docs/screenshots/` when a screen changes, with the local personas only: never real names or emails.
- `GEMINI.md` files are the instruction set for AI tools; keep them consistent with this file.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.

## Gotchas

- Package manager is Bun (`api/bun.lock`, CI uses `--frozen-lockfile`). `api/GEMINI.md` says pnpm; that is stale. Do not add a pnpm or npm lockfile.
- `food/` keeps its own pnpm lockfile (`food/pnpm-lock.yaml`) for the small Express static server; its Flutter package is named `webdiet` and keeps `food/pubspec.lock`. Food CI is path-filtered in `.github/workflows/food.yml`.
- Env vars (names only, values stay out of git): `FIREBASE_ENABLED`, `AUTH_MOC_ENABLED`, `AUTH_MOC_JSON`, `REDIS_URL`, `CORS_ORIGINS`, `REGISTRATION_INVITE_ONLY`, `ANTHROPIC_API_KEY` and `COACH_MODEL` (AI coach), `TELEGRAM_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_DIGEST_HOUR_UTC`, `SA_*`. `NODE_ENV=production` refuses to boot with mock auth.
- Local dev uses mock auth: `Authorization: Bearer mock-token:<uid>` with the homologation personas from `api/prisma/seed-homologation.ts`.
- Generated files: `app/**/*.g.dart` is tracked. Regenerate with build_runner; never hand-edit.
