import { ShoppingBag } from 'lucide-react'
import Button from '../ui/Button.jsx'
import { QuantityStepper } from '../ui/Bits.jsx'
import { useCartStore } from '../../stores/cartStore.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useT } from '../../hooks/useT.js'
import { cn } from '../../utils/format.js'

/** "Add to cart" that becomes a quantity stepper once the variant is in the cart. */
export default function CartControl({ variant, productName, imageRef, size = 'md', className, full = true }) {
  const { t } = useT()
  const qty = useCartStore((s) => s.items.find((i) => i.key === variant.sku)?.qty ?? 0)
  const setQty = useCartStore((s) => s.setQty)
  const { add } = useAddToCart()

  if (variant.stock <= 0) {
    return (
      <Button variant="outline" size={size} disabled className={cn(full && 'w-full', className)}>
        {t('common.outOfStock')}
      </Button>
    )
  }
  if (qty > 0) {
    return (
      <div className={cn('flex items-center justify-between gap-2', full && 'w-full', className)}>
        <QuantityStepper value={qty} min={0} max={variant.stock} size={size === 'sm' ? 'sm' : 'md'} label={`${productName} quantity`} onChange={(n) => setQty(variant.sku, n)} className={full ? 'w-full justify-between' : ''} />
      </div>
    )
  }
  return (
    <Button size={size} className={cn(full && 'w-full', className)} onClick={() => add(variant.sku, 1, imageRef?.current)} aria-label={`${t('common.addToCart')}: ${productName}, ${variant.label}`}>
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      {t('common.addToCart')}
    </Button>
  )
}
