/**
 * Sample traditional recipes. Ingredients that link to the catalogue carry a
 * `slug` + `sku` + base quantity (packs) for the default serving size.
 * Recipes are sample home-style content for the demo.
 */
export const recipes = [
  {
    slug: 'arachuvitta-sambar',
    photo: 'recipe-dosa-sambar',
    title: 'Arachuvitta Sambar',
    titleTa: 'அரைச்சுவிட்ட சாம்பார்',
    description: 'A temple-style sambar with freshly ground coconut and spices, built on soft toor dal.',
    time: 45, servings: 4, difficulty: 'Medium', cuisine: 'Tamil Nadu', course: 'Main',
    color: '#E7B43E',
    ingredients: [
      { name: 'Toor dal', amount: '¾ cup', slug: 'toor-dal', sku: 'NOM-TOOR-500', packs: 1 },
      { name: 'Erode cooking turmeric', amount: '¼ tsp', slug: 'erode-cooking-turmeric', sku: 'NOM-ECT-50', packs: 1 },
      { name: 'Cold-pressed gingelly oil', amount: '2 tbsp', slug: 'cold-pressed-gingelly-oil', sku: 'NOM-GGOIL-500', packs: 1 },
      { name: 'Chana dal (for the masala)', amount: '1 tbsp', slug: 'chana-dal', sku: 'NOM-CHANA-500', packs: 1 },
      { name: 'Tamarind', amount: 'lemon-sized ball' },
      { name: 'Mixed vegetables (drumstick, shallots, brinjal)', amount: '2 cups' },
      { name: 'Grated coconut, coriander seeds, dry red chillies', amount: 'for grinding' },
      { name: 'Mustard seeds, curry leaves, salt', amount: 'to taste' },
    ],
    steps: [
      'Rinse the toor dal and pressure-cook with turmeric and 2½ cups water until very soft. Mash well.',
      'Soak tamarind in warm water and extract 1½ cups of juice.',
      'In a teaspoon of oil, roast chana dal, coriander seeds and red chillies until fragrant; add coconut and roast for a minute. Grind to a smooth paste with a little water.',
      'Simmer the vegetables in tamarind water with salt until just tender.',
      'Stir in the mashed dal and ground paste. Simmer gently for 8–10 minutes.',
      'Temper mustard seeds and curry leaves in gingelly oil and pour over the sambar.',
    ],
  },
  {
    slug: 'ven-pongal-with-little-millet',
    photo: 'recipe-pongal-bowl',
    title: 'Samai Ven Pongal',
    titleTa: 'சாமை வெண் பொங்கல்',
    description: 'Classic peppery ven pongal made with little millet and roasted moong dal.',
    time: 30, servings: 3, difficulty: 'Easy', cuisine: 'Tamil Nadu', course: 'Breakfast',
    color: '#E9D9A6',
    ingredients: [
      { name: 'Little millet (samai)', amount: '1 cup', slug: 'little-millet', sku: 'NOM-LITTLE-250', packs: 1 },
      { name: 'Moong dal', amount: '⅓ cup', slug: 'moong-dal', sku: 'NOM-MOONG-500', packs: 1 },
      { name: 'Cold-pressed groundnut oil or ghee', amount: '2 tbsp', slug: 'cold-pressed-groundnut-oil', sku: 'NOM-GNOIL-500', packs: 1 },
      { name: 'Black pepper, cumin, ginger, curry leaves, cashews', amount: 'for tempering' },
      { name: 'Salt', amount: 'to taste' },
    ],
    steps: [
      'Dry-roast the moong dal until lightly golden. Rinse with the millet.',
      'Pressure-cook millet and dal with 4 cups water and salt for 3 whistles, until mushy.',
      'Heat oil, add pepper, cumin, ginger, curry leaves and cashews.',
      'Pour the tempering over the pongal, mix well and serve hot.',
    ],
  },
  {
    slug: 'karupatti-coffee',
    photo: 'recipe-tumbler-coffee',
    title: 'Karupatti Coffee',
    titleTa: 'கருப்பட்டி காபி',
    description: 'Filter coffee sweetened with palm jaggery — a southern Tamil Nadu favourite.',
    time: 10, servings: 2, difficulty: 'Easy', cuisine: 'Tamil Nadu', course: 'Beverage',
    color: '#4A2E1F',
    ingredients: [
      { name: 'Karupatti (grated)', amount: '3 tbsp', slug: 'karupatti', sku: 'NOM-KPT-500', packs: 1 },
      { name: 'Filter coffee decoction', amount: '½ cup' },
      { name: 'Milk', amount: '1 cup' },
    ],
    steps: [
      'Dissolve grated karupatti in 3 tbsp hot water and strain to remove any grit.',
      'Heat the milk until it just begins to froth.',
      'Mix decoction and karupatti syrup in a tumbler, add hot milk and pour between tumbler and davara to froth.',
    ],
  },
  {
    slug: 'kollu-rasam',
    photo: 'recipe-south-indian-meal',
    title: 'Kollu Rasam',
    titleTa: 'கொள்ளு ரசம்',
    description: 'A peppery, earthy rasam made with horse gram stock.',
    time: 40, servings: 4, difficulty: 'Medium', cuisine: 'Tamil Nadu', course: 'Soup',
    color: '#8A6A4F',
    ingredients: [
      { name: 'Horse gram (kollu)', amount: '½ cup', slug: 'horse-gram', sku: 'NOM-HGRAM-500', packs: 1 },
      { name: 'Erode cooking turmeric', amount: 'a pinch', slug: 'erode-cooking-turmeric', sku: 'NOM-ECT-50', packs: 1 },
      { name: 'Cold-pressed gingelly oil', amount: '1 tbsp', slug: 'cold-pressed-gingelly-oil', sku: 'NOM-GGOIL-500', packs: 1 },
      { name: 'Tomato, tamarind, garlic, pepper, cumin', amount: 'as needed' },
      { name: 'Mustard seeds, curry leaves, coriander', amount: 'to finish' },
    ],
    steps: [
      'Soak horse gram overnight and pressure-cook with 3 cups water for 6 whistles. Reserve the cooking water.',
      'Crush garlic, pepper and cumin coarsely.',
      'Simmer tomato and tamarind water with turmeric and salt; add the crushed spices and horse gram water.',
      'Bring to a froth (do not boil hard), temper in gingelly oil and finish with coriander.',
    ],
  },
  {
    slug: 'ragi-koozh',
    photo: 'recipe-clay-pot-kolam',
    title: 'Ragi Koozh',
    titleTa: 'கேழ்வரகு கூழ்',
    description: 'A cooling fermented finger-millet porridge, served with shallots and buttermilk.',
    time: 25, servings: 3, difficulty: 'Easy', cuisine: 'Tamil Nadu', course: 'Breakfast',
    color: '#8B4A3A',
    ingredients: [
      { name: 'Finger millet (ragi), ground to flour', amount: '½ cup', slug: 'finger-millet', sku: 'NOM-FINGER-250', packs: 1 },
      { name: 'Little millet (or broken rice)', amount: '2 tbsp', slug: 'little-millet', sku: 'NOM-LITTLE-250', packs: 1 },
      { name: 'Buttermilk, salt, small onions', amount: 'to serve' },
    ],
    steps: [
      'Mix ragi flour with 1 cup water into a smooth slurry; rest overnight if you like it lightly fermented.',
      'Cook the little millet in 2 cups water until soft, then stir in the ragi slurry.',
      'Cook on low, stirring, for 8–10 minutes until glossy. Cool completely.',
      'Thin with buttermilk, season with salt and serve with chopped shallots.',
    ],
  },
  {
    slug: 'paasi-paruppu-payasam',
    title: 'Paasi Paruppu Payasam',
    titleTa: 'பாசிப் பருப்பு பாயசம்',
    description: 'Roasted moong dal simmered with milk and nattu sakkarai.',
    time: 35, servings: 4, difficulty: 'Easy', cuisine: 'Tamil Nadu', course: 'Dessert',
    color: '#EFD674',
    ingredients: [
      { name: 'Moong dal', amount: '½ cup', slug: 'moong-dal', sku: 'NOM-MOONG-500', packs: 1 },
      { name: 'Nattu sakkarai', amount: '¾ cup', slug: 'nattu-sakkarai', sku: 'NOM-NSK-500', packs: 1 },
      { name: 'Milk or thin coconut milk', amount: '2 cups' },
      { name: 'Cardamom, cashews, raisins', amount: 'to finish' },
    ],
    steps: [
      'Dry-roast moong dal until golden and aromatic. Cook with 2 cups water until soft.',
      'Dissolve the nattu sakkarai in ¼ cup warm water and strain.',
      'Add the syrup to the dal on low heat, then stir in milk. Do not boil after adding milk.',
      'Finish with cardamom and fried cashews and raisins.',
    ],
  },
]

export const recipeImage = (r) => (r.photo ? `/images/stock/${r.photo}` : `/images/recipes/${r.slug}`)
export const getRecipe = (slug) => recipes.find((r) => r.slug === slug)
