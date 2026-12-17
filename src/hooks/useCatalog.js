import { useProductStore } from '../stores/productStore.js'

/** Live catalogue (admin edits included). Same initial data as the prerendered HTML. */
export const useProducts = () => useProductStore((s) => s.products)
export const useProduct = (slug) => useProductStore((s) => s.products.find((p) => p.slug === slug))
export const useCategories = () => useProductStore((s) => s.categories)
export const useCombos = () => useProductStore((s) => s.combos)
