# 📱 My Academy App (Flutter)

Flutter client for My Academy: students build and log workouts, personal trainers follow
their contracted students, and gym owners manage plans, enrollments and payments. Targets
Web (deployed to Netlify), Android and iOS.

## Stack

- **Framework:** Flutter (`>=3.47.0`) / Dart (`>=3.13.0`)
- **State:** Riverpod 3 (`flutter_riverpod`, `hooks_riverpod`, `riverpod_annotation`)
- **Navigation:** GoRouter 18 (`lib/core/router/app_router.dart`, generated `.g.dart`)
- **Networking:** Dio (`lib/core/network/api_client.dart`)
- **Local persistence:** Hive boxes for cached workouts and exercise logs
- **Auth:** Firebase Auth / Google Sign-In, with a mock-auth mode for local homologation
- **Other:** `fl_chart`, `table_calendar`, `flutter_local_notifications`, `health`,
  `share_plus`, `file_picker`, `intl` (pt-BR)

## Setup

From the repository root, start the local API stack first (Postgres, Redis, seeded API
on `:9000` with mock auth):

```bash
docker compose up -d --build
```

Then run the app:

```bash
cd app
flutter pub get

# Local homologation against the Docker API; any password signs in a persona
flutter run -d chrome \
  --dart-define=USE_MOCK_AUTH=true \
  --dart-define=API_BASE_URL=http://localhost:9000/api/

# Production web build
flutter build web
```

Useful defines:

| Define | Meaning |
|---|---|
| `API_BASE_URL` | API base URL including `/api/` (defaults to `http://localhost:9000/api/`) |
| `USE_MOCK_AUTH` | `true` uses the local persona login instead of Firebase |

Mock personas: `aluno@myacademy.dev` (student), `personal@myacademy.dev` (personal
trainer), `dono@myacademy.dev` (gym owner). See the root README for direct API tokens.

## Features (`lib/features/`)

| Feature | What it does |
|---|---|
| `auth`, `onboarding`, `users` | Login, server-saved role onboarding, profile and settings |
| `home` | Student dashboard: next workout, weekly goal, streak, activity and quick notes |
| `workouts`, `workouts_series` | Exercise library, workout groups, plan editor and workout player |
| `calendar`, `progress` | Monthly session calendar, charts, muscle recovery/balance and 1RM tracking |
| `assessments`, `students`, `personals` | Assessments and the personal trainer's student list |
| `gym` | Gym owner plans, enrollments, payments and dashboard |
| `telegram_alerts` | Link a Telegram chat and choose alert preferences |
| `data_transfer` | CSV/JSON/Hevy/Apple Health import and JSON/CSV export |
| `health_sync` | Device health/body-weight integration |
| `methods`, `profile`, `admin` | Exercise methods, profile editing and admin invite management |

## Architecture

Clean Architecture per feature under `lib/features/<feature>/`:

- `data/` — DTOs/models, data sources, repository implementations
- `domain/` — entities, repository interfaces
- `presentation/` — pages, widgets and Riverpod providers (`.g.dart` generated files tracked)

Shared code lives in `lib/core/`:

- `network/` — `ApiClient`, Dio provider, mock session
- `router/` — GoRouter configuration and role-based home paths
- `theme/`, `widgets/`, `utils/`, `exceptions/` — theme, shared widgets and helpers

Regenerate Riverpod/JSON code after changing annotations:

```bash
dart run build_runner build --delete-conflicting-outputs
```

## Quality checks

```bash
cd app
flutter analyze
flutter test
```

Integration tests live in `integration_test/`; screenshots used in the root README live
in `docs/screenshots/`. Linting is enforced by `analysis_options.yaml` (`flutter_lints`
plus explicit rules such as `always_declare_return_types` and `prefer_single_quotes`).
