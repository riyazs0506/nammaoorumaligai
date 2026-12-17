/** Central site configuration, read from Vite env vars (see .env.example). */
const env = import.meta.env || {}

export const SITE = {
  name: env.VITE_APP_NAME || 'Namma Ooru Maligai',
  nameTa: 'நம்ம ஊரு மளிகை',
  tagline: 'From Our Soil to Your Kitchen.',
  url: (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  mode: env.VITE_APP_MODE || 'demo',
  apiBaseUrl: env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  enableIndexing: String(env.VITE_ENABLE_INDEXING) === 'true',
  ga4Id: env.VITE_GA4_ID || '',
  gscVerification: env.VITE_GSC_VERIFICATION || '',
  defaultOgImage: '/images/og/og-default-1200.jpg',
  locale: 'en_IN',
  location: 'Erode, Tamil Nadu, India',
}

export const isDemo = SITE.mode === 'demo'

/**
 * Business details — placeholders until verified. Nothing here is published in
 * structured data while it is still a placeholder.
 */
export const BUSINESS = {
  verified: false,
  address: '[Verified business address — to be confirmed]',
  phone: '[Business phone number — to be confirmed]',
  email: '[Business email — to be confirmed]',
  serviceAreas: ['Erode', 'Coimbatore', 'Tiruppur', 'Salem', 'Chennai', 'Madurai', 'Trichy', 'All India (demo)'],
  googleBusinessProfile: '[Google Business Profile link — to be added]',
  hours: 'Mon–Sat, 9:00 am – 7:00 pm (demo)',
}

export const DEFAULT_SETTINGS = {
  freeShippingThreshold: 799,
  standardShippingFee: 60,
  expressShippingFee: 120,
  codFee: 30,
  lowStockThreshold: 10,
  storeOpen: true,
  announcement: 'Free shipping on orders above ₹799 · Demo store — no real orders or payments',
}

export const DEFAULT_COUPONS = [
  { code: 'NAMMA10', type: 'percent', value: 10, minOrder: 499, description: '10% off orders above ₹499', active: true },
  { code: 'WELCOME100', type: 'flat', value: 100, minOrder: 999, description: '₹100 off orders above ₹999', active: true },
  { code: 'ERODE15', type: 'percent', value: 15, minOrder: 0, category: 'erode-turmeric', description: '15% off Erode turmeric', active: true },
  { code: 'FREESHIP', type: 'shipping', value: 0, minOrder: 299, description: 'Free shipping above ₹299', active: true },
]

export const DEFAULT_BANNERS = [
  { id: 'bn-1', title: 'Erode Golden Collection', subtitle: 'Cooking, bathing & Kasturi turmeric', to: '/categories/erode-turmeric', active: true },
  { id: 'bn-2', title: 'Millet Starter Pack', subtitle: 'Four millets, one easy box', to: '/combo-packs', active: true },
  { id: 'bn-3', title: 'Build Your Maligai Box', subtitle: 'Pick, fill and save', to: '/build-your-box', active: true },
]
