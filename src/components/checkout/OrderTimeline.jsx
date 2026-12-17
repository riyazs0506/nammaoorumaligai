import { motion } from 'motion/react'
import { Check, CircleX, ClipboardCheck, Home, Package, Truck } from 'lucide-react'
import { ORDER_STATUSES, STATUS_LABELS } from '../../data/mockOrders.js'
import { cn } from '../../utils/format.js'

const ICONS = { placed: ClipboardCheck, confirmed: Check, packed: Package, shipped: Truck, delivered: Home }
const fmt = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/** Placed → Confirmed → Packed → Shipped → Delivered progress, with timestamps. */
export default function OrderTimeline({ order, className }) {
  if (order.status === 'cancelled') {
    return (
      <p className={cn('flex items-center gap-2 rounded-2xl bg-terracotta/15 px-4 py-3 text-sm font-medium text-terracotta-deep', className)}>
        <CircleX className="h-5 w-5" aria-hidden="true" /> This order was cancelled.
      </p>
    )
  }
  const current = ORDER_STATUSES.indexOf(order.status)
  const at = (s) => order.history?.find((h) => h.status === s)?.at
  return (
    <ol className={cn('relative grid gap-6 sm:grid-cols-5 sm:gap-2', className)} aria-label="Order progress">
      <div className="absolute left-5 top-5 hidden h-0.5 w-[calc(100%-2.5rem)] bg-line sm:block" aria-hidden="true">
        <motion.div className="h-full bg-forest" initial={{ width: 0 }} animate={{ width: `${(current / (ORDER_STATUSES.length - 1)) * 100}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      {ORDER_STATUSES.map((s, i) => {
        const Icon = ICONS[s]
        const done = i <= current
        return (
          <li key={s} className="relative flex items-center gap-4 sm:flex-col sm:items-start sm:gap-3" aria-current={i === current ? 'step' : undefined}>
            <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 + i * 0.12 }} className={cn('relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2', done ? 'border-forest bg-forest text-ivory' : 'border-line bg-ivory text-muted')}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {i === current && i < ORDER_STATUSES.length - 1 && <span className="absolute inset-0 rounded-full border-2 border-forest" style={{ animation: 'pulse-ring 2s ease-out infinite' }} />}
            </motion.span>
            <span>
              <span className={cn('block text-sm font-semibold', done ? 'text-deep' : 'text-muted')}>{STATUS_LABELS[s]}</span>
              <span className="block text-xs text-muted">{at(s) ? fmt(at(s)) : done ? '—' : 'Pending'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
