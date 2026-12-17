/**
 * Build-time prerender entry (used by scripts/prerender.mjs).
 * Renders a route to static HTML, waiting for every lazy route chunk.
 */
import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'
import { preloadRoute } from './routes/AppRoutes.jsx'
import { products } from './data/products.js'
import { categories } from './data/categories.js'
import { recipes } from './data/recipes.js'
import { articles } from './data/articles.js'

export async function render(url) {
  await preloadRoute(url)
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <App helmetContext={{}} />
      </StaticRouter>
    </StrictMode>,
    // keep every Suspense boundary inline: complete HTML for crawlers, no out-of-order swap scripts
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  )
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html
}

/** Public, indexable routes that get static HTML. */
export const publicRoutes = [
  '/',
  '/shop',
  ...categories.map((c) => `/categories/${c.slug}`),
  ...products.map((p) => `/products/${p.slug}`),
  '/combo-packs',
  '/build-your-box',
  '/recipes',
  ...recipes.map((r) => `/recipes/${r.slug}`),
  '/journal',
  ...articles.map((a) => `/journal/${a.slug}`),
  '/about-us',
  '/contact',
  '/faq',
  '/shipping-policy',
  '/return-policy',
  '/privacy-policy',
  '/terms-and-conditions',
]
