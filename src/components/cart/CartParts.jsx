import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Tag, Trash2, Truck, X } from 'lucide-react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import Picture from '../ui/Picture.jsx'
import Button from '../ui/Button.jsx'
import { QuantityStepper } from '../ui/Bits.jsx'
import { useCartStore } from '../../stores/cartStore.js'
import { useProductStore } from '../../stores/productStore.js'
import { validateCoupon } from '../../utils/pricing.js'
import { useT } from '../../hooks/useT.js'
import { cn, formatINR } from '../../utils/format.js'

export function CartLine({ line, compact, onNavigate }) {
  const setQty = useCartStore((s) => s.setQty)
  const remove = useCartStore((s) => s.remove)
  const { lang } = useT()
  return (
    <motion.li layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3 }} className="flex gap-4 py-5">
      <Link to={line.to} onClick={onNavigate} className={cn('shrink-0 overflow-hidden rounded-2xl bg-paper', compact ? 'h-20 w-20' : 'h-24 w-24 sm:h-28 sm:w-28')}>
        <Picture base={line.image} alt="" widths={[400]} sizes="112px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={line.to} onClick={onNavigate} className="font-display text-lg leading-tight text-deep hover:underline underline-offset-4">
              {lang === 'ta' ? line.nameTa : line.name}
            </Link>
            <p className="text-sm text-muted">{line.variant}{line.type === 'combo' && ' · combo pack'}</p>
          </div>
          <button type="button" onClick={() => { remove(line.key); toast(`${line.name} removed from cart`) }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-terracotta-deep" aria-label={`Remove ${line.name} from cart`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <QuantityStepper size="sm" value={line.qty} min={1} max={Math.max(line.qty, line.stock)} label={`${line.name} quantity`} onChange={(n) => { const r = setQty(line.key, n); if (r && !r.ok && r.message) toast.error(r.message) }} />
          <div className="text-right">
            <p className="font-semibold tabular-nums text-deep">{formatINR(line.price * line.qty)}</p>
            {line.qty > 1 && <p className="text-xs text-muted tabular-nums">{formatINR(line.price)} each</p>}
          </div>
        </div>
        {line.stock < line.qty && <p className="mt-2 text-xs text-terracotta-deep">Only {line.stock} available now — please reduce the quantity.</p>}
      </div>
    </motion.li>
  )
}

export function CouponField({ lines, totals }) {
  const { t } = useT()
  const couponCode = useCartStore((s) => s.couponCode)
  const setCoupon = useCartStore((s) => s.setCoupon)
  const coupons = useProductStore((s) => s.coupons)
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')

  // A plain group, not a <form>: on checkout this sits inside the order form.
  const apply = (e) => {
    e?.preventDefault()
    const c = coupons.find((x) => x.code === code.trim().toUpperCase())
    if (!c) return setErr('That coupon code is not valid.')
    const v = validateCoupon(c, lines, totals.subtotal)
    if (!v.ok) return setErr(v.reason)
    setErr('')
    setCoupon(c.code)
    setCode('')
    toast.success(`Coupon ${c.code} applied — ${c.description}`)
  }

  if (couponCode) {
    return (
      <div className="flex items-center justify-between rounded-2xl bg-sage-soft px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-2 font-medium text-deep"><Tag className="h-4 w-4" />{couponCode}{totals.couponError && <span className="font-normal text-terracotta-deep"> — {totals.couponError}</span>}</span>
        <button type="button" onClick={() => setCoupon(null)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-ivory" aria-label={`Remove coupon ${couponCode}`}><X className="h-4 w-4" /></button>
      </div>
    )
  }
  return (
    <div role="group" aria-label={t('cart.coupon')}>
      <label htmlFor="coupon" className="sr-only">{t('cart.coupon')}</label>
      <div className="flex gap-2">
        <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply(e)} placeholder={`${t('cart.coupon')} (try NAMMA10)`} className="field h-11 flex-1 uppercase placeholder:normal-case" aria-invalid={err ? 'true' : undefined} aria-describedby={err ? 'coupon-err' : 'coupon-hint'} />
        <Button type="button" onClick={apply} variant="outline" className="h-11">{t('common.apply')}</Button>
      </div>
      {err ? <p id="coupon-err" role="alert" className="mt-2 text-sm text-terracotta-deep">{err}</p> : <p id="coupon-hint" className="mt-2 text-xs text-muted">Demo coupons: NAMMA10 · WELCOME100 · ERODE15 · FREESHIP</p>}
    </div>
  )
}

export function FreeShippingMeter({ totals, settings }) {
  const { t } = useT()
  const pct = Math.min(100, ((totals.subtotal - totals.discount) / settings.freeShippingThreshold) * 100)
  return (
    <div className="rounded-2xl bg-cream px-4 py-3">
      <p className="flex items-center gap-2 text-sm text-deep">
        <Truck className="h-4 w-4 text-forest" aria-hidden="true" />
        {totals.toFreeShipping > 0 ? t('cart.toFree', { amount: formatINR(totals.toFreeShipping) }) : t('cart.freeUnlocked')}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Progress to free shipping">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-gold to-forest" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
      </div>
    </div>
  )
}

export function TotalsTable({ totals, showCod }) {
  const { t } = useT()
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between"><dt className="text-muted">{t('common.subtotal')} ({totals.itemCount} items)</dt><dd className="tabular-nums">{formatINR(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="flex justify-between text-forest"><dt>{t('common.discount')}</dt><dd className="tabular-nums">− {formatINR(totals.discount)}</dd></div>}
      <div className="flex justify-between"><dt className="text-muted">{t('common.shipping')} <span className="text-xs">(demo rules)</span></dt><dd className="tabular-nums">{totals.shipping === 0 ? t('common.free') : formatINR(totals.shipping)}</dd></div>
      {showCod && totals.codFee > 0 && <div className="flex justify-between"><dt className="text-muted">Cash on delivery fee</dt><dd className="tabular-nums">{formatINR(totals.codFee)}</dd></div>}
      <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-deep"><dt>{t('common.total')}</dt><dd className="tabular-nums">{formatINR(totals.total)}</dd></div>
      {totals.savings > 0 && <p className="text-right text-xs text-forest">You save {formatINR(totals.savings)} on this order</p>}
    </dl>
  )
}
