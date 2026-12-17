import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'

/** Transient UI state + persisted recent searches / recently viewed. */
export const useUiStore = create(
  persist(
    (set, get) => ({
      quickViewSlug: null,
      searchOpen: false,
      assistantOpen: false,
      mobileNavOpen: false,
      recentSearches: [],
      recentlyViewed: [],

      openQuickView: (slug) => set({ quickViewSlug: slug }),
      closeQuickView: () => set({ quickViewSlug: null }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      addRecentSearch: (q) => {
        const t = q.trim()
        if (!t) return
        set({ recentSearches: [t, ...get().recentSearches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6) })
      },
      clearRecentSearches: () => set({ recentSearches: [] }),
      addRecentlyViewed: (slug) => set({ recentlyViewed: [slug, ...get().recentlyViewed.filter((x) => x !== slug)].slice(0, 10) }),
    }),
    persistOptions('ui', { partialize: (s) => ({ recentSearches: s.recentSearches, recentlyViewed: s.recentlyViewed }) })
  )
)
