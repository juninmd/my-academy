# 3D exercise player

Source of `app/assets/exercise3d/`: the page that shows a 3D figure doing an exercise, right and wrong.
The app embeds it in an iframe (web) or a WebView (Android/iOS).

- `src/player/`: copied from [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises) v2.0.0
  (commit `f28f0b3`), MIT. Only change: zoom is off, so the wheel scrolls the app.
- `src/player.ts`, `index.html`, `player.css`: the pt-BR page around it.
- `scripts/clips.ts`: which clips ship, and their pt-BR texts.

```bash
bun install --frozen-lockfile
bun run typecheck
bun run build                                   # after changing src/
bun run sync /path/to/talktofit-3d-exercises    # after changing scripts/clips.ts
```

To add an exercise: add its clip id to `scripts/clips.ts`, run `sync`, then map the catalog name in
`lib/features/workouts/domain/utils/exercise_animation.dart`.

Licenses ship with the data: `data/LICENSE.txt` (player, bodies, movements) and
`data/equipment/gym3d-LICENSE.txt` (gym machines). Both are MIT and must stay with the files.
