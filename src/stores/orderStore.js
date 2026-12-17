import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'
import { buildMockOrders, ORDER_STATUSES } from '../data/mockOrders.js'

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: buildMockOrders(),
      addOrder: (order) => set({ orders: [order, ...get().orders] }),
      getOrder: (id) => get().orders.find((o) => o.id === id),
      updateStatus: (id, status) =>
        set({
          orders: get().orders.map((o) => {
            if (o.id !== id) return o
            if (status === 'cancelled') return { ...o, status, history: [...o.history, { status, at: new Date().toISOString() }] }
            // fill in any skipped steps so the timeline stays complete
            const idx = ORDER_STATUSES.indexOf(status)
            const done = new Set(o.history.map((h) => h.status))
            const add = ORDER_STATUSES.slice(0, idx + 1).filter((s) => !done.has(s)).map((s) => ({ status: s, at: new Date().toISOString() }))
            return { ...o, status, history: [...o.history.filter((h) => ORDER_STATUSES.indexOf(h.status) <= idx), ...add] }
          }),
        }),
      reset: () => set({ orders: buildMockOrders() }),
    }),
    persistOptions('orders')
  )
)
