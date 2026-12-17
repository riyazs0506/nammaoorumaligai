import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, IndianRupee, Package, ShoppingCart, TrendingUp } from 'lucide-react'
import { AdminHeader, Panel, Stat, Table, chartTheme as T } from '../../components/admin/AdminUI.jsx'
import { statusTone } from '../../utils/orders.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { useProductStore } from '../../stores/productStore.js'
import { STATUS_LABELS, ORDER_STATUSES } from '../../data/mockOrders.js'
import { cn, formatDate, formatINR } from '../../utils/format.js'

const DAY = 86400000
const inr = (v) => formatINR(v)

export default function Dashboard() {
  const orders = useOrderStore((s) => s.orders)
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const threshold = useProductStore((s) => s.settings.lowStockThreshold)

  const data = useMemo(() => {
    const live = orders.filter((o) => o.status !== 'cancelled')
    const revenue = live.reduce((s, o) => s + o.totals.total, 0)
    const end = Math.max(...orders.map((o) => new Date(o.createdAt).getTime()), Date.now())
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(end - (29 - i) * DAY)
      return { key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: 0, orders: 0 }
    })
    const idx = Object.fromEntries(days.map((d, i) => [d.key, i]))
    live.forEach((o) => { const i = idx[o.createdAt.slice(0, 10)]; if (i != null) { days[i].revenue += o.totals.total; days[i].orders++ } })
    const byStatus = [...ORDER_STATUSES, 'cancelled'].map((s) => ({ status: STATUS_LABELS[s], count: orders.filter((o) => o.status === s).length }))
    const catRev = {}
    const prodQty = {}
    live.forEach((o) => o.items.forEach((i) => {
      const p = products.find((x) => x.id === i.productId || x.slug === i.slug)
      const c = p?.category || 'combo'
      catRev[c] = (catRev[c] || 0) + i.price * i.qty
      prodQty[i.name] = (prodQty[i.name] || 0) + i.qty
    }))
    const byCategory = Object.entries(catRev).map(([slug, v]) => ({ name: categories.find((c) => c.slug === slug)?.name || 'Combo packs', revenue: v })).sort((a, b) => b.revenue - a.revenue)
    const top = Object.entries(prodQty).sort((a, b) => b[1] - a[1]).slice(0, 5)
    const low = products.flatMap((p) => p.variants.filter((v) => v.stock <= threshold).map((v) => ({ id: v.sku, product: p, variant: v }))).sort((a, b) => a.variant.stock - b.variant.stock)
    return { revenue, count: live.length, aov: live.length ? revenue / live.length : 0, days, byStatus, byCategory, top, low, last30: days.reduce((s, d) => s + d.revenue, 0) }
  }, [orders, products, categories, threshold])

  return (
    <div>
      <AdminHeader title="Dashboard" desc="Demo data — orders and stock are stored in this browser." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue (all time)" value={formatINR(data.revenue)} sub={`${formatINR(data.last30)} in the last 30 days`} icon={IndianRupee} />
        <Stat label="Orders" value={data.count} sub={`${orders.filter((o) => ['placed', 'confirmed', 'packed'].includes(o.status)).length} to fulfil`} icon={ShoppingCart} />
        <Stat label="Average order value" value={formatINR(data.aov)} icon={TrendingUp} />
        <Stat label="Low-stock variants" value={data.low.length} sub={`At or below ${threshold} units`} icon={AlertTriangle} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel title="Revenue · last 30 days">
          <div className="h-72" role="img" aria-label={`Daily revenue for the last 30 days, total ${formatINR(data.last30)}`}>
            <ResponsiveContainer>
              <BarChart data={data.days} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={T.grid} />
                <XAxis dataKey="label" tick={{ fill: T.axis, fontSize: 11 }} tickLine={false} axisLine={{ stroke: T.grid }} interval={4} />
                <YAxis tick={{ fill: T.axis, fontSize: 11 }} tickLine={false} axisLine={false} width={60} tickFormatter={inr} />
                <Tooltip contentStyle={T.tooltip} formatter={(v) => [inr(v), 'Revenue']} cursor={{ fill: T.markSoft }} />
                <Bar dataKey="revenue" fill={T.mark} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Orders by status">
          <div className="h-72" role="img" aria-label={data.byStatus.map((s) => `${s.status}: ${s.count}`).join(', ')}>
            <ResponsiveContainer>
              <BarChart data={data.byStatus} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }} barCategoryGap={6}>
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis type="category" dataKey="status" tick={{ fill: T.axis, fontSize: 12 }} tickLine={false} axisLine={false} width={104} />
                <Tooltip contentStyle={T.tooltip} cursor={{ fill: T.markSoft }} formatter={(v) => [v, 'Orders']} />
                <Bar dataKey="count" fill={T.mark} radius={[0, 4, 4, 0]} label={{ position: 'right', fill: T.axis, fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Panel title="Sales by category" action={<Link to="/admin/reports" className="text-xs font-semibold underline">Reports</Link>}>
          <div className="h-72" role="img" aria-label={data.byCategory.map((c) => `${c.name}: ${formatINR(c.revenue)}`).join(', ')}>
            <ResponsiveContainer>
              <BarChart data={data.byCategory} layout="vertical" margin={{ top: 0, right: 56, left: 8, bottom: 0 }} barCategoryGap={6}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" tick={{ fill: T.axis, fontSize: 12 }} tickLine={false} axisLine={false} width={150} />
                <Tooltip contentStyle={T.tooltip} cursor={{ fill: T.markSoft }} formatter={(v) => [inr(v), 'Revenue']} />
                <Bar dataKey="revenue" fill={T.mark} radius={[0, 4, 4, 0]} label={{ position: 'right', fill: T.axis, fontSize: 11, formatter: inr }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Low-stock alerts" action={<Link to="/admin/inventory" className="text-xs font-semibold underline">Inventory</Link>}>
          <ul className="max-h-72 divide-y divide-line overflow-y-auto">
            {data.low.length === 0 && <li className="py-6 text-center text-sm text-muted">All variants are well stocked.</li>}
            {data.low.map(({ id, product, variant }) => (
              <li key={id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span><span className="font-medium text-deep">{product.name}</span> <span className="text-muted">· {variant.label}</span></span>
                <span className={cn('flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', variant.stock === 0 ? 'bg-terracotta/20 text-terracotta-deep' : 'bg-gold-soft text-deep')}>
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />{variant.stock === 0 ? 'Out of stock' : `${variant.stock} left`}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-deep">Recent orders</h2><Link to="/admin/orders" className="text-xs font-semibold underline">All orders</Link></div>
          <Table
            caption="Recent orders"
            rows={[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)}
            columns={[
              { key: 'id', label: 'Order', render: (o) => <Link to={`/admin/orders/${o.id}`} className="font-mono font-semibold text-deep underline">{o.id}</Link> },
              { key: 'customer', label: 'Customer', render: (o) => o.customer.name },
              { key: 'date', label: 'Date', render: (o) => formatDate(o.createdAt) },
              { key: 'status', label: 'Status', render: (o) => <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', statusTone(o.status))}>{STATUS_LABELS[o.status]}</span> },
              { key: 'total', label: 'Total', align: 'right', render: (o) => formatINR(o.totals.total) },
            ]}
          />
        </div>
        <Panel title="Top products (units)">
          <ol className="space-y-3">
            {data.top.map(([name, qty], i) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-cream text-xs font-bold text-deep">{i + 1}</span>
                <span className="flex-1 text-deep">{name}</span>
                <span className="tabular-nums text-muted"><Package className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{qty}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  )
}
