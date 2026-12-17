import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence, motion } from 'motion/react'
import { Banknote, Building2, CheckCircle2, CreditCard, Loader2, Lock, ShieldCheck, ShoppingBag, Smartphone, Truck, Zap } from 'lucide-react'
import { toast } from 'sonner'
import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import { BrandLoader, DemoNotice, EmptyState, Field } from '../../components/ui/Bits.jsx'
import { Modal } from '../../components/ui/Overlay.jsx'
import { CouponField, TotalsTable } from '../../components/cart/CartParts.jsx'
import OrderSummary from '../../components/checkout/OrderSummary.jsx'
import { useCart } from '../../hooks/useCart.js'
import { useHydrated } from '../../stores/hydration.js'
import { useAuthStore, useCurrentUser, DEMO_ACCOUNT_EMAIL } from '../../stores/authStore.js'
import { PAYMENT_METHODS, createPayment, confirmPayment } from '../../services/paymentService.js'
import { placeOrder, checkPincode } from '../../services/orderService.js'
import { track, EVENTS } from '../../utils/analytics.js'
import { cn, formatINR } from '../../utils/format.js'

const STATES = ['Tamil Nadu', 'Kerala', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Puducherry', 'Maharashtra', 'Delhi', 'Gujarat', 'West Bengal', 'Other']

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().transform((v) => v.replace(/[\s-]/g, '').replace(/^\+?91/, '')).refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a 10-digit Indian mobile number.'),
  line1: z.string().trim().min(4, 'Please enter your house / street.'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Please enter your city.'),
  state: z.string().min(2, 'Please choose your state.'),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code.'),
  delivery: z.enum(['standard', 'express']),
  payment: z.enum(['upi', 'card', 'netbanking', 'cod']),
  notes: z.string().max(240).optional(),
  saveAddress: z.boolean().optional(),
})

const PAY_ICONS = { upi: Smartphone, card: CreditCard, netbanking: Building2, cod: Banknote }

function Step({ n, title, children }) {
  return (
    <section aria-labelledby={`step-${n}`} className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-8">
      <h2 id={`step-${n}`} className="flex items-center gap-3 font-display text-2xl">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-deep font-sans text-sm text-ivory">{n}</span>{title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

/** Simulated payment gateway sheet — never asks for card numbers, UPI PINs or bank logins. */
function PaymentSheet({ open, method, amount, onDone, onClose }) {
  const [phase, setPhase] = useState('ready')
  const [fail, setFail] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => { if (open) { setPhase('ready'); setMsg('') } }, [open])
  const m = PAYMENT_METHODS.find((x) => x.id === method)
  const run = async () => {
    setPhase('processing')
    const intent = await createPayment({ amount, method })
    const res = await confirmPayment({ paymentId: intent.data.paymentId, method, simulateFailure: fail })
    if (res.error) { setPhase('failed'); setMsg(res.error.message); return }
    setPhase('success')
    setTimeout(() => onDone(res.data), 700)
  }
  return (
    <Modal open={open} onClose={phase === 'processing' || phase === 'success' ? () => {} : onClose} labelledBy="pay-title" size="sm">
      <div className="p-7 sm:p-9">
        <p className="eyebrow flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Demo payment gateway</p>
        <h2 id="pay-title" className="mt-2 font-display text-3xl">{m?.label}</h2>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-deep">{formatINR(amount)}</p>
        <DemoNotice className="mt-5">{m?.note} This is a simulation — no real payment is made.</DemoNotice>
        <AnimatePresence mode="wait">
          {phase === 'ready' && (
            <motion.div key="ready" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 space-y-4">
              <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="accent-[#34513B]" />Simulate a failed payment (for testing)</label>
              <Button size="lg" className="w-full" onClick={run}><Lock className="h-4 w-4" />{method === 'upi' ? 'Approve in demo UPI app' : method === 'card' ? 'Pay with demo card' : 'Continue to demo bank'}</Button>
            </motion.div>
          )}
          {phase === 'processing' && (
            <motion.div key="proc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 flex flex-col items-center gap-4 py-4 text-center" role="status">
              <Loader2 className="h-10 w-10 animate-spin text-forest" aria-hidden="true" />
              <p className="font-medium text-deep">{method === 'upi' ? 'Waiting for UPI approval…' : method === 'card' ? 'Verifying with demo bank…' : 'Talking to demo bank…'}</p>
              <p className="text-xs text-muted">Please don’t close this window.</p>
            </motion.div>
          )}
          {phase === 'success' && (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 flex flex-col items-center gap-3 py-4 text-center" role="status">
              <CheckCircle2 className="h-12 w-12 text-forest" aria-hidden="true" />
              <p className="font-display text-xl text-deep">Payment approved (demo)</p>
            </motion.div>
          )}
          {phase === 'failed' && (
            <motion.div key="fail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-4" role="alert">
              <p className="rounded-2xl bg-terracotta/15 px-4 py-3 text-sm text-terracotta-deep">{msg}</p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={onClose}>Change method</Button>
                <Button className="flex-1" onClick={() => { setFail(false); setPhase('ready') }}>Try again</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  )
}

export default function Checkout() {
  const hydrated = useHydrated()
  const user = useCurrentUser()
  const login = useAuthStore((s) => s.login)
  const saveAddress = useAuthStore((s) => s.saveAddress)
  const navigate = useNavigate()
  const defaultAddr = user?.addresses.find((a) => a.isDefault) || user?.addresses[0]
  const [addrId, setAddrId] = useState(null)
  const [paying, setPaying] = useState(false)
  const [pending, setPending] = useState(null)
  const [pinMsg, setPinMsg] = useState('')
  const [placing, setPlacing] = useState(false)

  const { register, handleSubmit, control, setValue, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', line1: '', line2: '', city: '', state: 'Tamil Nadu', pincode: '', delivery: 'standard', payment: 'upi', notes: '', saveAddress: true },
    mode: 'onTouched',
  })
  const delivery = useWatch({ control, name: 'delivery' })
  const payment = useWatch({ control, name: 'payment' })
  const pincode = useWatch({ control, name: 'pincode' })
  const { lines, totals, couponCode, settings } = useCart({ delivery, payment })

  // prefill from a signed-in demo account
  const fill = (u, a) => {
    reset((v) => ({ ...v, name: a?.name || u.name, email: u.email, phone: (a?.phone || u.phone || '').replace(/\s/g, ''), line1: a?.line1 || '', line2: a?.line2 || '', city: a?.city || '', state: a?.state || 'Tamil Nadu', pincode: a?.pincode || '' }))
    setAddrId(a?.id || null)
  }
  useEffect(() => { if (user) fill(user, defaultAddr) }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { track(EVENTS.BEGIN_CHECKOUT, { value: totals.total, currency: 'INR' }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!/^[1-9]\d{5}$/.test(pincode || '')) return setPinMsg('')
    let live = true
    checkPincode(pincode).then((r) => live && setPinMsg(r.data?.message || ''))
    return () => { live = false }
  }, [pincode])

  const stockIssue = lines.some((l) => l.stock < l.qty)
  const codAllowed = /^6[0-4]/.test(pincode || '') || !pincode
  const onSubmit = (data) => {
    if (stockIssue) return toast.error('Some items exceed available stock. Please update your cart.')
    if (data.payment === 'cod' && !codAllowed) return toast.error('Cash on delivery is available only for Tamil Nadu PIN codes in this demo.')
    setPending(data)
    if (data.payment === 'cod') finish(data, { status: 'pending (cash on delivery)', method: 'cod' })
    else setPaying(true)
  }

  const finish = async (data, pay) => {
    setPlacing(true)
    const address = { name: data.name, phone: data.phone, line1: data.line1, line2: data.line2, city: data.city, state: data.state, pincode: data.pincode }
    const res = await placeOrder({
      lines, totals, couponCode,
      customer: { name: data.name, email: data.email.toLowerCase(), phone: data.phone, userId: user?.id || null, guest: !user },
      address, delivery: data.delivery, payment: { method: data.payment, status: pay.status, ref: pay.paymentId || null }, notes: data.notes,
    })
    if (res.error) { toast.error(res.error.message); setPaying(false); setPlacing(false); return }
    if (user && data.saveAddress && !addrId) saveAddress({ label: 'Saved at checkout', ...address, isDefault: !user.addresses.length })
    setPaying(false)
    navigate(`/order-success/${res.data.id}`, { replace: true })
  }

  const memoLines = useMemo(() => lines, [lines])
  if (!hydrated || placing && !lines.length) return <BrandLoader label={placing ? 'Placing your order' : 'Loading checkout'} />
  if (!lines.length) {
    return (
      <div className="container-x py-16">
        <Seo title="Checkout" noindex />
        <EmptyState icon={ShoppingBag} title="Your cart is empty" body="Add a few things before checking out." action={<Button to="/shop">Shop now</Button>} />
      </div>
    )
  }

  const err = (k) => errors[k]?.message
  return (
    <>
      <Seo title="Checkout" noindex />
      <div className="container-x py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2"><Lock className="h-3.5 w-3.5" />Secure checkout (demo)</p>
            <h1 className="display-md mt-2">Checkout</h1>
          </div>
          <Link to="/cart" className="text-sm font-semibold text-deep underline underline-offset-4">Back to cart</Link>
        </div>
        <DemoNotice className="mt-6 max-w-3xl">This is a demonstration checkout. Orders are stored only in this browser, payments are simulated, and no card numbers, UPI PINs, bank logins or passwords are ever requested.</DemoNotice>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <Step n={1} title="Contact">
              {!user && (
                <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-cream px-4 py-3 text-sm">
                  <span className="text-ink/80">Checking out as a guest.</span>
                  <Link to="/login?redirect=/checkout" className="font-semibold text-deep underline underline-offset-4">Log in</Link>
                  <span className="text-muted">or</span>
                  <button type="button" className="font-semibold text-deep underline underline-offset-4" onClick={() => { const r = login(DEMO_ACCOUNT_EMAIL); if (r.ok) toast.success('Signed in to the demo account') }}>use the demo account</button>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={err('name')} required className="sm:col-span-2"><input className="field" autoComplete="name" {...register('name')} /></Field>
                <Field label="Email" error={err('email')} required><input type="email" className="field" autoComplete="email" {...register('email')} /></Field>
                <Field label="Mobile number" error={err('phone')} hint="10-digit Indian mobile" required><input type="tel" inputMode="tel" className="field" autoComplete="tel-national" {...register('phone')} /></Field>
              </div>
            </Step>

            <Step n={2} title="Delivery address">
              {user?.addresses.length > 0 && (
                <fieldset className="mb-6">
                  <legend className="mb-3 text-sm font-medium text-deep">Saved addresses</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {user.addresses.map((a) => (
                      <label key={a.id} className={cn('cursor-pointer rounded-2xl border p-4 text-sm transition', addrId === a.id ? 'border-deep bg-cream' : 'border-line hover:border-deep/40')}>
                        <input type="radio" name="saved-address" className="sr-only" checked={addrId === a.id} onChange={() => fill(user, a)} />
                        <span className="font-semibold text-deep">{a.label}</span>{a.isDefault && <span className="ml-2 text-xs text-forest">Default</span>}
                        <span className="mt-1 block text-muted">{a.line1}, {a.city} – {a.pincode}</span>
                      </label>
                    ))}
                    <button type="button" onClick={() => { setAddrId(null); ['line1', 'line2', 'city', 'pincode'].forEach((k) => setValue(k, '')) }} className={cn('rounded-2xl border border-dashed p-4 text-left text-sm font-medium', !addrId ? 'border-deep bg-cream' : 'border-line hover:border-deep/40')}>+ New address</button>
                  </div>
                </fieldset>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="House / flat, street" error={err('line1')} required className="sm:col-span-2"><input className="field" autoComplete="address-line1" {...register('line1')} /></Field>
                <Field label="Area / landmark" error={err('line2')} className="sm:col-span-2"><input className="field" autoComplete="address-line2" {...register('line2')} /></Field>
                <Field label="City / town" error={err('city')} required><input className="field" autoComplete="address-level2" {...register('city')} /></Field>
                <Field label="State" error={err('state')} required>
                  <select className="field" autoComplete="address-level1" {...register('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
                </Field>
                <Field label="PIN code" error={err('pincode')} hint={pinMsg || '6 digits, e.g. 638001'} required><input inputMode="numeric" maxLength={6} className="field" autoComplete="postal-code" {...register('pincode')} /></Field>
                {user && !addrId && <label className="flex items-center gap-2 self-end pb-3 text-sm text-muted"><input type="checkbox" className="accent-[#34513B]" {...register('saveAddress')} />Save this address to my account</label>}
              </div>
            </Step>

            <Step n={3} title="Delivery method">
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
                {[
                  { id: 'standard', icon: Truck, label: 'Standard delivery', sub: `2–5 days · ${totals.subtotal - totals.discount >= settings.freeShippingThreshold ? 'Free' : formatINR(settings.standardShippingFee)}` },
                  { id: 'express', icon: Zap, label: 'Express delivery', sub: `1–2 days · ${formatINR(settings.expressShippingFee)}` },
                ].map((d) => (
                  <label key={d.id} className={cn('flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition', delivery === d.id ? 'border-deep bg-cream' : 'border-line hover:border-deep/40')}>
                    <input type="radio" value={d.id} className="sr-only" {...register('delivery')} />
                    <d.icon className="h-5 w-5 text-forest" aria-hidden="true" />
                    <span><span className="block font-semibold text-deep">{d.label}</span><span className="text-sm text-muted">{d.sub} (demo)</span></span>
                  </label>
                ))}
              </div>
            </Step>

            <Step n={4} title="Payment">
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                {PAYMENT_METHODS.map((m) => {
                  const Icon = PAY_ICONS[m.id]
                  const disabled = m.id === 'cod' && !codAllowed
                  return (
                    <label key={m.id} className={cn('flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition', payment === m.id ? 'border-deep bg-cream' : 'border-line hover:border-deep/40', disabled && 'cursor-not-allowed opacity-50')}>
                      <input type="radio" value={m.id} disabled={disabled} className="sr-only" {...register('payment')} />
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                      <span><span className="block font-semibold text-deep">{m.label}{m.id === 'cod' && ` (+${formatINR(settings.codFee)})`}</span><span className="text-xs text-muted">{disabled ? 'COD only for Tamil Nadu PIN codes (demo rule).' : m.note}</span></span>
                    </label>
                  )
                })}
              </div>
              <div className="mt-5"><Field label="Order notes (optional)" error={err('notes')}><textarea rows={2} className="field py-3" {...register('notes')} /></Field></div>
            </Step>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Order summary">
            <div className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)]">
              <h2 className="font-display text-2xl">Your order</h2>
              <div className="mt-4 max-h-[300px] overflow-y-auto pr-1" data-lenis-prevent><OrderSummary items={memoLines} /></div>
              <div className="mt-5"><CouponField lines={lines} totals={totals} /></div>
              <div className="mt-5"><TotalsTable totals={totals} showCod /></div>
              {stockIssue && <p className="mt-4 text-sm text-terracotta-deep" role="alert">Some items exceed available stock — <Link to="/cart" className="underline">update your cart</Link>.</p>}
              <Button type="submit" size="lg" className="mt-6 w-full" loading={isSubmitting} disabled={stockIssue}>
                <Lock className="h-4 w-4" />{payment === 'cod' ? 'Place order' : `Pay ${formatINR(totals.total)}`}
              </Button>
              <p className="mt-3 text-center text-xs text-muted">By placing this demo order you agree to our <Link to="/terms-and-conditions" className="underline">terms</Link>.</p>
            </div>
          </aside>
        </form>
      </div>
      <PaymentSheet open={paying} method={payment} amount={totals.total} onClose={() => setPaying(false)} onDone={(pay) => finish(pending, pay)} />
    </>
  )
}
