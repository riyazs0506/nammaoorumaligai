import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Boxes, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Picture from '../../components/ui/Picture.jsx'
import Button from '../../components/ui/Button.jsx'
import { DemoNotice } from '../../components/ui/Bits.jsx'
import { useCategories, useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useCartStore } from '../../stores/cartStore.js'
import { cn, formatINR } from '../../utils/format.js'

const SIZES = [
  { id: 'small', label: 'Small box', slots: 6 },
  { id: 'family', label: 'Family box', slots: 10 },
  { id: 'big', label: 'Big monthly box', slots: 15 },
]
// demo savings tiers (shown as a guide; applied as an automatic box discount line in the cart in a real build)
const tierFor = (n) => (n >= 8 ? 10 : n >= 5 ? 5 : 0)

/**
 * Build Your Maligai Box — pick a box size, fill the slots, see the savings.
 * In this demo the box is added to the cart as individual items and the
 * NAMMA10 coupon is suggested for the 10% tier.
 */
export default function BuildBox() {
  const products = useProducts()
  const categories = useCategories()
  const { addMany } = useAddToCart()
  const setCoupon = useCartStore((s) => s.setCoupon)
  const [size, setSize] = useState(SIZES[1])
  const [cat, setCat] = useState('all')
  const [box, setBox] = useState([]) // [{ sku, qty }]

  const count = box.reduce((n, b) => n + b.qty, 0)
  const lines = useMemo(() => box.map((b) => {
    const p = products.find((x) => x.variants.some((v) => v.sku === b.sku))
    return { ...b, product: p, variant: p?.variants.find((v) => v.sku === b.sku) }
  }).filter((l) => l.product), [box, products])
  const subtotal = lines.reduce((s, l) => s + l.variant.price * l.qty, 0)
  const tier = tierFor(count)
  const savings = Math.round((subtotal * tier) / 100)
  const list = products.filter((p) => cat === 'all' || p.category === cat)

  const add = (p) => {
    if (count >= size.slots) return
    const v = p.variants.find((x) => x.stock > 0)
    if (!v) return
    setBox((b) => (b.some((x) => x.sku === v.sku) ? b.map((x) => (x.sku === v.sku ? { ...x, qty: Math.min(x.qty + 1, v.stock) } : x)) : [...b, { sku: v.sku, qty: 1 }]))
  }
  const dec = (sku) => setBox((b) => b.flatMap((x) => (x.sku === sku ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])))

  const checkout = () => {
    const r = addMany(box)
    if (r.added && tier >= 10) setCoupon('NAMMA10')
    if (r.added) setBox([])
  }

  const crumbs = [{ to: '/', label: 'Home' }, { to: '/build-your-box', label: 'Build Your Box' }]
  return (
    <>
      <Seo title="Build Your Maligai Box — Custom Grocery Box" description="Pick a box size, fill it with dals, millets, oils, turmeric and sweeteners, and save up to 10% (demo rules)." path="/build-your-box" breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="Your box, your way" title="Build Your Maligai Box" titleTa="உங்கள் மளிகைப் பெட்டி" intro="Choose a box size, fill it with your favourites and watch the savings grow: 5% off at 5 items, 10% off at 8 items (demo rules)." />

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div>
          <fieldset>
            <legend className="text-sm font-semibold text-deep">1. Choose your box</legend>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {SIZES.map((s) => (
                <button key={s.id} type="button" aria-pressed={size.id === s.id} onClick={() => { setSize(s); if (count > s.slots) setBox([]) }} className={cn('rounded-2xl border p-4 text-left transition', size.id === s.id ? 'border-deep bg-deep text-ivory' : 'border-line bg-ivory hover:border-deep')}>
                  <Boxes className="h-5 w-5" aria-hidden="true" />
                  <span className="mt-2 block font-semibold">{s.label}</span>
                  <span className={cn('text-sm', size.id === s.id ? 'text-ivory/75' : 'text-muted')}>{s.slots} items</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-10">
            <p className="text-sm font-semibold text-deep">2. Fill it</p>
            <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter by category">
              {[{ slug: 'all', name: 'All' }, ...[...categories].sort((a, b) => a.order - b.order)].map((c) => (
                <button key={c.slug} role="tab" aria-selected={cat === c.slug} type="button" onClick={() => setCat(c.slug)} className={cn('whitespace-nowrap rounded-full border px-4 py-1.5 text-sm', cat === c.slug ? 'border-deep bg-deep text-ivory' : 'border-line hover:border-deep')}>{c.name}</button>
              ))}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {list.map((p) => {
                const v = p.variants.find((x) => x.stock > 0)
                const inBox = box.find((b) => p.variants.some((x) => x.sku === b.sku))?.qty || 0
                return (
                  <li key={p.id}>
                    <button type="button" disabled={!v || count >= size.slots} onClick={() => add(p)} className="group relative flex h-full w-full flex-col rounded-2xl bg-ivory p-3 text-left shadow-[var(--shadow-inner-line)] transition hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50" aria-label={`Add ${p.name}${v ? ` ${v.label}` : ''} to box`}>
                      <span className="block aspect-[3/4] rounded-xl bg-paper p-2"><Picture base={`/images/products/${p.slug}/pack`} widths={[240]} sizes="140px" width={320} height={450} alt="" imgClassName="object-contain transition-transform group-hover:-translate-y-1" /></span>
                      <span className="mt-2 text-sm font-medium leading-snug text-deep">{p.name}</span>
                      <span className="mt-auto pt-1 text-xs text-muted">{v ? `${v.label} · ${formatINR(v.price)}` : 'Out of stock'}</span>
                      {inBox > 0 && <span className="absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full bg-forest px-1.5 text-xs font-bold text-ivory">{inBox}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Your box">
          <div className="rounded-[1.8rem] bg-forest p-6 text-ivory">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-ivory">{size.label}</h2>
              <span className="text-sm text-ivory/75" aria-live="polite">{count}/{size.slots}</span>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
              {Array.from({ length: size.slots }, (_, i) => <motion.span key={i} className={cn('h-2 rounded-full', i < count ? 'bg-gold' : 'bg-ivory/15')} layout />)}
            </div>
            <ul className="mt-5 max-h-[320px] space-y-2 overflow-y-auto" data-lenis-prevent>
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.li key={l.sku} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="flex items-center gap-3 rounded-xl bg-ivory/10 p-2">
                    <span className="h-10 w-9 shrink-0"><Picture base={`/images/products/${l.product.slug}/pack`} widths={[240]} sizes="36px" width={320} height={450} alt="" imgClassName="object-contain" /></span>
                    <span className="min-w-0 flex-1 text-sm"><span className="block truncate">{l.product.name}</span><span className="text-xs text-ivory/65">{l.variant.label} · {formatINR(l.variant.price)}</span></span>
                    <span className="flex items-center gap-1">
                      <button type="button" onClick={() => dec(l.sku)} className="grid h-7 w-7 place-items-center rounded-full bg-ivory/10 hover:bg-ivory/20" aria-label={`Remove one ${l.product.name}`}>{l.qty > 1 ? <Minus className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}</button>
                      <span className="w-5 text-center text-sm tabular-nums">{l.qty}</span>
                      <button type="button" onClick={() => add(l.product)} disabled={count >= size.slots} className="grid h-7 w-7 place-items-center rounded-full bg-ivory/10 hover:bg-ivory/20 disabled:opacity-40" aria-label={`Add one more ${l.product.name}`}><Plus className="h-3.5 w-3.5" /></button>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {!lines.length && <li className="rounded-xl border border-dashed border-ivory/25 p-6 text-center text-sm text-ivory/70">Tap products to fill your box.</li>}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-ivory/15 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ivory/75">Items total</dt><dd className="tabular-nums">{formatINR(subtotal)}</dd></div>
              <div className="flex justify-between text-gold"><dt>Box savings ({tier}%)</dt><dd className="tabular-nums">− {formatINR(savings)}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Box price</dt><dd className="tabular-nums">{formatINR(subtotal - savings)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-ivory/65">{count < 5 ? `Add ${5 - count} more for 5% off.` : count < 8 ? `Add ${8 - count} more for 10% off.` : 'Top tier unlocked!'}</p>
            <Button variant="gold" size="lg" className="mt-5 w-full" disabled={!count} onClick={checkout}><ShoppingBag className="h-4 w-4" />Add box to cart</Button>
          </div>
          <DemoNotice className="mt-4">Demo: box items are added to your cart individually. At the 10% tier we apply the NAMMA10 coupon automatically (minimum order ₹499); the 5% tier is illustrative.</DemoNotice>
        </aside>
      </div>
    </>
  )
}
