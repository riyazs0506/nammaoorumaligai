import { AnimatePresence } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { Drawer } from '../ui/Overlay.jsx'
import Button from '../ui/Button.jsx'
import { EmptyState } from '../ui/Bits.jsx'
import { CartLine, CouponField, FreeShippingMeter, TotalsTable } from './CartParts.jsx'
import { useCartStore } from '../../stores/cartStore.js'
import { useCart } from '../../hooks/useCart.js'
import { useT } from '../../hooks/useT.js'
import { track, EVENTS } from '../../utils/analytics.js'

export default function CartDrawer() {
  const { t } = useT()
  const isOpen = useCartStore((s) => s.isOpen)
  const close = useCartStore((s) => s.close)
  const { lines, totals, settings } = useCart()
  const navigate = useNavigate()

  const footer = lines.length > 0 && (
    <div className="space-y-4 border-t border-line bg-ivory px-6 py-5">
      <CouponField lines={lines} totals={totals} />
      <TotalsTable totals={totals} />
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => { close(); navigate('/cart') }}>View cart</Button>
        <Button onClick={() => { track(EVENTS.BEGIN_CHECKOUT, { value: totals.total, currency: 'INR' }); close(); navigate('/checkout') }}>{t('common.checkout')}</Button>
      </div>
      <button type="button" onClick={close} className="w-full text-center text-sm font-medium text-muted underline-offset-4 hover:text-deep hover:underline">{t('common.continueShopping')}</button>
    </div>
  )

  return (
    <Drawer open={isOpen} onClose={close} title={t('cart.title')} footer={footer}>
      {lines.length === 0 ? (
        <EmptyState icon={ShoppingBag} title={t('cart.empty')} body={t('cart.emptyBody')} action={<Button onClick={() => { close(); navigate('/shop') }}>{t('common.shopNow')}</Button>} />
      ) : (
        <div className="px-6 pt-5">
          <FreeShippingMeter totals={totals} settings={settings} />
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {lines.map((l) => <CartLine key={l.key} line={l} compact onNavigate={close} />)}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </Drawer>
  )
}
