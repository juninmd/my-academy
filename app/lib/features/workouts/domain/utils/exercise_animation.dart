/// Catalog exercise name -> 3D clip in `assets/exercise3d/data/clips`.
///
/// 'Flexora em pé unilateral (Vertical)' has no matching clip and keeps only
/// its picture.
const _clips = {
  'Abdução de Quadril Máquina': 'machine-hip-abduction',
  'Adutor de Coxas': 'machine-hip-adduction',
  'Cadeira Extensora': 'machine-leg-extension',
  'Cadeira Flexora': 'seated-leg-curl',
  'Crucifixo Inclinado Com Halteres': 'dumbbell-incline-chest-fly',
  'Crucifixo Reto': 'dumbbell-chest-fly',
  'Desenvolvimento com halteres': 'dumbbell-seated-overhead-press',
  'Elevação Frontal': 'dumbbell-front-raise',
  'Elevação Frontal com Kettlebel': 'kettlebell-front-raise',
  'Elevação de Quadril com Step': 'barbell-hip-thrust',
  'Elevação lateral': 'dumbbell-lateral-raise',
  'Hack': 'machine-hack-squat',
  'Leg Pres': 'machine-leg-press',
  'Mesa Flexora': 'lying-leg-curl',
  'Remada Alta': 'barbell-upright-row',
  'Rosca Concentrada': 'dumbbell-concentration-curl',
  'Rosca de bíceps com barra W': 'barbell-curl',
  'Rosca de martelo alternada': 'alternating-hammer-curl',
  'Supino com halteres': 'dumbbell-bench-press',
  'Supino inclinado com barra': 'barbell-incline-bench-press',
  'Tríceps Barra (polia alta)': 'cable-bar-pushdown',
  'Tríceps Corda': 'cable-rope-pushdown',
  'Tríceps Francês Halteres': 'dumbbell-seated-overhead-tricep-extension',
  'Tríceps Testa Barra W': 'ez-bar-skullcrusher',
};

final _byName = {
  for (final entry in _clips.entries) entry.key.toLowerCase(): entry.value,
};

/// Every clip the app can open.
Iterable<String> get exerciseClips => _clips.values;

/// The 3D clip that shows how to do [exerciseName], or null without one.
String? exerciseClip(String? exerciseName) =>
    _byName[exerciseName?.trim().toLowerCase()];
