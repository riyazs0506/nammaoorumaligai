/**
 * Catalogue search that understands English names, Tamil script, common
 * Tanglish spellings (thuvaram, kollu, nallennai…), categories and tags.
 */
import { categories } from '../data/categories.js'

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// loosen Tanglish spelling variants: th/t, dh/d, zh/l, double letters, aa/a…
const loose = (s) =>
  norm(s)
    .replace(/th/g, 't').replace(/dh/g, 'd').replace(/zh/g, 'l').replace(/sh/g, 's')
    .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ou/g, 'u')
    .replace(/(.)\1+/g, '$1')
    .replace(/y$/g, 'i')

function haystack(p) {
  const cat = categories.find((c) => c.slug === p.category)
  return {
    name: norm(p.name),
    ta: norm(p.nameTa),
    rest: norm([cat?.name, cat?.nameTa, ...(p.tags || []), ...(p.keywords || []), p.short].join(' ')),
  }
}

export function searchProducts(query, products) {
  const q = norm(query)
  if (!q) return []
  const terms = q.split(' ').filter(Boolean)
  const qLoose = loose(q)
  const scored = products.map((p) => {
    const h = haystack(p)
    let score = 0
    if (h.name === q || h.ta === q) score += 100
    if (h.name.startsWith(q) || h.ta.startsWith(q)) score += 40
    for (const t of terms) {
      const tl = loose(t)
      if (h.name.includes(t)) score += 20
      if (h.ta.includes(t)) score += 20
      if (h.rest.includes(t)) score += 8
      if (tl.length > 2 && loose(h.rest).includes(tl)) score += 6
      if (tl.length > 2 && loose(h.name).includes(tl)) score += 6
    }
    if (qLoose.length > 3 && loose(`${h.name} ${h.rest}`).includes(qLoose)) score += 12
    return { p, score: score ? score + (p.popularity || 0) / 100 : 0 }
  })
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.p)
}

export const POPULAR_SEARCHES = ['Erode manjal', 'Toor dal', 'Nallennai', 'Karupatti', 'Ragi', 'கொள்ளு', 'Samai', 'Nattu sakkarai']
