import { create } from 'zustand'
import { createJSONStorage } from 'zustand/middleware'

/**
 * Shared persist options. `skipHydration` keeps the first client render equal
 * to the prerendered HTML; stores are rehydrated from localStorage right after
 * mount (see stores/hydration.js).
 */
export const persistOptions = (name, extra = {}) => ({
  name: `nom:${name}`,
  storage: createJSONStorage(() => localStorage),
  skipHydration: true,
  version: 1,
  ...extra,
})

/** Tracks whether persisted stores have been restored (for skeletons/empty states). */
export const useHydrationStore = create(() => ({ hydrated: false }))
