import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCartStore } from '../stores/cartStore.js'
import { useProductStore, findVariant } from '../stores/productStore.js'
import { computeTotals } from '../utils/pricing.js'
import { comboImage } from '../data/combos.js'

/** Resolve raw cart items into display lines with live price + stock. */
export function resolveLines(items, products, combos) {
  return items
    .map((i) => {
      if (i.type === 'combo') {
        const c = combos.find((x) => x.id === i.comboId)
        if (!c) return null
        const components = c.items.map((ci) => ({ ...ci, ...findVariant(products, ci.sku) }))
        const mrp = components.reduce((s, x) => s + (x.variant?.price ?? 0) * x.qty, 0)
        const stock = Math.min(...components.map((x) => Math.floor((x.variant?.stock ?? 0) / x.qty)))
        return {
          key: i.key, type: 'combo', comboId: c.id, slug: c.slug, name: c.name, nameTa: c.nameTa, variant: `${c.items.length} items`, price: c.price, mrp,
          qty: i.qty, stock, category: 'combo', image: comboImage(c.slug), to: '/combo-packs',
          components: c.items.map((ci) => ({ sku: ci.sku, qty: ci.qty, slug: ci.slug })),
          weight: components.reduce((s, x) => s + (x.variant?.size ?? 0) * x.qty, 0),
        }
      }
      const f = findVariant(products, i.sku)
      if (!f) return null
      return {
        key: i.key, type: 'product', sku: i.sku, productId: f.product.id, slug: f.product.slug, name: f.product.name, nameTa: f.product.nameTa,
        variant: f.variant.label, price: f.variant.price, mrp: f.variant.mrp, qty: i.qty, stock: f.variant.stock, category: f.product.category,
        image: f.product.images[0], to: `/products/${f.product.slug}`, weight: f.variant.size,
      }
    })
    .filter(Boolean)
}

export function useCart({ delivery, payment } = {}) {
  const { items, couponCode } = useCartStore(useShallow((s) => ({ items: s.items, couponCode: s.couponCode })))
  const { products, combos, coupons, settings } = useProductStore(useShallow((s) => ({ products: s.products, combos: s.combos, coupons: s.coupons, settings: s.settings })))
  return useMemo(() => {
    const lines = resolveLines(items, products, combos)
    const coupon = couponCode ? coupons.find((c) => c.code === couponCode) || { code: couponCode, active: false } : null
    const totals = computeTotals(lines, { coupon, settings, delivery, payment })
    return { lines, totals, coupon, couponCode, settings }
  }, [items, couponCode, products, combos, coupons, settings, delivery, payment])
}
