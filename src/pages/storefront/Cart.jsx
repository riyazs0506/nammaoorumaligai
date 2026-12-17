import { AnimatePresence } from 'motion/react'
import { ArrowRight, Lock, ShoppingBag } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import { BrandLoader, DemoNotice, EmptyState } from '../../components/ui/Bits.jsx'
import { CartLine, CouponField, FreeShippingMeter, TotalsTable } from '../../components/cart/CartParts.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import { useCart } from '../../hooks/useCart.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useHydrated } from '../../stores/hydration.js'
import { useT } from '../../hooks/useT.js'
import { track, EVENTS } from '../../utils/analytics.js'

export default function Cart() {
  const { lines, totals, settings } = useCart()
  const products = useProducts()
  const hydrated = useHydrated()
  const { t } = useT()
  const inCart = new Set(lines.map((l) => l.slug))
  const suggestions = products.filter((p) => p.bestseller && !inCart.has(p.slug)).slice(0, 4)
  const stockIssue = lines.some((l) => l.stock < l.qty)

  return (
    <>
      <Seo title="Your Cart" noindex />
      <div className="container-x py-12 md:py-16">
        <p className="eyebrow">Shopping cart</p>
        <h1 className="display-md mt-2">{t('cart.title')}</h1>
        {!hydrated ? <BrandLoader /> : lines.length === 0 ? (
          <EmptyState icon={ShoppingBag} title={t('cart.empty')} body={t('cart.emptyBody')} action={<Button to="/shop">{t('common.continueShopping')}</Button>} />
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
            <section aria-label="Cart items">
              <FreeShippingMeter totals={totals} settings={settings} />
              <ul className="mt-2 divide-y divide-line"><AnimatePresence initial={false}>{lines.map((l) => <CartLine key={l.key} line={l} />)}</AnimatePresence></ul>
            </section>
            <aside aria-label="Order summary" className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)]">
                <h2 className="font-display text-2xl">Order summary</h2>
                <div className="mt-5"><CouponField lines={lines} totals={totals} /></div>
                <div className="mt-6"><TotalsTable totals={totals} /></div>
                {stockIssue && <p className="mt-4 text-sm text-terracotta-deep" role="alert">Some items exceed available stock. Please adjust quantities.</p>}
                <Button to={stockIssue ? undefined : '/checkout'} disabled={stockIssue} size="lg" className="mt-6 w-full" onClick={() => track(EVENTS.BEGIN_CHECKOUT, { value: totals.total, currency: 'INR' })}>
                  <Lock className="h-4 w-4" />{t('common.checkout')}<ArrowRight className="h-4 w-4" />
                </Button>
                <Button to="/shop" variant="link" className="mx-auto mt-4 flex">{t('common.continueShopping')}</Button>
              </div>
              <DemoNotice className="mt-4">Demo store — checkout simulates payment. No money moves and no card, UPI or bank details are collected.</DemoNotice>
            </aside>
          </div>
        )}
      </div>
      {hydrated && suggestions.length > 0 && (
        <section aria-labelledby="suggest-title" className="bg-cream/60 py-16">
          <div className="container-x">
            <h2 id="suggest-title" className="display-md mb-8">You may also need</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">{suggestions.map((p) => <li key={p.id}><ProductCard product={p} className="h-full" /></li>)}</ul>
          </div>
        </section>
      )}
    </>
  )
}
