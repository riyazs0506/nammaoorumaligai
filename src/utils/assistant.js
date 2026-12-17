/**
 * Smart Grocery Assistant — a transparent, rule-based planner (no AI API).
 * Parses budget, family size and intent from a request, then fills a basket
 * from the catalogue within the budget.
 */
const CATEGORY_HINTS = [
  { re: /millet|siruthan|samai|ragi|kambu|thinai|varagu|சிறுதானி/i, cat: 'millets' },
  { re: /oil|ennai|nallennai|எண்ணெய்|marachekku/i, cat: 'cold-pressed-oils' },
  { re: /turmeric|manjal|மஞ்சள்|haldi/i, cat: 'erode-turmeric' },
  { re: /dal|paruppu|பருப்பு|lentil/i, cat: 'dal-varieties' },
  { re: /pulse|gram|payaru|kollu|ulundhu|பயறு/i, cat: 'traditional-pulses' },
  { re: /sweet|sugar|jaggery|sakkarai|karupatti|சர்க்கரை|கருப்பட்டி/i, cat: 'traditional-sweeteners' },
  { re: /mannu|clay/i, cat: 'traditional-paruppu' },
  { re: /rice|arisi|அரிசி|kavuni|samba|segappu|sivappu/i, cat: 'traditional-rice' },
]

// a balanced monthly basket, in priority order (slug, preferred variant index, qty per 2 people)
const MONTHLY = [
  ['toor-dal', 1, 0.5], ['cold-pressed-gingelly-oil', 1, 0.5], ['erode-cooking-turmeric', 1, 0.5], ['urad-dal', 0, 0.5],
  ['moong-dal', 0, 0.5], ['chana-dal', 0, 0.5], ['cold-pressed-groundnut-oil', 1, 0.5], ['nattu-sakkarai', 0, 0.5],
  ['foxtail-millet', 0, 0.5], ['little-millet', 0, 0.5], ['green-gram', 0, 0.5], ['finger-millet', 0, 0.5], ['karupatti', 0, 0.5],
]

export function parseRequest(text) {
  const t = text.toLowerCase().replace(/,/g, '')
  const budgetMatch = t.match(/(?:₹|rs\.?|inr|under|below|within|budget)\s*(\d{2,6})/) || t.match(/(\d{3,6})\s*(?:₹|rs|rupees|inr)/)
  const familyMatch = t.match(/(?:family of|for)\s*(\d{1,2})|(\d{1,2})\s*(?:people|members|persons)/)
  const cats = CATEGORY_HINTS.filter((h) => h.re.test(text)).map((h) => h.cat)
  return {
    budget: budgetMatch ? Number(budgetMatch[1]) : null,
    family: familyMatch ? Number(familyMatch[1] || familyMatch[2]) : null,
    monthly: /month|monthly|stock up|family|groceries|essentials/.test(t),
    combo: /combo|set|pack/.test(t),
    cats: [...new Set(cats)],
  }
}

export function planBasket(text, products) {
  const req = parseRequest(text)
  const inStock = (p, vi = 0) => p && p.variants[vi] && p.variants[vi].stock > 0
  const family = req.family || (req.monthly ? 4 : 2)
  const budget = req.budget ?? (req.monthly ? 1500 : 600)
  let candidates = []

  if (req.cats.length && !req.monthly) {
    candidates = products
      .filter((p) => req.cats.includes(p.category) && p.useType !== 'external')
      .sort((a, b) => b.popularity - a.popularity)
      .map((p) => ({ p, vi: 0, qty: 1 }))
  } else {
    candidates = MONTHLY.map(([slug, vi, per2]) => {
      const p = products.find((x) => x.slug === slug)
      const v = inStock(p, vi) ? vi : 0
      return { p, vi: v, qty: Math.max(1, Math.round(per2 * family / 2)) }
    }).filter((c) => c.p && (!req.cats.length || req.cats.includes(c.p.category)))
  }

  const basket = []
  let total = 0
  for (const c of candidates) {
    const v = c.p.variants[c.vi]
    if (!v || v.stock <= 0) continue
    let qty = Math.min(c.qty, v.stock)
    while (qty > 0 && total + v.price * qty > budget) qty--
    if (qty <= 0) {
      // try the smaller variant before giving up on this item
      const small = c.p.variants[0]
      if (small !== v && small.stock > 0 && total + small.price <= budget) {
        basket.push({ product: c.p, variant: small, qty: 1 }); total += small.price
      }
      continue
    }
    basket.push({ product: c.p, variant: v, qty })
    total += v.price * qty
  }

  const parts = []
  if (req.monthly) parts.push(`a monthly basket for a family of ${family}`)
  if (req.cats.length) parts.push(req.cats.map((c) => c.replace(/-/g, ' ')).join(', '))
  const summary = basket.length
    ? `Here is ${parts.join(' — ') || 'a basket'} within ₹${budget.toLocaleString('en-IN')}: ${basket.length} item${basket.length > 1 ? 's' : ''}, ₹${total.toLocaleString('en-IN')} in total (₹${(budget - total).toLocaleString('en-IN')} left).`
    : `I could not fit anything within ₹${budget.toLocaleString('en-IN')}. Try a slightly higher budget.`
  return { request: req, budget, family, basket, total, summary }
}

export const ASSISTANT_EXAMPLES = [
  'Monthly groceries under ₹1,500',
  'Millet products under ₹500',
  'Traditional oil combo',
  'Groceries for a family of four',
]
