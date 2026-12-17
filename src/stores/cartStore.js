/**
 * Cart — product variants and combo packs. Identical variants merge into one
 * line; quantities are capped at mock stock. Persisted in localStorage.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'
import { useProductStore, findVariant } from './productStore.js'
import { track, EVENTS } from '../utils/analytics.js'

const MAX_PER_LINE = 20

function stockFor(item) {
  const { products, combos } = useProductStore.getState()
  if (item.type === 'combo') {
    const combo = combos.find((c) => c.id === item.comboId)
    if (!combo) return 0
    return Math.min(...combo.items.map((ci) => Math.floor((findVariant(products, ci.sku)?.variant.stock ?? 0) / ci.qty)))
  }
  return findVariant(products, item.sku)?.variant.stock ?? 0
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { key, type: 'product'|'combo', sku?, comboId?, qty }
      couponCode: null,
      isOpen: false,

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),

      /** @returns {{ok:boolean, message:string, qty?:number}} */
      addItem: (sku, qty = 1) => {
        const found = findVariant(useProductStore.getState().products, sku)
        if (!found) return { ok: false, message: 'This product is no longer available.' }
        const key = sku
        const existing = get().items.find((i) => i.key === key)
        const stock = found.variant.stock
        const current = existing?.qty ?? 0
        if (stock <= 0) return { ok: false, message: `${found.product.name} (${found.variant.label}) is out of stock.` }
        const next = Math.min(current + qty, stock, MAX_PER_LINE)
        if (next === current) return { ok: false, message: `Only ${stock} in stock — you already have ${current} in your cart.` }
        set({ items: existing ? get().items.map((i) => (i.key === key ? { ...i, qty: next } : i)) : [...get().items, { key, type: 'product', sku, qty: next }] })
        track(EVENTS.ADD_TO_CART, { currency: 'INR', value: found.variant.price * (next - current), items: [{ item_id: sku, item_name: found.product.name, item_variant: found.variant.label, price: found.variant.price, quantity: next - current }] })
        return { ok: true, message: next - current < qty ? `Added ${next - current} (stock limit reached).` : `${found.product.name} · ${found.variant.label} added to cart.`, qty: next }
      },

      addCombo: (comboId, qty = 1) => {
        const key = `combo:${comboId}`
        const item = { key, type: 'combo', comboId, qty: 0 }
        const existing = get().items.find((i) => i.key === key)
        const stock = stockFor(item)
        const current = existing?.qty ?? 0
        if (stock <= 0) return { ok: false, message: 'One of the products in this combo is out of stock.' }
        const next = Math.min(current + qty, stock, MAX_PER_LINE)
        if (next === current) return { ok: false, message: 'Stock limit reached for this combo.' }
        set({ items: existing ? get().items.map((i) => (i.key === key ? { ...i, qty: next } : i)) : [...get().items, { ...item, qty: next }] })
        track(EVENTS.ADD_TO_CART, { item_id: comboId, quantity: next - current })
        return { ok: true, message: 'Combo pack added to cart.' }
      },

      setQty: (key, qty) => {
        const item = get().items.find((i) => i.key === key)
        if (!item) return { ok: false }
        if (qty <= 0) return get().remove(key)
        const stock = stockFor(item)
        const next = Math.min(qty, stock, MAX_PER_LINE)
        set({ items: get().items.map((i) => (i.key === key ? { ...i, qty: next } : i)) })
        return next < qty ? { ok: false, message: `Only ${stock} available.` } : { ok: true }
      },

      remove: (key) => {
        const item = get().items.find((i) => i.key === key)
        set({ items: get().items.filter((i) => i.key !== key) })
        if (item) track(EVENTS.REMOVE_FROM_CART, { item_id: item.sku || item.comboId, quantity: item.qty })
        return { ok: true }
      },

      removeKeys: (keys) => set({ items: get().items.filter((i) => !keys.includes(i.key)) }),
      clear: () => set({ items: [], couponCode: null }),
      setCoupon: (code) => set({ couponCode: code ? code.toUpperCase().trim() : null }),
    }),
    persistOptions('cart', { partialize: (s) => ({ items: s.items, couponCode: s.couponCode }) })
  )
)

export const selectCartCount = (s) => s.items.reduce((n, i) => n + i.qty, 0)
