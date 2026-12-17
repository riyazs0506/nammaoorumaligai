/**
 * Catalogue store — the storefront reads products, combos, coupons, banners and
 * settings from here, and the admin dashboard edits them (mock CRUD). Changes
 * persist in localStorage and show up in the storefront immediately.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'
import { products as baseProducts } from '../data/products.js'
import { categories as baseCategories } from '../data/categories.js'
import { combos as baseCombos } from '../data/combos.js'
import { articles } from '../data/articles.js'
import { DEFAULT_BANNERS, DEFAULT_COUPONS, DEFAULT_SETTINGS } from '../config/site.js'
import { uid } from '../utils/format.js'

/** Sample reviews — clearly labelled as demo content wherever shown. */
const SAMPLE_REVIEWS = [
  { id: 'rv-1', productId: 'p-toor-dal', name: 'Sample reviewer A', text: 'Cooks soft for sambar and the pouch reseals well. (Sample review)', stars: 5, status: 'approved', date: '2026-11-20' },
  { id: 'rv-2', productId: 'p-toor-dal', name: 'Sample reviewer B', text: 'Good everyday dal. Would like a 2 kg option. (Sample review)', stars: 4, status: 'approved', date: '2026-11-02' },
  { id: 'rv-3', productId: 'p-gingelly-oil', name: 'Sample reviewer C', text: 'Lovely aroma in idli podi. (Sample review)', stars: 5, status: 'approved', date: '2026-10-28' },
  { id: 'rv-4', productId: 'p-erode-cooking-turmeric', name: 'Sample reviewer D', text: 'Bright colour, a pinch is enough. (Sample review)', stars: 5, status: 'approved', date: '2026-12-01' },
  { id: 'rv-5', productId: 'p-karupatti', name: 'Sample reviewer E', text: 'Made karupatti coffee — delicious. (Sample review)', stars: 4, status: 'pending', date: '2026-12-10' },
  { id: 'rv-6', productId: 'p-little-millet', name: 'Sample reviewer F', text: 'Easy first millet for pongal. (Sample review)', stars: 4, status: 'pending', date: '2026-12-12' },
]

const clone = (x) => JSON.parse(JSON.stringify(x))
const initial = () => ({
  products: clone(baseProducts),
  categories: clone(baseCategories),
  combos: clone(baseCombos),
  coupons: clone(DEFAULT_COUPONS),
  banners: clone(DEFAULT_BANNERS),
  reviews: clone(SAMPLE_REVIEWS),
  articleStatus: Object.fromEntries(articles.map((a) => [a.slug, 'published'])),
  settings: { ...DEFAULT_SETTINGS },
})

export const useProductStore = create(
  persist(
    (set, get) => ({
      ...initial(),

      // ── products ──
      addProduct: (p) => {
        const product = { ...p, id: p.id || uid('p') }
        set({ products: [...get().products, product] })
        return product
      },
      updateProduct: (id, patch) => set({ products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),
      deleteProduct: (id) => set({ products: get().products.filter((p) => p.id !== id) }),
      setVariantStock: (productId, sku, stock) =>
        set({
          products: get().products.map((p) =>
            p.id === productId ? { ...p, variants: p.variants.map((v) => (v.sku === sku ? { ...v, stock: Math.max(0, Number(stock) || 0) } : v)) } : p
          ),
        }),
      /** decrement stock after a demo purchase */
      consumeStock: (lines) =>
        set({
          products: get().products.map((p) => ({
            ...p,
            variants: p.variants.map((v) => {
              const used = lines.filter((l) => l.sku === v.sku).reduce((n, l) => n + l.qty, 0)
              return used ? { ...v, stock: Math.max(0, v.stock - used) } : v
            }),
          })),
        }),

      // ── categories ──
      upsertCategory: (c) => {
        const exists = get().categories.some((x) => x.id === c.id)
        set({ categories: exists ? get().categories.map((x) => (x.id === c.id ? { ...x, ...c } : x)) : [...get().categories, { ...c, id: c.id || uid('cat') }] })
      },
      deleteCategory: (id) => set({ categories: get().categories.filter((c) => c.id !== id) }),

      // ── coupons ──
      upsertCoupon: (c) => {
        const code = c.code.toUpperCase().trim()
        const exists = get().coupons.some((x) => x.code === code)
        set({ coupons: exists ? get().coupons.map((x) => (x.code === code ? { ...x, ...c, code } : x)) : [...get().coupons, { ...c, code }] })
      },
      deleteCoupon: (code) => set({ coupons: get().coupons.filter((c) => c.code !== code) }),

      // ── banners ──
      upsertBanner: (b) => {
        const exists = get().banners.some((x) => x.id === b.id)
        set({ banners: exists ? get().banners.map((x) => (x.id === b.id ? { ...x, ...b } : x)) : [...get().banners, { ...b, id: uid('bn') }] })
      },
      deleteBanner: (id) => set({ banners: get().banners.filter((b) => b.id !== id) }),

      // ── combos ──
      updateCombo: (id, patch) => set({ combos: get().combos.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),

      // ── reviews / journal / settings ──
      setReviewStatus: (id, status) => set({ reviews: get().reviews.map((r) => (r.id === id ? { ...r, status } : r)) }),
      deleteReview: (id) => set({ reviews: get().reviews.filter((r) => r.id !== id) }),
      setArticleStatus: (slug, status) => set({ articleStatus: { ...get().articleStatus, [slug]: status } }),
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),

      reset: () => set(initial()),
    }),
    persistOptions('catalog', {
      // v2 added the Traditional Rice collection. Saved catalogues keep their
      // edits; seed categories/products they don't have yet are appended.
      version: 2,
      migrate: (state, version) => {
        if (!state || version >= 2) return state
        const add = (saved = [], seed) => [...saved, ...seed.filter((x) => !saved.some((y) => y.id === x.id))]
        return { ...state, categories: add(state.categories, clone(baseCategories)), products: add(state.products, clone(baseProducts)) }
      },
    })
  )
)

// selectors
export const selectProductBySlug = (slug) => (s) => s.products.find((p) => p.slug === slug)
export const findVariant = (products, sku) => {
  for (const p of products) {
    const v = p.variants.find((x) => x.sku === sku)
    if (v) return { product: p, variant: v }
  }
  return null
}
