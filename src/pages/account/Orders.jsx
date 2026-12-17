import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/Bits.jsx'
import { useCurrentUser } from '../../stores/authStore.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { STATUS_LABELS } from '../../data/mockOrders.js'
import { cn, formatDate, formatINR } from '../../utils/format.js'
import { statusTone } from '../../utils/orders.js'


export default function Orders() {
  const user = useCurrentUser()
  const orders = useOrderStore((s) => s.orders).filter((o) => o.customer.email === user.email)
  if (!orders.length) return <EmptyState icon={Package} title="No orders yet" body="Your orders will appear here." action={<Button to="/shop">Start shopping</Button>} />
  return (
    <div>
      <h2 className="font-display text-2xl">My orders</h2>
      <ul className="mt-6 space-y-3">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/account/orders/${o.id}`} className="flex flex-wrap items-center gap-4 rounded-2xl bg-ivory p-5 shadow-[var(--shadow-inner-line)] transition hover:shadow-soft">
              <span className="flex -space-x-3">
                {o.items.slice(0, 3).map((i) => <img key={i.key} src={`${i.image}-400.webp`} alt="" width="48" height="48" loading="lazy" className="h-12 w-12 rounded-full border-2 border-ivory bg-paper object-cover" />)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-sm font-semibold text-deep">{o.id}</span>
                <span className="text-sm text-muted">{formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} items</span>
              </span>
              <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', statusTone(o.status))}>{STATUS_LABELS[o.status]}</span>
              <span className="w-20 text-right font-semibold tabular-nums">{formatINR(o.totals.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
