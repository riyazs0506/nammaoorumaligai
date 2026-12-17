import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { CheckCircle2, PackageSearch } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import { BrandLoader, DemoNotice, EmptyState } from '../../components/ui/Bits.jsx'
import OrderTimeline from '../../components/checkout/OrderTimeline.jsx'
import OrderSummary from '../../components/checkout/OrderSummary.jsx'
import { useOrderStore } from '../../stores/orderStore.js'
import { useHydrated } from '../../stores/hydration.js'
import { formatDate } from '../../utils/format.js'

const GRAINS = Array.from({ length: 26 }, (_, i) => ({ x: (i * 37) % 100, d: (i % 7) * 0.08, c: ['#D8A638', '#34513B', '#B66A50', '#E7B43E'][i % 4], r: (i * 47) % 360 }))

export default function OrderSuccess() {
  const { orderId } = useParams()
  const hydrated = useHydrated()
  const order = useOrderStore((s) => s.orders.find((o) => o.id === orderId))

  if (!hydrated) return <BrandLoader />
  if (!order) {
    return (
      <div className="container-x py-16">
        <Seo title="Order not found" noindex />
        <EmptyState icon={PackageSearch} title="Order not found" body="We couldn’t find this order in this browser. Demo orders are stored locally." action={<Button to="/track-order">Track an order</Button>} />
      </div>
    )
  }
  const { address: a } = order
  return (
    <>
      <Seo title={`Order ${order.id} confirmed`} noindex />
      <section className="relative overflow-hidden bg-[#F3DFA0] py-16 md:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {GRAINS.map((g, i) => (
            <motion.span key={i} className="absolute top-0 block h-2.5 w-4 rounded-full" style={{ left: `${g.x}%`, background: g.c, rotate: g.r }} initial={{ y: -40, opacity: 0 }} animate={{ y: 420, opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, delay: g.d, ease: 'easeIn' }} />
          ))}
        </div>
        <div className="container-x relative text-center">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest text-ivory">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </motion.div>
          <p className="eyebrow mt-6">Nandri, {order.customer.name.split(' ')[0]}!</p>
          <h1 className="display-lg mt-2">Your order is placed</h1>
          <p className="tamil mt-1 text-lg text-earth" lang="ta">உங்கள் ஆர்டர் பதிவு செய்யப்பட்டது</p>
          <p className="mt-4 text-lg">Order ID <strong className="font-mono">{order.id}</strong> · {formatDate(order.createdAt)}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to={`/track-order?id=${order.id}`}>Track this order</Button>
            <Button to="/shop" variant="light">Continue shopping</Button>
          </div>
        </div>
      </section>
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <section aria-labelledby="progress-title" className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-8">
            <h2 id="progress-title" className="font-display text-2xl">Order progress</h2>
            <OrderTimeline order={order} className="mt-8" />
          </section>
          <section aria-labelledby="ship-title" className="grid gap-6 rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] sm:grid-cols-2 md:p-8">
            <div>
              <h2 id="ship-title" className="font-display text-xl">Delivering to</h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-muted">{a.name}<br />{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</address>
            </div>
            <div>
              <h2 className="font-display text-xl">Payment & delivery</h2>
              <p className="mt-3 text-sm text-muted">{order.payment.method.toUpperCase()} · {order.payment.status}<br />{order.delivery === 'express' ? 'Express (1–2 days)' : 'Standard (2–5 days)'}<br />Confirmation email: {order.customer.email} (not actually sent)</p>
            </div>
          </section>
          <DemoNotice>This order exists only in your browser. Nothing will be shipped and no payment was taken. Admins can move its status from the demo dashboard.</DemoNotice>
        </div>
        <aside className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] lg:self-start" aria-label="Order summary">
          <h2 className="font-display text-2xl">Summary</h2>
          <div className="mt-4"><OrderSummary items={order.items} totals={order.totals} /></div>
        </aside>
      </div>
    </>
  )
}
