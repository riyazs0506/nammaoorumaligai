import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'
import { track, EVENTS } from '../utils/analytics.js'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      ids: [],
      has: (id) => get().ids.includes(id),
      toggle: (id) => {
        const on = get().ids.includes(id)
        set({ ids: on ? get().ids.filter((x) => x !== id) : [...get().ids, id] })
        track(on ? EVENTS.REMOVE_FROM_WISHLIST : EVENTS.ADD_TO_WISHLIST, { item_id: id })
        return !on
      },
      remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
      clear: () => set({ ids: [] }),
    }),
    persistOptions('wishlist')
  )
)
