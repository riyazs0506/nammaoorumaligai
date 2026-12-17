import { Link, useParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/Bits.jsx'
import OrderTimeline from '../../components/checkout/OrderTimeline.jsx'
import OrderSummary from '../../components/checkout/OrderSummary.jsx'
import { useCurrentUser } from '../../stores/authStore.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { STATUS_LABELS } from '../../data/mockOrders.js'
import { formatDate } from '../../utils/format.js'

export default function OrderDetail() {
  const { orderId } = useParams()
  const user = useCurrentUser()
  const order = useOrderStore((s) => s.orders.find((o) => o.id === orderId && o.customer.email === user.email))
  const { addMany, addCombo } = useAddToCart()
  if (!order) return <EmptyState title="Order not found" body="This order isn’t linked to your account." action={<Button to="/account/orders">My orders</Button>} />

  const reorder = () => {
    order.items.filter((i) => i.type === 'combo').forEach((i) => addCombo(i.comboId))
    addMany(order.items.filter((i) => i.type !== 'combo').map((i) => ({ sku: i.sku, qty: i.qty })))
  }
  const a = order.address
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to="/account/orders" className="text-sm text-muted underline underline-offset-4">← All orders</Link>
          <h2 className="mt-2 font-display text-3xl">Order <span className="font-mono">{order.id}</span></h2>
          <p className="text-sm text-muted">Placed {formatDate(order.createdAt)} · {STATUS_LABELS[order.status]}</p>
        </div>
        <Button onClick={reorder}><RotateCcw className="h-4 w-4" />Reorder</Button>
      </div>
      <section className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)] md:p-8" aria-label="Order progress"><OrderTimeline order={order} /></section>
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)]" aria-labelledby="items-title">
          <h3 id="items-title" className="font-display text-xl">Items</h3>
          <div className="mt-3"><OrderSummary items={order.items} totals={order.totals} /></div>
        </section>
        <section className="rounded-[1.8rem] bg-ivory p-6 text-sm shadow-[var(--shadow-inner-line)]" aria-labelledby="addr-title">
          <h3 id="addr-title" className="font-display text-xl">Delivery</h3>
          <address className="mt-3 not-italic leading-relaxed text-muted">{a.name}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</address>
          <h3 className="mt-6 font-display text-xl">Payment</h3>
          <p className="mt-2 text-muted">{order.payment.method.toUpperCase()} · {order.payment.status}</p>
        </section>
      </div>
    </div>
  )
}
