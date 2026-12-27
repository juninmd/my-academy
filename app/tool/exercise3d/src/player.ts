import { ExercisePlayer, type Mistake, type Sex } from './player/index'

interface Exercise {
  muscles: { name: string; share: number }[]
  mistakes: (Mistake & { label: string })[]
}

const DATA = 'data'
const SEX_KEY = 'exercise3d.sex'
const SLOW = 0.4

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const query = new URLSearchParams(location.search)
const clip = query.get('clip') ?? ''
const dark = query.get('theme') === 'dark'
document.documentElement.dataset.theme = dark ? 'dark' : 'light'

const status = $('status')

// Storage throws when the browser blocks it for embedded pages.
function savedSex(): Sex {
  try {
    return localStorage.getItem(SEX_KEY) === 'female' ? 'female' : 'male'
  } catch {
    return 'male'
  }
}

function saveSex(sex: Sex) {
  try {
    localStorage.setItem(SEX_KEY, sex)
  } catch {
    // The choice just lasts until the page closes.
  }
}

function button(label: string, onClick: () => void, className = '') {
  const element = document.createElement('button')
  element.type = 'button'
  element.textContent = label
  element.className = className
  element.addEventListener('click', onClick)
  return element
}

function showForms(player: ExercisePlayer, mistakes: Exercise['mistakes']) {
  const forms = [null, ...mistakes]
  const buttons = forms.map((mistake) =>
    button(mistake ? mistake.label : 'Forma certa', () => pick(mistake), mistake ? 'wrong' : ''),
  )
  function pick(mistake: Mistake | null) {
    player.compare(mistake)
    forms.forEach((form, i) => buttons[i].setAttribute('aria-pressed', String(form === mistake)))
  }
  $('forms').replaceChildren(...buttons)
  pick(null)
}

async function start() {
  const response = await fetch(`${DATA}/exercises.json`)
  const exercise = ((await response.json()) as Record<string, Exercise>)[clip]
  if (!exercise) throw new Error(`Unknown clip "${clip}"`)

  const player = new ExercisePlayer($<HTMLCanvasElement>('stage'), {
    data: DATA,
    accent: dark ? 0xff5a1f : 0xc2410c,
  })
  let sex = savedSex()

  async function load() {
    status.textContent = 'Carregando o boneco 3D…'
    const shown = await player.load(clip, sex, exercise.muscles.map((m) => m.share))
    if (!shown) return
    status.textContent = ''
    $('body').textContent = sex === 'male' ? 'Ver mulher' : 'Ver homem'
    showForms(player, exercise.mistakes)
  }

  $('play').addEventListener('click', () => {
    if (player.playing) player.pause()
    else player.play()
    $('play').textContent = player.playing ? 'Pausar' : 'Continuar'
  })
  $('slow').addEventListener('click', () => {
    player.speed = player.speed === 1 ? SLOW : 1
    $('slow').setAttribute('aria-pressed', String(player.speed !== 1))
  })
  $('body').addEventListener('click', () => {
    sex = sex === 'male' ? 'female' : 'male'
    saveSex(sex)
    load().catch(fail)
  })

  await load()
  $('muscles').textContent = exercise.muscles.map((m) => m.name).join(' · ')
  $('muscles').hidden = false
  $('controls').hidden = false
}

function fail(error: unknown) {
  // A newer choice of body cancels the download before it.
  if (error instanceof DOMException && error.name === 'AbortError') return
  console.error(error)
  status.textContent = 'Não foi possível carregar o boneco 3D neste aparelho.'
}

// The app scrolls the page around this frame, so it needs the wheel.
addEventListener(
  'wheel',
  (event: WheelEvent) => {
    event.preventDefault()
    if (parent !== window) parent.postMessage({ exercise3dWheel: event.deltaY }, location.origin)
  },
  { passive: false, capture: true },
)

start().catch(fail)
