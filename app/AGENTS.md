# AGENTS.md: Flutter app

Read the [root AGENTS.md](../AGENTS.md) first: commands, personas and repository rules live there.

## Where things are

- `lib/features/<feature>/`: `data/` (DTOs, data sources, repositories), `domain/` (entities, interfaces), `presentation/` (pages, widgets, providers)
- `lib/core/network/`: `ApiClient` (Dio), retries, server wake-up banner and the local mock session
- `lib/core/router/`: routes (`app_router.dart`) and the tabs each role sees (`app_destinations.dart`)
- `lib/core/theme/`: `pulse_tokens.dart` holds colors, radii and motion; use them instead of raw values
- `lib/core/widgets/`: shared widgets, `pulse/` first
- `test/`: mirrors `lib/`

## Rules

1. **Max 150 lines per widget or file.** Extract a widget when it grows.
2. Prefer composition over inheritance for UI components.
3. No dynamic types unless strictly necessary; data and domain layers return `Either<Failure, T>`.
4. Never show a raw exception to the person: map it to a short sentence in pt-BR.
5. `flutter analyze` and `flutter test` must pass before a change is done.
6. `*.g.dart` files are generated and tracked: run build_runner, never edit them by hand.

## Gotchas

- `flutter test` runs without a server. Override providers in a `ProviderScope` instead of calling the API.
- Hive boxes (`workouts`, `exercise_logs`) are opened in `main.dart`; tests that read them must open them first.
- Exercise pictures come from the catalog URL. When one is missing, `AppImage` shows a dumbbell.
- `assets/exercise3d/` is generated from `tool/exercise3d/` (`bun run build`, `bun run sync`): never edit it by hand. New data subfolders must also be listed in `pubspec.yaml`.
