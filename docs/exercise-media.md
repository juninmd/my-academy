# Exercise media

Catalog exercise pictures are drawings bundled in the app, about 0.5 MB for the 25 exercises.

- **Sources:** 22 drawings from [Everkinetic](https://github.com/everkinetic/data) and 3 from [Workout Guide](https://github.com/bryllim/workout-guide), which extends it. Both are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **What the license asks:** credit the authors, say that the drawings were changed, and share changed drawings under the same license. The exercise details screen shows the credit, and `CREDITS.txt` ships next to the files. Keep both. The license covers the drawings, not the app's code.
- **Format:** one animated WebP per exercise, 720×480 on white, start position then end position, 0.8 s each. The figure stays inside the area that square and wide crops keep.
- **Mapping:** `api/prisma/exercise-media.ts` maps the catalog name to a file in `app/assets/images/exercises/`. The seed stores that path in `exercises.image`.
- **Approximations:** `Elevação Frontal com Kettlebel` shows a weight plate, `Tríceps Testa Barra W` a straight bar, and `Elevação de Quadril com Step` a bench and a barbell. No drawing with the exact equipment was found.

## Add or change a picture

Add the slug and its source to `app/tool/exercise_images/sources.json`, then:

```bash
pip install pillow numpy
python3 app/tool/exercise_images/build.py
```

## Existing databases

Earlier versions used photos from free-exercise-db, served from a bucket. That project now says [not to assume the photos are public domain](https://github.com/yuhonas/free-exercise-db#license--attribution), so the app no longer uses them.

`bun run prisma:seed` moves the rows of earlier seeds, exercises and workout covers, to the drawings and leaves pictures that someone chose alone. Publish the app first: a version without the drawings shows the fallback icon for them.

## 3D figures

Exercise details and the workout player also show a 3D figure doing the exercise, in the right form and with common mistakes.

- **Source:** [cihataykas/talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises) v2.0.0, MIT. The gym machines in it come from [gym3d](https://github.com/devteamdrew/gym3d), also MIT. Both license texts ship in `app/assets/exercise3d/data/` and must stay there.
- **Location:** bundled in the app (about 24 MB, 24 exercises on a male and a female body). The web app downloads only the files of the exercise on screen.
- **Mapping:** `app/lib/features/workouts/domain/utils/exercise_animation.dart` maps the catalog name to a clip. An exercise without a clip keeps only its picture; in the seeded catalog that is `Flexora em pé unilateral (Vertical)`.
- **Add or change exercises:** see `app/tool/exercise3d/README.md`.
