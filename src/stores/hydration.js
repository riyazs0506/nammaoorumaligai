import { useHydrationStore } from './persist.js'
import { useProductStore } from './productStore.js'
import { useCartStore } from './cartStore.js'
import { useWishlistStore } from './wishlistStore.js'
import { useAuthStore } from './authStore.js'
import { useOrderStore } from './orderStore.js'
import { useLanguageStore } from './languageStore.js'
import { useUiStore } from './uiStore.js'

export const persistedStores = [useProductStore, useCartStore, useWishlistStore, useAuthStore, useOrderStore, useLanguageStore, useUiStore]

/** Restore every persisted store from localStorage (client only, after first render). */
export async function rehydrateStores() {
  await Promise.all(persistedStores.map((s) => s.persist.rehydrate()))
  const lang = useLanguageStore.getState().lang
  document.documentElement.lang = lang === 'ta' ? 'ta' : 'en'
  useHydrationStore.setState({ hydrated: true })
}

/** Wipes all demo data and restores the seeded state. */
export function resetDemoData() {
  for (const s of persistedStores) s.persist.clearStorage()
  useProductStore.getState().reset()
  useOrderStore.getState().reset()
  useAuthStore.getState().reset()
  useCartStore.getState().clear()
  useWishlistStore.getState().clear()
  useUiStore.setState({ recentSearches: [], recentlyViewed: [] })
}

export const useHydrated = () => useHydrationStore((s) => s.hydrated)
