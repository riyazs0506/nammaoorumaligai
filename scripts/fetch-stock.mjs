/**
 * Downloads the Unsplash photos listed in src/data/stockPhotos.js into a
 * scratch folder (.stock-cache/, git-ignored), then writes optimised
 * WebP + AVIF copies (400/800/1600 px) to public/images/stock/ and a CREDITS.md.
 *   npm run stock
 */
import { mkdir, writeFile, access } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { stockPhotos } from '../src/data/stockPhotos.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = join(ROOT, '.stock-cache')
const OUT = join(ROOT, 'public/images/stock')
await mkdir(CACHE, { recursive: true })
await mkdir(OUT, { recursive: true })

const exists = (p) => access(p).then(() => true, () => false)

for (const p of stockPhotos) {
  const raw = join(CACHE, `${p.name}.jpg`)
  if (!(await exists(raw))) {
    const url = `https://images.unsplash.com/${p.photo}?w=1600&q=80&fm=jpg&fit=max`
    const res = await fetch(url)
    if (!res.ok || !String(res.headers.get('content-type')).startsWith('image/')) throw new Error(`Failed ${p.name}: ${res.status}`)
    await writeFile(raw, Buffer.from(await res.arrayBuffer()))
  }
  const meta = await sharp(raw).metadata()
  for (const w of [400, 800, 1600]) {
    const img = sharp(raw).rotate().resize({ width: Math.min(w, meta.width), withoutEnlargement: true })
    await img.clone().webp({ quality: 78, effort: 5 }).toFile(join(OUT, `${p.name}-${w}.webp`))
    await img.clone().avif({ quality: 52, effort: 4 }).toFile(join(OUT, `${p.name}-${w}.avif`))
  }
  process.stdout.write(`${p.name} (${meta.width}x${meta.height})\n`)
}

await writeFile(
  join(OUT, 'CREDITS.md'),
  `# Photo credits\n\nAll photographs in this folder are from [Unsplash](https://unsplash.com) and used under the [Unsplash License](https://unsplash.com/license).\n\n| File | Photographer | Source |\n|---|---|---|\n${stockPhotos.map((p) => `| ${p.name} | ${p.by} | ${p.page} |`).join('\n')}\n`
)
console.log('done')
