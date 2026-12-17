import { Link, useParams } from 'react-router-dom'
import { AdminHeader, Panel } from '../../components/admin/AdminUI.jsx'
import OrderTimeline from '../../components/checkout/OrderTimeline.jsx'
import OrderSummary from '../../components/checkout/OrderSummary.jsx'
import { StatusSelect } from './Orders.jsx'
import { useOrderStore } from '../../stores/orderStore.js'
import { formatDate } from '../../utils/format.js'

export default function OrderDetail() {
  const { id } = useParams()
  const order = useOrderStore((s) => s.orders.find((o) => o.id === id))
  if (!order) return <p className="text-muted">Order not found. <Link to="/admin/orders" className="underline">Back to orders</Link></p>
  const a = order.address
  return (
    <div>
      <Link to="/admin/orders" className="text-sm text-muted underline">← Orders</Link>
      <AdminHeader title={`Order ${order.id}`} desc={`Placed ${formatDate(order.createdAt)}${order.seeded ? ' · seeded demo order' : ''}`} actions={<StatusSelect order={order} />} />
      <Panel title="Progress"><OrderTimeline order={order} /></Panel>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Items"><OrderSummary items={order.items} totals={order.totals} /></Panel>
        <div className="space-y-6">
          <Panel title="Customer">
            <p className="font-semibold text-deep">{order.customer.name}</p>
            <p className="text-sm text-muted">{order.customer.email}<br />{order.customer.phone}{order.customer.guest && <><br />Guest checkout</>}</p>
          </Panel>
          <Panel title="Shipping"><address className="text-sm not-italic leading-relaxed text-muted">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} – {a.pincode}</address><p className="mt-2 text-sm text-muted">{order.delivery === 'express' ? 'Express' : 'Standard'} delivery</p></Panel>
          <Panel title="Payment"><p className="text-sm text-muted">{order.payment.method.toUpperCase()} · {order.payment.status}{order.couponCode && <><br />Coupon {order.couponCode}</>}</p></Panel>
        </div>
      </div>
    </div>
  )
}
