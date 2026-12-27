/**
 * Copies the clips the app uses, and only the files they need, from a clone of
 * talktofit-3d-exercises: `bun run sync /path/to/talktofit-3d-exercises`.
 */
import { cp, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { readClip } from '../src/player/asset'
import { CLIPS, translate } from './clips'

interface CatalogEntry {
  id: string
  muscles: { name: string; share: number }[]
  mistakes: { id: string; region: string; label: string }[]
}

const upstream = process.argv[2]
if (!upstream) throw new Error('Usage: bun run sync <talktofit-3d-exercises clone>')
const from = join(upstream, 'data')
const to = join(import.meta.dir, '../../../assets/exercise3d/data')

const catalog: CatalogEntry[] = await Bun.file(join(from, 'catalog.json')).json()
const files = new Set(['skins/male.jpg', 'skins/female.jpg', 'equipment/gym3d-LICENSE.txt'])
const pair = (folder: string, name: string) => files.add(`${folder}/${name}.bin`).add(`${folder}/${name}.json`)
const exercises: Record<string, Omit<CatalogEntry, 'id'>> = {}

for (const id of CLIPS) {
  const entry = catalog.find((e) => e.id === id)
  if (!entry) throw new Error(`"${id}" is not in the upstream catalog`)
  exercises[id] = {
    muscles: entry.muscles.map(({ name, share }) => ({ name: translate(name), share })),
    mistakes: entry.mistakes.map(({ id, region, label }) => ({ id, region, label: translate(label) })),
  }
  for (const sex of ['male', 'female']) {
    const clip = `clips/${id}-${sex}.bin`
    files.add(clip)
    const { header } = readClip(await Bun.file(join(from, clip)).arrayBuffer())
    pair('rigs', header.rig)
    const equipment = [header.prop, header.stationary, ...(header.pieces ?? []).map(([name]) => name), ...(header.rigid ?? [])]
    for (const name of equipment) if (name) pair('equipment', name)
  }
}

await rm(to, { recursive: true, force: true })
for (const file of files) {
  await mkdir(dirname(join(to, file)), { recursive: true })
  await cp(join(from, file), join(to, file))
}
await Bun.write(join(to, 'exercises.json'), JSON.stringify(exercises, null, 1) + '\n')
await cp(join(upstream, 'LICENSE'), join(to, 'LICENSE.txt'))
console.log(`${CLIPS.length} exercises, ${files.size} files`)
