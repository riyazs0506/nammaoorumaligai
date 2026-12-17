/**
 * Grocery combo packs — built only from catalogue products.
 * Demo combo prices; savings are computed against current variant prices.
 */
export const combos = [
  {
    id: 'combo-millet-starter',
    slug: 'millet-starter-pack',
    name: 'Millet Starter Pack',
    nameTa: 'சிறுதானிய தொடக்கத் தொகுப்பு',
    description: 'Four easy-to-cook millets to start your siruthaniyam journey — one week, one new grain at a time.',
    items: [
      { slug: 'little-millet', sku: 'NOM-LITTLE-250', qty: 1 },
      { slug: 'foxtail-millet', sku: 'NOM-FOXTAIL-250', qty: 1 },
      { slug: 'kodo-millet', sku: 'NOM-KODO-250', qty: 1 },
      { slug: 'finger-millet', sku: 'NOM-FINGER-250', qty: 1 },
    ],
    price: 210,
    badge: 'Great first box',
  },
  {
    id: 'combo-oil',
    slug: 'traditional-oil-combo',
    name: 'Traditional Oil Combo',
    nameTa: 'பாரம்பரிய எண்ணெய் தொகுப்பு',
    description: 'Groundnut, coconut and gingelly — the three oils of a Tamil kitchen, in 500 ml bottles.',
    items: [
      { slug: 'cold-pressed-groundnut-oil', sku: 'NOM-GNOIL-500', qty: 1 },
      { slug: 'cold-pressed-coconut-oil', sku: 'NOM-CNOIL-500', qty: 1 },
      { slug: 'cold-pressed-gingelly-oil', sku: 'NOM-GGOIL-500', qty: 1 },
    ],
    price: 640,
    badge: 'Bestseller',
  },
  {
    id: 'combo-erode-golden',
    slug: 'erode-golden-combo',
    name: 'Erode Golden Combo',
    nameTa: 'ஈரோடு தங்கத் தொகுப்பு',
    description: 'Our signature collection: cooking and Erode Special turmeric for the kitchen, plus bathing turmeric for external use (packed and labelled separately).',
    items: [
      { slug: 'erode-cooking-turmeric', sku: 'NOM-ECT-100', qty: 1 },
      { slug: 'erode-special-turmeric', sku: 'NOM-ESP-100', qty: 1 },
      { slug: 'bathing-turmeric', sku: 'NOM-BTH-50', qty: 1 },
    ],
    price: 235,
    badge: 'Signature',
  },
  {
    id: 'combo-dal-essentials',
    slug: 'dal-essentials-pack',
    name: 'Dal Essentials Pack',
    nameTa: 'பருப்பு அத்தியாவசியத் தொகுப்பு',
    description: 'Toor, chana, moong and urad dal in 1 kg packs — a month of sambar, vadai, pongal and idli.',
    items: [
      { slug: 'toor-dal', sku: 'NOM-TOOR-1K', qty: 1 },
      { slug: 'chana-dal', sku: 'NOM-CHANA-1K', qty: 1 },
      { slug: 'moong-dal', sku: 'NOM-MOONG-1K', qty: 1 },
      { slug: 'urad-dal', sku: 'NOM-URAD-1K', qty: 1 },
    ],
    price: 599,
  },
  {
    id: 'combo-sweetener',
    slug: 'traditional-sweetener-combo',
    name: 'Traditional Sweetener Combo',
    nameTa: 'பாரம்பரிய இனிப்புத் தொகுப்பு',
    description: 'Nattu Sakkarai for everyday coffee and Karupatti for special sweets — 500 g each.',
    items: [
      { slug: 'nattu-sakkarai', sku: 'NOM-NSK-500', qty: 1 },
      { slug: 'karupatti', sku: 'NOM-KPT-500', qty: 1 },
    ],
    price: 285,
  },
  {
    id: 'combo-family',
    slug: 'namma-ooru-family-pack',
    name: 'Namma Ooru Family Pack',
    nameTa: 'நம்ம ஊரு குடும்பத் தொகுப்பு',
    description: 'A monthly pantry for a family of four: dals, gingelly oil, cooking turmeric, a millet and country sugar.',
    items: [
      { slug: 'toor-dal', sku: 'NOM-TOOR-1K', qty: 2 },
      { slug: 'urad-dal', sku: 'NOM-URAD-1K', qty: 1 },
      { slug: 'cold-pressed-gingelly-oil', sku: 'NOM-GGOIL-1L', qty: 1 },
      { slug: 'erode-cooking-turmeric', sku: 'NOM-ECT-100', qty: 1 },
      { slug: 'foxtail-millet', sku: 'NOM-FOXTAIL-250', qty: 2 },
      { slug: 'nattu-sakkarai', sku: 'NOM-NSK-1K', qty: 1 },
    ],
    price: 1349,
    badge: 'Best value',
  },
]

export const comboImage = (slug) => `/images/combos/${slug}`
export const getCombo = (slug) => combos.find((c) => c.slug === slug)
