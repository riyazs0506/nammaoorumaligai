/**
 * Build-time prerendering.
 *
 *   vite build                                    → dist/ (client)
 *   vite build --ssr src/entry-server.jsx         → dist-ssr/entry-server.js
 *   node scripts/prerender.mjs                    → dist/<route>/index.html for every public route
 *
 * Each page gets its real headings, copy, product data, <title>, meta, canonical
 * and JSON-LD in the static HTML. The untouched client shell is kept as
 * dist/app-shell.html for SPA fallback (cart, checkout, account, admin, search…).
 * Also writes sitemap.xml and robots.txt from the same route list.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js')

// env (same precedence Vite uses for production builds)
async function loadEnv() {
  const env = { ...process.env }
  for (const f of ['.env', '.env.production', '.env.local', '.env.production.local']) {
    const p = path.join(root, f)
    if (!existsSync(p)) continue
    for (const line of (await readFile(p, 'utf8')).split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && process.env[m[1]] === undefined) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
  return env
}

const HEAD_TAG = /<title>[\s\S]*?<\/title>|<meta\b[^>]*\/?>|<link\b[^>]*\/?>/g

/** React 19 renders <title>/<meta>/<link> where they appear; move them into <head>. */
function splitHead(html) {
  const head = []
  const body = html.replace(HEAD_TAG, (tag) => {
    head.push(tag)
    return ''
  })
  // keep one <title> (the last rendered wins, matching client behaviour)
  const titles = head.filter((t) => t.startsWith('<title'))
  const rest = head.filter((t) => !t.startsWith('<title'))
  return { head: [titles.at(-1), ...rest].filter(Boolean).join('\n    '), body }
}

async function main() {
  const env = await loadEnv()
  if (env.VITE_PRERENDER === 'false') {
    console.log('[prerender] VITE_PRERENDER=false — skipping (pure SPA build).')
    await writeFile(path.join(dist, 'app-shell.html'), await readFile(path.join(dist, 'index.html'), 'utf8'))
    return
  }
  const siteUrl = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '')
  const indexing = env.VITE_ENABLE_INDEXING === 'true'

  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  // SPA fallback shell: no prerendered markup, generic noindex head
  await writeFile(
    path.join(dist, 'app-shell.html'),
    template.replace('<!--seo-head-->', '<title>Namma Ooru Maligai</title>\n    <meta name="robots" content="noindex, nofollow" />').replace('<!--app-html-->', '')
  )

  const { render, publicRoutes } = await import(pathToFileURL(ssrEntry).href)
  const routes = [...publicRoutes]
  let ok = 0
  const failures = []
  const t0 = Date.now()

  const write = async (route, file) => {
    const html = await render(route)
    const { head, body } = splitHead(html)
    if (!/<h1[\s>]/.test(body)) throw new Error('no <h1> in rendered output')
    const page = template
      .replace('<!--seo-head-->', head)
      .replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="${route}">${body}</div>`)
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, page)
  }

  for (const route of routes) {
    const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html')
    try {
      await write(route, file)
      ok++
    } catch (e) {
      failures.push(`${route}: ${e.message}`)
    }
  }
  // static 404 page for hosts that serve one (rendered from an unknown path)
  try {
    const html = await render('/__not-found__')
    const { head, body } = splitHead(html)
    await writeFile(path.join(dist, '404.html'), template.replace('<!--seo-head-->', head).replace('<!--app-html-->', body))
  } catch (e) {
    failures.push(`404: ${e.message}`)
  }

  // sitemap.xml — public, indexable routes only
  const today = new Date().toISOString().slice(0, 10)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap)

  // robots.txt — blocks everything while VITE_ENABLE_INDEXING=false
  const robots = indexing
    ? `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /admin\nDisallow: /search\nDisallow: /order-success\nDisallow: /login\nDisallow: /register\nDisallow: /forgot-password\nDisallow: /wishlist\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    : `# Demo phase: indexing disabled (VITE_ENABLE_INDEXING=false)\nUser-agent: *\nDisallow: /\n`
  await writeFile(path.join(dist, 'robots.txt'), robots)

  await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true })
  console.log(`[prerender] ${ok}/${routes.length} routes in ${Date.now() - t0} ms · sitemap ${routes.length} URLs · indexing ${indexing ? 'ON' : 'OFF'}`)
  if (failures.length) {
    console.error('[prerender] failures:\n  ' + failures.join('\n  '))
    process.exit(1)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
