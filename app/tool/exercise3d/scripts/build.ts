/** Bundles the player page into the Flutter assets. */
import { cp } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const out = join(root, '../../assets/exercise3d')
const result = await Bun.build({
  entrypoints: [join(root, 'src/player.ts')],
  outdir: out,
  target: 'browser',
  format: 'iife',
  minify: true,
})
if (!result.success) throw new AggregateError(result.logs, 'Build failed')
for (const file of ['index.html', 'player.css']) await cp(join(root, 'src', file), join(out, file))
