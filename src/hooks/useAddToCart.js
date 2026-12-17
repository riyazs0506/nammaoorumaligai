import { toast } from 'sonner'
import { useCartStore } from '../stores/cartStore.js'
import { flyToCart } from '../utils/flyToCart.js'

/** Add-to-cart with toast, fly-to-cart animation and drawer opening. */
export function useAddToCart() {
  const addItem = useCartStore((s) => s.addItem)
  const addCombo = useCartStore((s) => s.addCombo)
  const open = useCartStore((s) => s.open)

  const notify = (r, sourceEl, openDrawer) => {
    if (r.ok) {
      flyToCart(sourceEl)
      toast.success(r.message, { action: openDrawer ? undefined : { label: 'View cart', onClick: open } })
      if (openDrawer) setTimeout(open, sourceEl ? 520 : 0)
    } else toast.error(r.message)
    return r
  }

  return {
    add: (sku, qty = 1, sourceEl, { openDrawer = true } = {}) => notify(addItem(sku, qty), sourceEl, openDrawer),
    addCombo: (id, sourceEl) => notify(addCombo(id), sourceEl, true),
    addMany: (entries) => {
      let added = 0
      const errors = []
      for (const e of entries) {
        const r = addItem(e.sku, e.qty)
        if (r.ok) added++
        else errors.push(r.message)
      }
      if (added) toast.success(`${added} item${added > 1 ? 's' : ''} added to your cart.`, { action: { label: 'View cart', onClick: open } })
      errors.slice(0, 2).forEach((m) => toast.error(m))
      return { added, errors }
    },
  }
}
