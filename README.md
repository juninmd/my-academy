<div align="center">

# 🏋️ My Academy

**Workouts, personal trainers and gyms in one app.**
Students log their training, personal trainers follow their students, and gym owners run memberships and payments.

[![Flutter](https://img.shields.io/badge/Flutter-Web%20·%20Android%20·%20iOS-02569B?logo=flutter&logoColor=white)](app/)
[![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)](api/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](api/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)](api/prisma/schema.prisma)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](docker-compose.yml)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](docker-compose.yml)
[![Coverage](https://img.shields.io/badge/API%20coverage-100%25-brightgreen)](api/vitest.config.ts)

<img src="docs/screenshots/student-home-desktop.png" alt="Student dashboard on desktop: today's workout, weekly goal and recent progress" width="820">

</div>

---

## ✨ One app, three roles

| 🧑‍🎓 Student | 🧑‍🏫 Personal trainer | 🏢 Gym owner |
|---|---|---|
| Build workout plans from an exercise catalog with [freely licensed pictures](docs/exercise-media.md) | Contract students and see them in one list | Create a gym and its membership plans |
| Guided workout player: sets, fractional loads (22.5 kg), RPE, rest timer | Prescribe workouts and record physical assessments | Enroll students and track their memberships |
| Dashboard with weekly goal, volume, streak and charts | Student page with real data: training days, volume, activity, untrained muscles | Record payments: pending → paid → overdue |
| Calendar, progress analytics and personal records | Send a plan to a student, from scratch or a ready plan | Dashboard: active members, monthly revenue, overdue payments |
| Plans from the personal trainer are marked "do seu personal"; assessments history in the profile | Telegram alerts: a student trained, or has been away 5+ days | Telegram daily digest of overdue payments |

Telegram alerts need a linked chat: the app shows a one-time code that the user sends to the bot
(`/start CODE`); the bot webhook stores the chat id. See the `TELEGRAM_*` variables in `api/.env.example`.

Onboarding asks for the role once and saves it on the server, so a new device skips it.

**Works with what you already use**

- Bring your history: CSV from Strong, Hevy or FitNotes, the Hevy Pro API, and body weight from Apple Health. Export everything as JSON or CSV.
- Telegram alerts for trainers and gym owners: student workouts, absences and overdue payments (optional).
- An [MCP server](mcp/) lets an AI assistant read a student's progress, recovery and body weight.

## 📸 Screenshots

All names and numbers below are fictional, from the local demo stack.

### On the phone

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/student-home.png" width="200" alt="Home: today's workout, weekly goal and tip of the day"><br><sub>Home · today's workout</sub></td>
    <td align="center"><img src="docs/screenshots/workout-details.png" width="200" alt="Workout plan with exercises, sets and rest"><br><sub>Workout plan</sub></td>
    <td align="center"><img src="docs/screenshots/workout-player.png" width="200" alt="Workout player with sets, load and last performance"><br><sub>Workout player</sub></td>
    <td align="center"><img src="docs/screenshots/calendar.png" width="200" alt="Calendar with trained days and the sessions of one day"><br><sub>Calendar</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/progress.png" width="200" alt="Weekly volume and sets charts"><br><sub>Progress</sub></td>
    <td align="center"><img src="docs/screenshots/records.png" width="200" alt="Personal records with estimated one-rep max"><br><sub>Records</sub></td>
    <td align="center"><img src="docs/screenshots/musculos-recuperacao.png" width="200" alt="Push and pull balance and recovery by muscle"><br><sub>Muscle balance and recovery</sub></td>
    <td align="center"><img src="docs/screenshots/personal-students.png" width="200" alt="Personal trainer list of students"><br><sub>Personal trainer · students</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/exercise-3d-details.png" width="200" alt="Exercise page with a 3D figure doing a dumbbell bench press"><br><sub>How to do it in 3D</sub></td>
    <td align="center"><img src="docs/screenshots/exercise-3d-mistake.png" width="200" alt="3D figure on the leg press with the knees marked in red"><br><sub>Common mistakes in 3D</sub></td>
    <td align="center"><img src="docs/screenshots/exercise-3d-player.png" width="200" alt="3D figure opened over a running workout"><br><sub>3D during the workout</sub></td>
  </tr>
</table>

### On the desktop

On wide screens the bottom bar becomes a side navigation.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/owner-gym-desktop.png" alt="Gym owner dashboard with members"><br><sub>Gym owner · members</sub></td>
    <td align="center"><img src="docs/screenshots/owner-payments-desktop.png" alt="Gym owner payments: paid, pending and overdue"><br><sub>Gym owner · payments</sub></td>
  </tr>
</table>

## 🧱 Architecture

```mermaid
flowchart LR
  subgraph Client
    APP["Flutter app<br/>Riverpod · GoRouter · Dio"]
  end
  subgraph Server["API · NestJS 12 on Bun"]
    AUTH["Firebase / mock auth<br/>middleware"]
    ACCESS["AccessService<br/>ownership rules"]
    MODS["Domain modules<br/>workouts · sessions · gyms · personals · …"]
  end
  APP -- "Bearer token" --> AUTH --> ACCESS --> MODS
  MODS -- Prisma --> PG[(PostgreSQL 16)]
  MODS -- "catalog cache" --> RD[(Redis 7)]
```

| Path | What lives there |
|---|---|
| [`api/`](api/) | NestJS 12 (ESM, TypeScript 6) on Bun, Prisma 7 + `@prisma/adapter-pg`, Redis cache, OpenAPI docs |
| [`app/`](app/) | Flutter with Clean Architecture per feature (`data` / `domain` / `presentation`) and Riverpod |
| [`mcp/`](mcp/) | Node MCP server exposing read-only student analytics tools (progress, recovery, plate loading, coach advice) |
| [`food/`](food/) | **WebDiet** meal-planning Flutter app (daily plan, macros, food catalog, shopping list, BMI, l10n en/pt) + Express static server |
| [`docker-compose.yml`](docker-compose.yml) | Local stack: Postgres, Redis and the seeded API |

**Authorization:** users act on their own data, personal trainers on their contracted students, gym owners on their gyms. Catalog writes (exercises, methods) are ADMIN-only; users pick STUDENT, PERSONAL or OWNER during onboarding, and ADMIN is only granted in the database. In production the API refuses to boot without Firebase auth or with mock auth enabled.

## 🥗 Food module (WebDiet)

The former `juninmd/my-food` repository was unified into this monorepo as [`food/`](food/), preserving its Flutter app (`lib/`, `test/`, `assets/`, `l10n.yaml`, `web/`, `android/`), tests, localizations and screenshots. It is a standalone meal-planning app: breakfast/lunch/dinner plan, calorie and macro dashboard, shopping list, on-device food catalog, BMI calculator, random quote/recipe and English/Portuguese l10n. It talks to no backend database; the small Node/Express server only serves the built web app.

<img src="food/docs/screenshots/home.png" alt="WebDiet Today dashboard" width="720">

```bash
cd food
flutter pub get
flutter gen-l10n
flutter analyze
flutter test
flutter build web --release

pnpm install --frozen-lockfile   # Node static server dependencies
pnpm run build                   # tsc server.ts -> dist/
PORT=8089 pnpm start             # serve build/web
```

Food CI lives in [`.github/workflows/food.yml`](.github/workflows/food.yml) and is path-filtered to `food/**`; details are in [`food/README.md`](food/README.md) and [`food/README.pt.md`](food/README.pt.md).

## 🚀 Quick start

**Requirements:** Docker, plus Flutter (stable) to run the app.

```bash
# 1. API + Postgres + Redis, seeded with test personas and mock auth
docker compose up -d --build
curl -fsS http://localhost:9000/health        # {"status":"ok"}

# 2. Flutter app pointing to the local API, with persona login
cd app
flutter pub get
flutter run -d chrome \
  --dart-define=USE_MOCK_AUTH=true \
  --dart-define=API_BASE_URL=http://localhost:9000/api/
```

API docs: <http://localhost:9000/reference> (Scalar) · <http://localhost:9000/docs> (Swagger UI).

### Test personas

With mock auth, sign in with any password:

| Email | Role | What to try |
|---|---|---|
| `aluno@myacademy.dev` | Student | Create a workout, run the player, check the dashboard and calendar |
| `personal@myacademy.dev` | Personal trainer | Students tab, prescriptions, assessments |
| `dono@myacademy.dev` | Gym owner (OWNER) | Owns "Academia Homologação": plans, enrollments, payments |
| `novo@myacademy.dev` | New user | Full onboarding flow |

Direct API calls use `Authorization: Bearer mock-token:<uid>`, where the uid is one of `hml-student`, `hml-personal`, `hml-owner` or `hml-newbie`.

## 🧪 Quality gates

| Scope | Command | Gate |
|---|---|---|
| API unit | `cd api && bun run test:cov` | Vitest, **100 %** coverage threshold |
| API types + lint | `bun run typecheck && bun run lint` | tsc + ESLint 10 |
| API e2e (mocked) | `bun run test:e2e` | Controllers and pipes end to end |
| API e2e (real DB) | `bun run test:e2e:db` | Persona journeys against Docker Postgres + Redis |
| MCP | `cd mcp && bun run test:cov` | Vitest, **100 %** coverage threshold |
| App | `cd app && flutter analyze && flutter test` | Lints + widget/unit tests |
| Food | `cd food && flutter analyze && flutter test && pnpm run build` | Lints + widget/unit tests + static server build |

Tests run with at most 2 workers so they don't overload the machine. The API gates (typecheck, lint, unit with coverage, mocked e2e, build) also run on every PR in [`ci.yml`](.github/workflows/ci.yml).

## 📚 More docs

- [`api/README.md`](api/README.md): API setup, environment variables, Prisma, imports/exports and tests
- [`app/README.md`](app/README.md): Flutter app setup, features and architecture
- [`mcp/README.md`](mcp/README.md): MCP server tools, configuration and Claude Desktop setup
- [`food/README.md`](food/README.md) / [`food/README.pt.md`](food/README.pt.md): unified WebDiet module (features, commands, architecture)
- [`BUSINESS_RULES.md`](BUSINESS_RULES.md): domain rules
- [`SECURITY.md`](SECURITY.md): how to report vulnerabilities
- [`validation_note.md`](validation_note.md): latest homologation run and fixed bugs
