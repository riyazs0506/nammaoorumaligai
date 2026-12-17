/**
 * Namma Ooru Maligai — mock product catalogue.
 *
 * DEMONSTRATION DATA: prices, stock, SKUs, batch data and descriptions are
 * illustrative only. No certification, sourcing or health claim is implied.
 * This file is plain ESM with no browser/Vite imports so build scripts
 * (artwork generator, sitemap, prerender) can import it too.
 */

const DEMO_ORIGIN = 'Tamil Nadu, India (illustrative demo sourcing)'

/** Paths for generated artwork. Each base has -400/-800 .webp and .avif files. */
export const productImageBase = (slug, kind = 'main') => `/images/products/${slug}/${kind}`

const v = (sku, label, size, unit, price, mrp, stock) => ({
  sku,
  label,
  size, // numeric amount in grams or millilitres
  unit, // 'g' | 'ml'
  price,
  mrp: mrp ?? price,
  stock,
})

const dalStorage =
  'Store in a clean, airtight container in a cool, dry place away from sunlight. Use a dry spoon.'
const milletStorage =
  'Transfer to an airtight jar after opening. Keep in a cool, dry place. Best used within the date shown on the pack.'
const oilStorage =
  'Store tightly capped, away from direct sunlight and heat. Natural sediment may settle at the bottom — this is normal for unrefined oils.'
const powderStorage =
  'Keep the pouch sealed or transfer to a dry, airtight container. Avoid moisture and use a dry spoon.'
const riceStorage =
  'Store in a clean, airtight container in a cool, dry place. Unpolished rice keeps best away from heat and moisture — use within the date shown on the pack.'
const sweetStorage =
  'Store in an airtight container in a cool, dry place. Natural sweeteners can absorb moisture — keep the lid closed.'

function make(p) {
  const variants = p.variants
  const best = variants.reduce((m, x) => Math.max(m, x.mrp > x.price ? Math.round(((x.mrp - x.price) / x.mrp) * 100) : 0), 0)
  return {
    origin: DEMO_ORIGIN,
    featured: false,
    bestseller: false,
    popularity: 50,
    ...p,
    discount: best,
    // gallery: generated pack shot, real ingredient photo (stock) when available, styled scene
    images: [productImageBase(p.slug, 'main'), p.photo ? `/images/stock/${p.photo}` : productImageBase(p.slug, 'bowl'), productImageBase(p.slug, 'scene')],
    pack: productImageBase(p.slug, 'pack'),
    imageAlt: p.imageAlt ?? `${p.name} (${p.nameTa}) — Namma Ooru Maligai pack`,
    seoTitle: p.seoTitle ?? `${p.name} Online | ${p.nameTa}`,
    metaDescription:
      p.metaDescription ??
      `Buy ${p.name} (${p.nameTa}) online at Namma Ooru Maligai. ${p.short} Available in ${variants.map((x) => x.label).join(' and ')}.`,
  }
}

export const products = [
  // ───────────── Dal varieties ─────────────
  make({
    id: 'p-toor-dal', slug: 'toor-dal', photo: 'ing-toor-dal', name: 'Toor Dal', nameTa: 'துவரம் பருப்பு', category: 'dal-varieties',
    short: 'Golden split pigeon peas for everyday sambar and paruppu.',
    description: 'Our Toor Dal is the backbone of the Tamil kitchen — split pigeon peas that cook down into a soft, comforting base for sambar, paruppu sadam and kootu. Hand-sorted in the demo story, packed in a resealable kraft pouch so the last spoon is as good as the first.',
    variants: [v('NOM-TOOR-500', '500 g', 500, 'g', 95, 105, 64), v('NOM-TOOR-1K', '1 kg', 1000, 'g', 180, 199, 42)],
    ingredients: '100% split pigeon peas (toor dal).',
    usage: 'Rinse 2–3 times. Pressure-cook 1 cup dal with 2½–3 cups water for 3–4 whistles, or until soft. Mash and use for sambar, paruppu or kootu.',
    storage: dalStorage,
    tags: ['sambar', 'everyday', 'thuvaram paruppu', 'tuvar', 'arhar', 'pigeon pea', 'toor'],
    keywords: ['thuvaram', 'thuvaram paruppu', 'tuvaram', 'tur', 'arhar', 'kandi pappu'],
    featured: true, bestseller: true, popularity: 98,
    related: ['chana-dal', 'moong-dal', 'cold-pressed-gingelly-oil', 'erode-cooking-turmeric'],
    visual: { pack: 'pouch', grain: 'split', c1: '#E7B43E', c2: '#C98F22', label: '#34513B' },
  }),
  make({
    id: 'p-chana-dal', slug: 'chana-dal', photo: 'ing-chana-dal', name: 'Chana Dal', nameTa: 'கடலை பருப்பு', category: 'dal-varieties',
    short: 'Split Bengal gram for tempering, vadai and kootu.',
    description: 'Nutty, firm and endlessly useful — Chana Dal goes into the tadka of almost every South Indian dish, and soaks up into crisp vadai and hearty kootu. Packed for freshness in a resealable pouch.',
    variants: [v('NOM-CHANA-500', '500 g', 500, 'g', 70, 78, 80), v('NOM-CHANA-1K', '1 kg', 1000, 'g', 132, 150, 55)],
    ingredients: '100% split Bengal gram (chana dal).',
    usage: 'Use a teaspoon in tempering, or soak 2 hours for vadai. For kootu, pressure-cook until just soft.',
    storage: dalStorage,
    tags: ['tempering', 'vadai', 'kadalai paruppu', 'bengal gram', 'chana'],
    keywords: ['kadalai', 'kadala paruppu', 'kadalai paruppu', 'bengal gram', 'senagapappu'],
    bestseller: true, popularity: 88,
    related: ['toor-dal', 'urad-dal', 'cold-pressed-groundnut-oil'],
    visual: { pack: 'pouch', grain: 'split', c1: '#E2B44C', c2: '#C69A35', label: '#34513B' },
  }),
  make({
    id: 'p-moong-dal', slug: 'moong-dal', name: 'Moong Dal', nameTa: 'பாசி பருப்பு', category: 'dal-varieties',
    short: 'Pale yellow split green gram for pongal and payasam.',
    description: 'Quick-cooking and delicate, Moong Dal is what makes ven pongal creamy and paasi paruppu payasam silky. A gentle, versatile dal for everyday meals.',
    variants: [v('NOM-MOONG-500', '500 g', 500, 'g', 85, 95, 70), v('NOM-MOONG-1K', '1 kg', 1000, 'g', 160, 180, 38)],
    ingredients: '100% split, de-husked green gram (moong dal).',
    usage: 'Dry-roast lightly for pongal and payasam. Cooks in 2–3 whistles with 2½ cups water per cup.',
    storage: dalStorage,
    tags: ['pongal', 'payasam', 'paasi paruppu', 'yellow moong'],
    keywords: ['paasi', 'pasi paruppu', 'paasi paruppu', 'moong', 'mung', 'pesara pappu'],
    featured: true, popularity: 84,
    related: ['toor-dal', 'nattu-sakkarai', 'little-millet'],
    visual: { pack: 'pouch', grain: 'split', c1: '#EFD674', c2: '#D6B84E', label: '#34513B' },
  }),
  make({
    id: 'p-urad-dal', slug: 'urad-dal', name: 'Urad Dal', nameTa: 'உளுத்தம் பருப்பு', category: 'dal-varieties',
    short: 'White split urad for idli, dosa and medu vadai.',
    description: 'Ivory-white split urad dal — the dal that gives idli batter its lift and medu vadai its crisp shell. Also a staple in tempering and podi.',
    variants: [v('NOM-URAD-500', '500 g', 500, 'g', 90, 99, 60), v('NOM-URAD-1K', '1 kg', 1000, 'g', 170, 190, 30)],
    ingredients: '100% split, de-husked black gram (urad dal).',
    usage: 'Soak 4 hours and grind with rice for idli/dosa batter. Use a teaspoon in tempering.',
    storage: dalStorage,
    tags: ['idli', 'dosa', 'vadai', 'ulundhu', 'white urad'],
    keywords: ['ulundhu', 'ulutham paruppu', 'uzhunnu', 'urad', 'minapappu'],
    bestseller: true, popularity: 90,
    related: ['black-gram', 'chana-dal', 'cold-pressed-gingelly-oil'],
    visual: { pack: 'pouch', grain: 'split', c1: '#F3EEDF', c2: '#DCD3BC', label: '#34513B' },
  }),
  make({
    id: 'p-masoor-dal', slug: 'masoor-dal', photo: 'ing-red-lentils', name: 'Masoor Dal', nameTa: 'மசூர் பருப்பு', category: 'dal-varieties',
    short: 'Quick-cooking red lentils for soups and dal fry.',
    description: 'Salmon-pink split red lentils that cook in minutes and turn golden. Ideal for quick dal, soups and weeknight curries.',
    variants: [v('NOM-MASOOR-500', '500 g', 500, 'g', 75, 82, 50), v('NOM-MASOOR-1K', '1 kg', 1000, 'g', 140, 155, 8)],
    ingredients: '100% split red lentils (masoor dal).',
    usage: 'No soaking needed. Simmer 1 cup with 3 cups water for 15–18 minutes, or 2 whistles.',
    storage: dalStorage,
    tags: ['red lentils', 'quick cooking', 'soup'],
    keywords: ['masoor', 'masur', 'red dal', 'mysore paruppu'],
    popularity: 66,
    related: ['toor-dal', 'moong-dal'],
    visual: { pack: 'pouch', grain: 'lentil', c1: '#E58A55', c2: '#C86A3A', label: '#34513B' },
  }),

  // ───────────── Traditional pulses ─────────────
  make({
    id: 'p-black-gram', slug: 'black-gram', name: 'Black Gram', nameTa: 'கருப்பு உளுந்து', category: 'traditional-pulses',
    short: 'Whole black urad with skin, for kali and batter.',
    description: 'Whole black gram with its skin intact — traditionally used for ulundhu kali, ulundhu sadam and a darker, earthier idli batter.',
    variants: [v('NOM-BGRAM-500', '500 g', 500, 'g', 95, 110, 44), v('NOM-BGRAM-1K', '1 kg', 1000, 'g', 180, 210, 26)],
    ingredients: '100% whole black gram (black urad with skin).',
    usage: 'Soak 6–8 hours before grinding or cooking. Rinse until the water runs clearer.',
    storage: dalStorage,
    tags: ['ulundhu kali', 'whole urad', 'karuppu ulundhu'],
    keywords: ['karuppu ulundhu', 'karuppu ulunthu', 'black urad', 'whole urad', 'kali'],
    popularity: 62,
    related: ['urad-dal', 'karupatti', 'cold-pressed-gingelly-oil'],
    visual: { pack: 'pouch', grain: 'whole', c1: '#2E2925', c2: '#4A423B', label: '#243D2B' },
  }),
  make({
    id: 'p-green-gram', slug: 'green-gram', photo: 'ing-green-gram', name: 'Green Gram', nameTa: 'பச்சை பயறு', category: 'traditional-pulses',
    short: 'Whole green moong for sundal, sprouts and kadayal.',
    description: 'Glossy whole green gram — sprout it, make a quick sundal for festival evenings, or slow-cook into a comforting payaru kuzhambu.',
    variants: [v('NOM-GGRAM-500', '500 g', 500, 'g', 90, 99, 58), v('NOM-GGRAM-1K', '1 kg', 1000, 'g', 170, 190, 33)],
    ingredients: '100% whole green gram (whole moong).',
    usage: 'Soak overnight. Pressure-cook 3–4 whistles for sundal, or sprout in a damp cloth for 1–2 days.',
    storage: dalStorage,
    tags: ['sundal', 'sprouts', 'pachai payaru', 'whole moong'],
    keywords: ['pachai payaru', 'pachai payir', 'paasi payaru', 'green moong', 'mung bean'],
    featured: true, popularity: 70,
    related: ['moong-dal', 'horse-gram', 'foxtail-millet'],
    visual: { pack: 'pouch', grain: 'whole', c1: '#6E8B3D', c2: '#557030', label: '#243D2B' },
  }),
  make({
    id: 'p-horse-gram', slug: 'horse-gram', photo: 'ing-horse-gram', name: 'Horse Gram', nameTa: 'கொள்ளு', category: 'traditional-pulses',
    short: 'Earthy kollu for rasam, thuvaiyal and sundal.',
    description: 'Flat, mottled brown kollu with a deep, earthy flavour — the pulse behind kollu rasam, kollu thuvaiyal and rustic village sundal.',
    variants: [v('NOM-HGRAM-500', '500 g', 500, 'g', 70, 80, 40), v('NOM-HGRAM-1K', '1 kg', 1000, 'g', 130, 150, 0)],
    ingredients: '100% whole horse gram (kollu).',
    usage: 'Dry-roast and grind for thuvaiyal, or soak overnight and pressure-cook 5–6 whistles for rasam and sundal.',
    storage: dalStorage,
    tags: ['kollu rasam', 'thuvaiyal', 'kollu', 'kulthi'],
    keywords: ['kollu', 'kulthi', 'ulavalu', 'muthira', 'horsegram'],
    popularity: 58,
    related: ['green-gram', 'black-gram', 'kodo-millet'],
    visual: { pack: 'pouch', grain: 'whole', c1: '#8A6A4F', c2: '#6B4F38', label: '#243D2B' },
  }),

  // ───────────── Millets (250 g) ─────────────
  ...[
    ['little-millet', 'Little Millet', 'சாமை', 'Samai', 'Tiny, quick-cooking samai for pongal, upma and rice-style meals.', '#E9D9A6', '#CDB97F', ['samai', 'saamai', 'kutki', 'little millet'], 65, 72, 46, true, true, 86],
    ['kodo-millet', 'Kodo Millet', 'வரகு', 'Varagu', 'Slightly chewy varagu for kichadi, biryani-style rice and dosa.', '#B98E5A', '#9A7446', ['varagu', 'kodra', 'arikelu'], 60, 68, 38, false, false, 64],
    ['foxtail-millet', 'Foxtail Millet', 'தினை', 'Thinai', 'Golden thinai for payasam, pongal and lemon rice-style dishes.', '#E3C77A', '#C7A957', ['thinai', 'thenai', 'kangni', 'korra'], 60, 66, 52, true, true, 82],
    ['barnyard-millet', 'Barnyard Millet', 'குதிரைவாலி', 'Kuthiraivali', 'Soft, light kuthiraivali that cooks like rice in minutes.', '#E8DDBE', '#CFC29E', ['kuthiraivali', 'kudhiraivali', 'sanwa', 'jhangora'], 70, 78, 30, false, false, 60],
    ['finger-millet', 'Finger Millet', 'கேழ்வரகு', 'Ragi / Kezhvaragu', 'Whole ragi grains for koozh, kali, adai and home-ground flour.', '#8B4A3A', '#6E3829', ['ragi', 'kezhvaragu', 'keppai', 'nachni'], 45, 50, 75, true, true, 92],
    ['pearl-millet', 'Pearl Millet', 'கம்பு', 'Kambu', 'Grey-green kambu for kambu koozh, dosa and summer porridge.', '#9C9F8E', '#7F8272', ['kambu', 'bajra', 'sajje'], 40, 45, 6, false, true, 78],
    ['proso-millet', 'Proso Millet', 'பனிவரகு', 'Panivaragu', 'Creamy panivaragu for sweet and savoury porridges.', '#E6CF8F', '#CBB36F', ['panivaragu', 'pani varagu', 'chena', 'barri'], 70, 76, 28, false, false, 55],
  ].map(([slug, name, nameTa, local, short, c1, c2, kw, price, mrp, stock, featured, bestseller, popularity]) =>
    make({
      id: `p-${slug}`, slug, name, nameTa, category: 'millets', short,
      description: `${name} (${local}) is one of the traditional siruthaniyangal of Tamil Nadu. ${short} Packed in a 250 g resealable pouch — the right size to try a new grain before stocking up.`,
      variants: [v(`NOM-${slug.split('-')[0].toUpperCase()}-250`, '250 g', 250, 'g', price, mrp, stock)],
      ingredients: `100% whole ${name.toLowerCase()} (${local.toLowerCase()}).`,
      usage: 'Rinse 2–3 times and soak 20–30 minutes. Cook 1 cup millet with 2½–3 cups water until soft and fluffy, or use in place of rice in your favourite recipes.',
      storage: milletStorage,
      tags: ['millet', 'siruthaniyam', ...kw],
      keywords: [...kw, 'siruthaniyangal', 'siruthaniyam', 'millet'],
      featured, bestseller, popularity,
      related: ['little-millet', 'foxtail-millet', 'finger-millet', 'kodo-millet'].filter((s) => s !== slug).slice(0, 3),
      visual: { pack: 'pouch', grain: 'millet', c1, c2, label: '#80563D' },
    })
  ),

  // ───────────── Cold-pressed oils ─────────────
  make({
    id: 'p-groundnut-oil', slug: 'cold-pressed-groundnut-oil', photo: 'ing-peanuts', name: 'Cold-Pressed Groundnut Oil', nameTa: 'கடலை எண்ணெய்', category: 'cold-pressed-oils',
    short: 'Nutty, golden kadalai ennai for frying and everyday cooking.',
    description: 'A full-flavoured groundnut oil in the marachekku style, with the warm, nutty aroma that makes home-made bajji and poriyal taste like home. Unrefined oils may show natural sediment.',
    variants: [v('NOM-GNOIL-500', '500 ml', 500, 'ml', 190, 210, 48), v('NOM-GNOIL-1L', '1 litre', 1000, 'ml', 360, 399, 36)],
    ingredients: '100% groundnut oil (cold-pressed, demo description).',
    usage: 'Suitable for everyday sautéing, tempering and shallow frying. Shake gently before use if sediment has settled.',
    storage: oilStorage,
    tags: ['marachekku', 'kadalai ennai', 'peanut oil', 'cooking oil'],
    keywords: ['kadalai ennai', 'kadalai ennai', 'groundnut oil', 'peanut oil', 'marachekku ennai', 'chekku oil', 'wood pressed'],
    featured: true, bestseller: true, popularity: 95,
    related: ['cold-pressed-gingelly-oil', 'cold-pressed-coconut-oil', 'chana-dal'],
    visual: { pack: 'bottle', grain: 'liquid', c1: '#E2B33E', c2: '#C8921E', label: '#34513B', nut: 'groundnut' },
  }),
  make({
    id: 'p-coconut-oil', slug: 'cold-pressed-coconut-oil', photo: 'ing-coconut-husk', name: 'Cold-Pressed Coconut Oil', nameTa: 'தேங்காய் எண்ணெய்', category: 'cold-pressed-oils',
    short: 'Clear, aromatic thengai ennai for cooking and traditional use.',
    description: 'Clear and fragrant coconut oil pressed from dried copra — for Kerala-style tempering, avial, and traditional hair-oiling rituals. Naturally solidifies below about 24°C.',
    variants: [v('NOM-CNOIL-500', '500 ml', 500, 'ml', 230, 250, 40), v('NOM-CNOIL-1L', '1 litre', 1000, 'ml', 440, 480, 22)],
    ingredients: '100% coconut oil (cold-pressed, demo description).',
    usage: 'Use for cooking and tempering. If solidified, place the closed bottle in warm water for a few minutes.',
    storage: `${oilStorage} Solidifies in cool weather — this is natural.`,
    tags: ['thengai ennai', 'coconut', 'marachekku'],
    keywords: ['thengai ennai', 'thengai ennai', 'coconut oil', 'velichenna', 'marachekku ennai'],
    popularity: 80,
    related: ['cold-pressed-groundnut-oil', 'cold-pressed-gingelly-oil', 'bathing-turmeric'],
    visual: { pack: 'bottle', grain: 'liquid', c1: '#F4EED7', c2: '#DCD2B0', label: '#34513B', nut: 'coconut' },
  }),
  make({
    id: 'p-gingelly-oil', slug: 'cold-pressed-gingelly-oil', photo: 'ing-oil-bowl', name: 'Cold-Pressed Gingelly Oil', nameTa: 'நல்லெண்ணெய்', category: 'cold-pressed-oils',
    short: 'Deep amber nallennai for kuzhambu, idli podi and deepam.',
    description: 'Nallennai — sesame oil with a deep amber colour and a gentle sesame aroma. A drizzle over idli podi or into vatha kuzhambu is a Tamil kitchen signature. Some households add a little palm jaggery during pressing; this demo product contains sesame oil only.',
    variants: [v('NOM-GGOIL-500', '500 ml', 500, 'ml', 260, 285, 35), v('NOM-GGOIL-1L', '1 litre', 1000, 'ml', 495, 540, 18)],
    ingredients: '100% sesame (gingelly) oil (cold-pressed, demo description).',
    usage: 'Use for kuzhambu, podi, pickling-style tempering and traditional oil baths. Shake gently before use.',
    storage: oilStorage,
    tags: ['nallennai', 'sesame oil', 'til oil', 'marachekku'],
    keywords: ['nallennai', 'nalla ennai', 'gingelly oil', 'sesame oil', 'til oil', 'marachekku ennai', 'ellu ennai'],
    featured: true, bestseller: true, popularity: 91,
    related: ['cold-pressed-groundnut-oil', 'urad-dal', 'black-gram'],
    visual: { pack: 'bottle', grain: 'liquid', c1: '#B5762C', c2: '#8E5718', label: '#34513B', nut: 'sesame' },
  }),

  // ───────────── Erode turmeric ─────────────
  make({
    id: 'p-erode-cooking-turmeric', slug: 'erode-cooking-turmeric', photo: 'ing-turmeric-bowl', name: 'Erode Cooking Turmeric Powder', nameTa: 'ஈரோடு சமையல் மஞ்சள் தூள்', category: 'erode-turmeric',
    short: 'Bright, aromatic Erode manjal for everyday cooking.',
    description: 'Our signature cooking turmeric, styled on the famous Erode manjal — vivid colour and an earthy aroma for sambar, rasam, kuzhambu and poriyal. This is the FOOD-GRADE turmeric in our collection, intended for cooking.',
    variants: [v('NOM-ECT-50', '50 g', 50, 'g', 45, 50, 120), v('NOM-ECT-100', '100 g', 100, 'g', 85, 95, 90)],
    ingredients: '100% ground turmeric (Curcuma longa).',
    usage: 'For cooking. Add a pinch to dals, kuzhambu, rasam and poriyal during cooking.',
    storage: powderStorage,
    tags: ['cooking', 'erode manjal', 'turmeric powder', 'manjal thool', 'food grade'],
    keywords: ['manjal', 'manjal thool', 'manjal podi', 'erode manjal', 'haldi', 'turmeric', 'pasupu'],
    useType: 'cooking',
    featured: true, bestseller: true, popularity: 99,
    seoTitle: 'Erode Cooking Turmeric Powder Online | Erode Manjal Thool',
    related: ['erode-special-turmeric', 'toor-dal', 'cold-pressed-gingelly-oil'],
    visual: { pack: 'jar', grain: 'powder', c1: '#E2A419', c2: '#C78810', label: '#34513B' },
  }),
  make({
    id: 'p-bathing-turmeric', slug: 'bathing-turmeric', photo: 'ing-turmeric-wooden-bowl', name: 'Bathing Turmeric Powder', nameTa: 'குளியல் மஞ்சள் தூள்', category: 'erode-turmeric',
    short: 'Traditional virali manjal for external use only — not for cooking.',
    description: 'Bathing turmeric (virali manjal style) for traditional bathing and skincare rituals. FOR EXTERNAL USE ONLY — this product is not intended to be eaten or used in cooking. Do a small patch test first.',
    variants: [v('NOM-BTH-50', '50 g', 50, 'g', 55, 60, 70), v('NOM-BTH-100', '100 g', 100, 'g', 100, 110, 45)],
    ingredients: '100% ground bathing turmeric root (demo description).',
    usage: 'External use only. Mix a small amount with water or milk into a paste; apply and rinse off. Patch test before first use. Not for consumption.',
    storage: powderStorage,
    tags: ['bathing', 'external use', 'virali manjal', 'not for cooking'],
    keywords: ['kuliyal manjal', 'virali manjal', 'bathing turmeric', 'face turmeric'],
    useType: 'external',
    popularity: 72,
    related: ['kasturi-turmeric', 'cold-pressed-coconut-oil'],
    visual: { pack: 'jar', grain: 'powder', c1: '#EAB63F', c2: '#D29A22', label: '#B66A50' },
  }),
  make({
    id: 'p-kasturi-turmeric', slug: 'kasturi-turmeric', name: 'Kasturi Turmeric Powder', nameTa: 'கஸ்தூரி மஞ்சள் தூள்', category: 'erode-turmeric',
    short: 'Fragrant Kasturi manjal for cosmetic, external use only.',
    description: 'Kasturi manjal (wild turmeric) with its distinct fragrance and pale colour, traditionally used in face packs and bathing rituals. FOR EXTERNAL / COSMETIC USE ONLY — not for cooking or consumption.',
    variants: [v('NOM-KST-50', '50 g', 50, 'g', 80, 90, 55), v('NOM-KST-100', '100 g', 100, 'g', 150, 170, 12)],
    ingredients: '100% ground Kasturi turmeric (Curcuma aromatica) (demo description).',
    usage: 'Cosmetic use only. Mix with rose water or plain water into a paste, apply for a few minutes and rinse. Patch test first. Not for consumption.',
    storage: powderStorage,
    tags: ['kasturi manjal', 'cosmetic', 'external use', 'face pack', 'not for cooking'],
    keywords: ['kasthuri manjal', 'kasturi manjal', 'wild turmeric', 'face pack'],
    useType: 'external',
    featured: true, popularity: 76,
    related: ['bathing-turmeric', 'erode-special-turmeric'],
    visual: { pack: 'jar', grain: 'powder', c1: '#E8CF74', c2: '#CFB455', label: '#B66A50' },
  }),
  make({
    id: 'p-erode-special-turmeric', slug: 'erode-special-turmeric', photo: 'ing-turmeric-roots-powder', name: 'Erode Special Turmeric Powder', nameTa: 'ஈரோடு ஸ்பெஷல் மஞ்சள் தூள்', category: 'erode-turmeric',
    short: 'Our richest-coloured Erode blend for festive cooking.',
    description: 'A deep-gold cooking turmeric — our special selection from the Erode Golden Collection for festive cooking, pongal and kuzhambu. Food-grade, for cooking.',
    variants: [v('NOM-ESP-50', '50 g', 50, 'g', 60, 68, 85), v('NOM-ESP-100', '100 g', 100, 'g', 115, 130, 60)],
    ingredients: '100% ground turmeric (Curcuma longa).',
    usage: 'For cooking. Use a little less than regular turmeric — the colour is intense.',
    storage: powderStorage,
    tags: ['cooking', 'erode manjal', 'premium', 'festive', 'food grade'],
    keywords: ['erode manjal', 'manjal thool', 'special manjal', 'haldi', 'turmeric'],
    useType: 'cooking',
    bestseller: true, popularity: 87,
    related: ['erode-cooking-turmeric', 'mannukattina-paruppu', 'nattu-sakkarai'],
    visual: { pack: 'jar', grain: 'powder', c1: '#D88E10', c2: '#B8740A', label: '#243D2B' },
  }),

  // ───────────── Traditional sweeteners ─────────────
  make({
    id: 'p-nattu-sakkarai', slug: 'nattu-sakkarai', photo: 'ing-country-sugar', name: 'Nattu Sakkarai', nameTa: 'நாட்டுச் சர்க்கரை', category: 'traditional-sweeteners',
    short: 'Free-flowing country sugar for coffee, payasam and sweets.',
    description: 'Golden-brown, free-flowing country sugar (nattu sakkarai) made from sugarcane juice in the traditional style. Lovely in filter coffee, payasam, kozhukattai filling and ladoos.',
    variants: [v('NOM-NSK-500', '500 g', 500, 'g', 85, 95, 66), v('NOM-NSK-1K', '1 kg', 1000, 'g', 160, 180, 40)],
    ingredients: '100% sugarcane-based country sugar (nattu sakkarai).',
    usage: 'Use in place of white sugar, spoon for spoon, in drinks and desserts. Dissolves best in warm liquids.',
    storage: sweetStorage,
    tags: ['country sugar', 'nattu sakkarai', 'sweetener', 'desi khand'],
    keywords: ['nattu sakkarai', 'naatu sakkarai', 'nattu sarkarai', 'country sugar', 'brown sugar', 'desi khand'],
    featured: true, bestseller: true, popularity: 89,
    related: ['karupatti', 'moong-dal', 'foxtail-millet'],
    visual: { pack: 'pouch', grain: 'crystal', c1: '#A8743F', c2: '#8A5A2B', label: '#80563D' },
  }),
  make({
    id: 'p-karupatti', slug: 'karupatti', photo: 'ing-jaggery-pieces', name: 'Karupatti', nameTa: 'கருப்பட்டி', category: 'traditional-sweeteners',
    short: 'Palm jaggery blocks for karupatti coffee and sweets.',
    description: 'Karupatti — dark palm jaggery, set in traditional round moulds. Grate it into karupatti coffee, dissolve it into paniyaram batter, or enjoy a small piece after a meal.',
    variants: [v('NOM-KPT-500', '500 g', 500, 'g', 220, 245, 34), v('NOM-KPT-1K', '1 kg', 1000, 'g', 420, 470, 14)],
    ingredients: '100% palm jaggery (karupatti) (demo description).',
    usage: 'Grate or break into pieces. Dissolve in warm water and strain before adding to coffee or batters.',
    storage: sweetStorage,
    tags: ['palm jaggery', 'karupatti coffee', 'panai vellam', 'palm sugar'],
    keywords: ['karupatti', 'karupatty', 'karupatti vellam', 'panai vellam', 'palm jaggery', 'palm sugar', 'panangkarkandu'],
    featured: true, popularity: 85,
    related: ['nattu-sakkarai', 'finger-millet', 'black-gram'],
    visual: { pack: 'pouch', grain: 'block', c1: '#4A2E1F', c2: '#6B4430', label: '#80563D' },
  }),

  // ───────────── Traditional paruppu ─────────────
  make({
    id: 'p-mannukattina-paruppu', slug: 'mannukattina-paruppu', name: 'Mannukattina Paruppu', nameTa: 'மண் கட்டிய பருப்பு', category: 'traditional-paruppu',
    short: 'Toor dal stored the traditional way with a natural clay coating.',
    description: 'Mannukattina Paruppu revives an old storage practice — toor dal coated with a thin layer of natural red clay, the way grandmothers kept dal through the seasons. The coating is for storage only: rinse thoroughly until the water runs clear before cooking.',
    variants: [v('NOM-MKP-500', '500 g', 500, 'g', 120, 135, 42), v('NOM-MKP-1K', '1 kg', 1000, 'g', 230, 260, 20)],
    ingredients: 'Split pigeon peas (toor dal) with a natural clay coating for storage.',
    usage: 'Soak for 10 minutes and rinse 4–5 times, rubbing gently, until the water runs completely clear. Then cook like regular toor dal.',
    storage: dalStorage,
    tags: ['mannu paruppu', 'clay coated', 'heritage', 'toor dal'],
    keywords: ['mannukattina paruppu', 'mann katti paruppu', 'mannu paruppu', 'man kattiya paruppu', 'clay dal'],
    featured: true, bestseller: true, popularity: 83,
    related: ['toor-dal', 'erode-special-turmeric', 'cold-pressed-gingelly-oil'],
    visual: { pack: 'pouch', grain: 'split', c1: '#C99A52', c2: '#A0603F', label: '#B66A50', clay: true },
  }),
  // ───────────── Traditional rice ─────────────
  make({
    id: 'p-red-rice', slug: 'red-rice', name: 'Red Rice (Segappu Arisi)', nameTa: 'சிவப்பு அரிசி', category: 'traditional-rice',
    short: 'Unpolished red rice for kanji, kuzhambu sadam and puttu.',
    description: 'Segappu arisi — red rice with its natural bran layer left on, giving it a russet colour, a nutty bite and a heartier texture than white rice. Cook it for everyday meals with kuzhambu, or slow-simmer into kanji and puttu. Packed in a resealable kraft pouch.',
    variants: [v('NOM-REDRICE-1K', '1 kg', 1000, 'g', 110, 125, 48), v('NOM-REDRICE-2K', '2 kg', 2000, 'g', 210, 240, 26)],
    ingredients: '100% unpolished red rice (segappu arisi).',
    usage: 'Rinse 2–3 times and soak 4–6 hours. Pressure-cook 1 cup rice with 3 cups water for 5–6 whistles, or open-pot cook and drain like traditional rice.',
    storage: riceStorage,
    tags: ['rice', 'arisi', 'red rice', 'segappu arisi', 'kanji', 'unpolished rice'],
    keywords: ['segappu arisi', 'segapu arisi', 'sigappu arisi', 'sivappu arisi', 'sivapu arisi', 'red rice', 'matta', 'kaivarai'],
    featured: true, popularity: 74,
    related: ['mappillai-samba-rice', 'black-rice', 'toor-dal'],
    visual: { pack: 'pouch', grain: 'rice', c1: '#A8463A', c2: '#86352B', label: '#3A1E18' },
  }),
  make({
    id: 'p-black-rice', slug: 'black-rice', name: 'Black Rice (Karuppu Kavuni)', nameTa: 'கருப்பு கவுனி அரிசி', category: 'traditional-rice',
    short: 'Deep purple-black kavuni rice for Chettinad-style kavuni arisi and kanji.',
    description: 'Karuppu kavuni is the black rice of Chettinad kitchens. Its grains cook to a deep purple-black with a gently nutty flavour, and it is best known in kavuni arisi — the festive sweet made with coconut and sugar. It also works as a savoury rice or kanji. Packed in a resealable kraft pouch.',
    variants: [v('NOM-BLKRICE-500', '500 g', 500, 'g', 140, 160, 34), v('NOM-BLKRICE-1K', '1 kg', 1000, 'g', 270, 300, 18)],
    ingredients: '100% unpolished black rice (karuppu kavuni).',
    usage: 'Rinse and soak 6–8 hours or overnight. Pressure-cook 1 cup rice with 3–3½ cups water for 6–7 whistles until soft. The soaking water turns purple — this is natural colour from the grain.',
    storage: riceStorage,
    tags: ['rice', 'arisi', 'black rice', 'kavuni', 'karuppu kavuni', 'chettinad', 'unpolished rice'],
    keywords: ['karuppu kavuni', 'kavuni arisi', 'kavuni', 'karuppu arisi', 'black rice', 'forbidden rice', 'purple rice'],
    featured: true, bestseller: true, popularity: 80,
    related: ['red-rice', 'mappillai-samba-rice', 'nattu-sakkarai'],
    visual: { pack: 'pouch', grain: 'rice', c1: '#2C2230', c2: '#4A3550', label: '#3A1E18', dark: true },
  }),
  make({
    id: 'p-mappillai-samba-rice', slug: 'mappillai-samba-rice', name: 'Mappillai Samba Rice', nameTa: 'மாப்பிள்ளை சம்பா அரிசி', category: 'traditional-rice',
    short: 'Traditional red Mappillai Samba for kanji, idli, dosa and everyday meals.',
    description: 'Mappillai Samba is one of Tamil Nadu’s best-known traditional rice varieties — a deep red, unpolished grain with a firm, satisfying texture. Families cook it as everyday rice, grind it into idli and dosa batter, or make a comforting kanji. Packed in a resealable kraft pouch.',
    variants: [v('NOM-MAPSAMBA-1K', '1 kg', 1000, 'g', 120, 135, 40), v('NOM-MAPSAMBA-2K', '2 kg', 2000, 'g', 230, 260, 22)],
    ingredients: '100% unpolished Mappillai Samba rice.',
    usage: 'Rinse 2–3 times and soak 6–8 hours. Pressure-cook 1 cup rice with 3–3½ cups water for 6–7 whistles. For idli or dosa batter, soak with urad dal as you would regular idli rice.',
    storage: riceStorage,
    tags: ['rice', 'arisi', 'mappillai samba', 'traditional rice', 'red rice', 'unpolished rice'],
    keywords: ['mappillai samba', 'mapillai samba', 'mapilai samba', 'mappilai samba', 'maappillai samba', 'samba arisi', 'mappillai samba arisi'],
    popularity: 72,
    related: ['red-rice', 'black-rice', 'urad-dal'],
    visual: { pack: 'pouch', grain: 'rice', c1: '#8E3A2F', c2: '#6E2B22', label: '#3A1E18' },
  }),
]

export const getProduct = (slug) => products.find((p) => p.slug === slug)
export const getProductById = (id) => products.find((p) => p.id === id)
