/**
 * Namma Ooru Journal — sample articles. Original editorial content written for
 * the demo; no health or medical claims. Author names are placeholders.
 */
export const articles = [
  {
    slug: 'what-makes-erode-turmeric-special',
    photo: 'ing-turmeric-roots-powder',
    title: 'What Makes Erode Turmeric Special?',
    description: 'Why the name Erode is so closely tied to turmeric in Tamil Nadu, and how to tell cooking turmeric from bathing turmeric.',
    category: 'Erode Golden Collection',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-11-04',
    readingTime: 6,
    color: '#E2A419',
    products: ['erode-cooking-turmeric', 'erode-special-turmeric', 'bathing-turmeric', 'kasturi-turmeric'],
    sections: [
      { id: 'a-town-and-a-spice', heading: 'A town and a spice', body: [
        'Ask anyone in Tamil Nadu where turmeric comes from and there is a good chance they will say "Erode". The district has long been known as a major turmeric trading centre, and the name Erode manjal is used across South India as shorthand for good, bright turmeric.',
        'For a home cook, that reputation translates into something simple: a turmeric that colours a pot of sambar generously and smells earthy and warm when it hits hot oil.',
      ] },
      { id: 'from-root-to-powder', heading: 'From root to powder', body: [
        'Turmeric starts as a rhizome — a knobbly underground stem. After harvest, roots are traditionally boiled, sun-dried until hard, polished to remove the rough outer skin and then ground into powder.',
        'Each of those steps affects colour and aroma, which is why turmeric from different sources can look and smell noticeably different.',
      ] },
      { id: 'cooking-vs-bathing', heading: 'Cooking turmeric vs bathing turmeric', body: [
        'This is the most important distinction in our collection. Cooking turmeric (Curcuma longa) is food-grade and meant for your kitchen.',
        'Bathing turmeric and Kasturi turmeric are traditionally used for external rituals — face packs, bathing and festive customs. They are packed and labelled "For external use only" and should never be used in cooking.',
        'When you shop with us, look for the green "Cooking" or terracotta "External use only" badge on every turmeric product.',
      ] },
      { id: 'using-it-well', heading: 'Using it well in the kitchen', body: [
        'A little goes a long way. Add a pinch to dal while it cooks, to the oil just before vegetables go in, or to rasam as it simmers. Store it airtight and away from light so the colour stays vivid.',
      ] },
    ],
    related: ['understanding-cold-pressed-oils', 'how-to-store-dals-and-millets'],
  },
  {
    slug: 'understanding-cold-pressed-oils',
    photo: 'ing-oil-dark',
    title: 'Understanding Cold-Pressed Oils',
    description: 'What "cold-pressed" and "marachekku" mean, how the three traditional oils differ, and which to use for what.',
    category: 'Tradition in Every Drop',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-10-18',
    readingTime: 7,
    color: '#C8921E',
    products: ['cold-pressed-groundnut-oil', 'cold-pressed-coconut-oil', 'cold-pressed-gingelly-oil'],
    sections: [
      { id: 'what-cold-pressed-means', heading: 'What "cold-pressed" means', body: [
        'Cold-pressed oils are extracted by mechanically pressing seeds or copra at relatively low temperatures, without solvent extraction. The traditional Tamil version is the marachekku — a wooden pestle turning slowly inside a wooden mortar.',
        'The result is usually an unrefined oil that keeps more of the natural aroma and colour of its source.',
      ] },
      { id: 'the-three-oils', heading: 'The three oils of a Tamil kitchen', body: [
        'Groundnut oil (kadalai ennai) is nutty and golden — the everyday workhorse for poriyal, bajji and tempering.',
        'Gingelly oil (nallennai) is pressed from sesame. Its gentle aroma defines idli podi, vatha kuzhambu and many festive dishes.',
        'Coconut oil (thengai ennai) is clear and fragrant, used for tempering in many coastal dishes and for traditional hair-oiling.',
      ] },
      { id: 'sediment-and-solidifying', heading: 'Sediment, cloudiness and solidifying', body: [
        'Unrefined oils can show a little sediment at the bottom of the bottle — that is plant material that settles naturally. Coconut oil turns solid in cool weather. Neither is a defect.',
      ] },
      { id: 'storing-oils', heading: 'Storing your oils', body: [
        'Keep bottles capped, away from the stove and out of direct sunlight. Buy sizes you will finish within a couple of months for the best aroma.',
      ] },
    ],
    related: ['what-makes-erode-turmeric-special', 'nattu-sakkarai-vs-karupatti'],
  },
  {
    slug: 'beginners-guide-to-traditional-millets',
    photo: 'ing-millet-clay-pot',
    title: "A Beginner's Guide to Traditional Millets",
    description: 'Meet the seven siruthaniyangal, learn how to cook them, and find an easy first recipe for each.',
    category: 'Ancient Grains',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-09-27',
    readingTime: 8,
    color: '#B98E5A',
    products: ['little-millet', 'kodo-millet', 'foxtail-millet', 'barnyard-millet', 'finger-millet', 'pearl-millet', 'proso-millet'],
    sections: [
      { id: 'meet-the-millets', heading: 'Meet the seven millets', body: [
        'Samai (little millet), varagu (kodo), thinai (foxtail), kuthiraivali (barnyard), kezhvaragu (finger millet or ragi), kambu (pearl) and panivaragu (proso) — together they are the siruthaniyangal, the "small grains".',
        'They were everyday food in many Tamil villages long before polished rice became common, and they are finding their way back into city kitchens.',
      ] },
      { id: 'how-to-cook', heading: 'How to cook millets', body: [
        'Rinse well, soak for 20–30 minutes, and cook with about 2½ to 3 parts water. Smaller grains like samai and kuthiraivali cook quickly; varagu and kambu take a little longer and stay slightly chewier.',
      ] },
      { id: 'first-recipes', heading: 'Easy first recipes', body: [
        'Start where you already cook rice: samai pongal, thinai lemon rice, varagu curd rice. Ragi works best as flour — in koozh, adai or dosa. Kambu makes a wonderful summer koozh.',
      ] },
      { id: 'buying-small', heading: 'Why we pack in 250 g', body: [
        'Our millets come in 250 g packs so you can try several before deciding on your favourites — and so each pack is finished while it is fresh.',
      ] },
    ],
    related: ['traditional-millet-breakfast-recipes', 'how-to-store-dals-and-millets'],
  },
  {
    slug: 'nattu-sakkarai-vs-karupatti',
    photo: 'ing-jaggery-pieces',
    title: 'Nattu Sakkarai vs Karupatti',
    description: 'Two traditional Tamil sweeteners, two very different sources. How they are made, how they taste and how to cook with each.',
    category: 'Traditional Sweetness',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-08-30',
    readingTime: 5,
    color: '#A8743F',
    products: ['nattu-sakkarai', 'karupatti'],
    sections: [
      { id: 'two-sources', heading: 'Two sources, two flavours', body: [
        'Nattu sakkarai (country sugar) is made from sugarcane juice that is boiled down and stirred until it forms free-flowing golden-brown granules.',
        'Karupatti comes from palm — the sap of the palmyra tree is boiled and set in moulds, producing dark, firm blocks with a deep, slightly smoky taste.',
      ] },
      { id: 'in-the-kitchen', heading: 'In the kitchen', body: [
        'Nattu sakkarai dissolves easily, so it is convenient in coffee, tea and payasam. Karupatti needs to be grated or melted and strained, and rewards you with a richer, more complex flavour — perfect for karupatti coffee and paniyaram.',
      ] },
      { id: 'a-note-on-sugar', heading: 'A note on sugar', body: [
        'Both are still sugars. We love them for their flavour and tradition — enjoy them the way you would any sweetener.',
      ] },
    ],
    related: ['understanding-cold-pressed-oils', 'traditional-millet-breakfast-recipes'],
  },
  {
    slug: 'how-to-store-dals-and-millets',
    photo: 'cat-dal-bowls',
    title: 'How to Store Dals and Millets',
    description: 'Simple pantry habits that keep your dals, pulses and millets fresh through every season.',
    category: 'Pantry Wisdom',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-07-12',
    readingTime: 5,
    color: '#6E8B3D',
    products: ['toor-dal', 'mannukattina-paruppu', 'little-millet', 'green-gram'],
    sections: [
      { id: 'airtight-and-dry', heading: 'Airtight, cool and dry', body: [
        'Moisture and warmth are the enemies of a pantry. Move grains into clean, completely dry glass or steel containers with tight lids, and keep them away from the stove.',
      ] },
      { id: 'dry-spoon', heading: 'Always use a dry spoon', body: [
        'A wet spoon introduces moisture that can lead to clumping. Keep a dedicated dry scoop in each jar.',
      ] },
      { id: 'traditional-methods', heading: 'Traditional methods', body: [
        'Grandmothers had their own tricks: sun-drying grains before the monsoon, adding a few dried red chillies or neem leaves to the jar, and — for toor dal — coating it with a thin layer of clay. That last practice survives in Mannukattina Paruppu. Always rinse clay-coated dal thoroughly before cooking.',
      ] },
      { id: 'first-in-first-out', heading: 'First in, first out', body: [
        'Finish older stock before opening new packs, and buy millets in smaller quantities that you will use within a few weeks.',
      ] },
    ],
    related: ['beginners-guide-to-traditional-millets', 'what-makes-erode-turmeric-special'],
  },
  {
    slug: 'traditional-millet-breakfast-recipes',
    photo: 'journal-millet-breakfast',
    title: 'Traditional Millet Breakfast Recipes',
    description: 'Five easy millet breakfasts — from samai pongal to kambu koozh — using grains from our millet collection.',
    category: 'Recipes',
    author: 'Namma Ooru Editorial Team (placeholder)',
    date: '2026-06-21',
    readingTime: 6,
    color: '#E3C77A',
    products: ['little-millet', 'foxtail-millet', 'finger-millet', 'pearl-millet', 'moong-dal'],
    sections: [
      { id: 'samai-pongal', heading: 'Samai pongal', body: [
        'Swap rice for little millet in your usual ven pongal. Roast the moong dal first for a nuttier taste. See our full Samai Ven Pongal recipe.',
      ] },
      { id: 'ragi-koozh', heading: 'Ragi koozh', body: [
        'A cooling porridge of ragi flour, thinned with buttermilk and served with shallots — a summer morning classic.',
      ] },
      { id: 'thinai-upma', heading: 'Thinai upma', body: [
        'Temper mustard, urad dal, curry leaves and vegetables, then add foxtail millet and water in a 1:2½ ratio and cook covered until fluffy.',
      ] },
      { id: 'kambu-dosa', heading: 'Kambu dosa', body: [
        'Soak pearl millet with a little urad dal and ferment overnight like regular dosa batter. The dosas are rustic, crisp and slightly earthy.',
      ] },
      { id: 'panivaragu-porridge', heading: 'Sweet panivaragu porridge', body: [
        'Cook proso millet soft with milk and sweeten with nattu sakkarai and cardamom.',
      ] },
    ],
    related: ['beginners-guide-to-traditional-millets', 'nattu-sakkarai-vs-karupatti'],
  },
]

export const articleImage = (a) => (a.photo ? `/images/stock/${a.photo}` : `/images/journal/${a.slug}`)
export const articleArt = (slug) => `/images/journal/${slug}`
export const getArticle = (slug) => articles.find((a) => a.slug === slug)
