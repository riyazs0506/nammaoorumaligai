import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useOrderStore } from '../../stores/orderStore.js'
import { ORDER_STATUSES, STATUS_LABELS } from '../../data/mockOrders.js'
import { statusTone } from '../../utils/orders.js'
import { cn, formatDate, formatINR } from '../../utils/format.js'

export function StatusSelect({ order }) {
  const updateStatus = useOrderStore((s) => s.updateStatus)
  return (
    <select value={order.status} onChange={(e) => { updateStatus(order.id, e.target.value); toast.success(`${order.id} → ${STATUS_LABELS[e.target.value]}`) }} className={cn('h-8 rounded-full border-0 px-3 text-xs font-semibold', statusTone(order.status))} aria-label={`Status for ${order.id}`}>
      {[...ORDER_STATUSES, 'cancelled'].map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
    </select>
  )
}

export default function Orders() {
  const orders = useOrderStore((s) => s.orders)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const rows = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((o) => (!status || o.status === status) && (!q || `${o.id} ${o.customer.name} ${o.customer.email}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <AdminHeader title="Orders" desc={`${orders.length} orders · change status inline; customers see it on Track Order`} />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-[240px] flex-1"><span className="sr-only">Search orders</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order ID, name or email" className="field h-10 pl-9" /></label>
        <label><span className="sr-only">Status</span><select value={status} onChange={(e) => setStatus(e.target.value)} className="field h-10 w-auto"><option value="">All statuses</option>{[...ORDER_STATUSES, 'cancelled'].map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label>
      </div>
      <Table caption="Orders" rows={rows} columns={[
        { key: 'id', label: 'Order', render: (o) => <Link to={`/admin/orders/${o.id}`} className="font-mono font-semibold text-deep underline">{o.id}</Link> },
        { key: 'date', label: 'Date', render: (o) => formatDate(o.createdAt) },
        { key: 'customer', label: 'Customer', render: (o) => <><span className="block text-deep">{o.customer.name}</span><span className="text-xs text-muted">{o.address.city}</span></> },
        { key: 'items', label: 'Items', align: 'right', render: (o) => o.items.reduce((n, i) => n + i.qty, 0) },
        { key: 'pay', label: 'Payment', render: (o) => o.payment.method.toUpperCase() },
        { key: 'total', label: 'Total', align: 'right', render: (o) => formatINR(o.totals.total) },
        { key: 'status', label: 'Status', render: (o) => <StatusSelect order={o} /> },
      ]} />
    </div>
  )
}
