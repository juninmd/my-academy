// Exercise pictures are bundled in the app: free drawings (CC BY-SA 4.0) built by
// app/tool/exercise_images. See docs/exercise-media.md for the credits.
export const EXERCISE_IMAGES_DIR = 'assets/images/exercises';

// Where earlier seeds pointed: bucket photos without a confirmed license, and
// GIFs no longer bundled.
const BUCKET_PHOTOS =
  'https://br-se1.magaluobjects.com/fast-dl-cs/my-academy/exercises/v1/';
const BUNDLED_GIFS = /^assets\/images\/[^/]+\.gif$/;

/** Catalog exercise name -> picture file name. */
export const EXERCISE_MEDIA: Record<string, string> = {
  'Crucifixo Reto': 'crucifixo-reto',
  'Supino com halteres': 'supino-halteres',
  'Supino inclinado com barra': 'supino-inclinado-barra',
  'Crucifixo Inclinado Com Halteres': 'crucifixo-inclinado-halteres',
  'Tríceps Testa Barra W': 'triceps-testa-barra-w',
  'Desenvolvimento com halteres': 'desenvolvimento-halteres',
  'Elevação Frontal': 'elevacao-frontal',
  'Remada Alta': 'remada-alta',
  'Elevação lateral': 'elevacao-lateral',
  'Rosca de bíceps com barra W': 'rosca-biceps-barra-w',
  'Rosca Concentrada': 'rosca-concentrada',
  'Rosca de martelo alternada': 'rosca-martelo-alternada',
  'Tríceps Barra (polia alta)': 'triceps-barra-polia-alta',
  'Tríceps Corda': 'triceps-corda',
  'Tríceps Francês Halteres': 'triceps-frances-halteres',
  'Cadeira Extensora': 'cadeira-extensora',
  'Leg Pres': 'leg-press',
  'Adutor de Coxas': 'adutor-coxas',
  Hack: 'hack',
  'Mesa Flexora': 'mesa-flexora',
  'Cadeira Flexora': 'cadeira-flexora',
  'Flexora em pé unilateral (Vertical)': 'flexora-em-pe-unilateral',
  'Elevação Frontal com Kettlebel': 'elevacao-frontal-kettlebell',
  'Abdução de Quadril Máquina': 'abducao-quadril-maquina',
  'Elevação de Quadril com Step': 'elevacao-quadril-step',
};

export function exerciseImage(name: string): string {
  const slug = EXERCISE_MEDIA[name];
  if (!slug) throw new Error(`No media mapped for exercise "${name}"`);
  return `${EXERCISE_IMAGES_DIR}/${slug}.webp`;
}

/** The current picture for one written by an earlier seed, or null to keep it. */
export function replacementImage(
  image: string | null,
  exerciseName: string,
): string | null {
  if (!image) return null;
  if (image.startsWith(BUCKET_PHOTOS)) {
    return `${EXERCISE_IMAGES_DIR}/${image.slice(BUCKET_PHOTOS.length)}`;
  }
  return BUNDLED_GIFS.test(image) ? exerciseImage(exerciseName) : null;
}
