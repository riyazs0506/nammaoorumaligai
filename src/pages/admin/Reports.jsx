import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { AdminHeader, Panel, Stat, Table, chartTheme as T } from '../../components/admin/AdminUI.jsx'
import { useOrderStore } from '../../stores/orderStore.js'
import { useProductStore } from '../../stores/productStore.js'
import { cn, formatINR } from '../../utils/format.js'

const RANGES = [[7, '7 days'], [30, '30 days'], [90, '90 days']]
const DAY = 86400000

function downloadCsv(name, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const orders = useOrderStore((s) => s.orders)
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const [range, setRange] = useState(30)

  const r = useMemo(() => {
    const end = Math.max(...orders.map((o) => new Date(o.createdAt).getTime()), Date.now())
    const start = end - range * DAY
    const live = orders.filter((o) => o.status !== 'cancelled' && new Date(o.createdAt).getTime() >= start)
    const bucket = range > 30 ? 7 : 1
    const n = Math.ceil(range / bucket)
    const series = Array.from({ length: n }, (_, i) => {
      const d = new Date(start + i * bucket * DAY)
      return { label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: 0 }
    })
    live.forEach((o) => { const i = Math.min(n - 1, Math.floor((new Date(o.createdAt).getTime() - start) / (bucket * DAY))); series[i].revenue += o.totals.total })
    const byProduct = {}
    const byCat = {}
    const byPay = {}
    live.forEach((o) => {
      byPay[o.payment.method] = (byPay[o.payment.method] || 0) + 1
      o.items.forEach((i) => {
        const p = products.find((x) => x.slug === i.slug)
        const k = i.name
        byProduct[k] = byProduct[k] || { id: k, name: k, units: 0, revenue: 0 }
        byProduct[k].units += i.qty
        byProduct[k].revenue += i.price * i.qty
        const c = categories.find((x) => x.slug === p?.category)?.name || 'Combo packs'
        byCat[c] = (byCat[c] || 0) + i.price * i.qty
      })
    })
    const revenue = live.reduce((s, o) => s + o.totals.total, 0)
    return {
      revenue, count: live.length, aov: live.length ? revenue / live.length : 0, bucket, series,
      products: Object.values(byProduct).sort((a, b) => b.revenue - a.revenue),
      categories: Object.entries(byCat).map(([name, revenue]) => ({ id: name, name, revenue, share: revenue / (revenue ? Object.values(byCat).reduce((a, b) => a + b, 0) : 1) })).sort((a, b) => b.revenue - a.revenue),
      payments: Object.entries(byPay).map(([m, c]) => ({ id: m, method: m.toUpperCase(), orders: c, share: c / live.length })).sort((a, b) => b.orders - a.orders),
    }
  }, [orders, products, categories, range])

  return (
    <div>
      <AdminHeader
        title="Reports"
        desc="Demo sales reports — cancelled orders are excluded."
        actions={<Button variant="outline" onClick={() => downloadCsv(`sales-by-product-${range}d.csv`, [['Product', 'Units', 'Revenue (INR)'], ...r.products.map((p) => [p.name, p.units, p.revenue])])}><Download className="h-4 w-4" />Export CSV</Button>}
      />
      <div className="mb-6 flex gap-2" role="tablist" aria-label="Date range">
        {RANGES.map(([d, l]) => <button key={d} role="tab" type="button" aria-selected={range === d} onClick={() => setRange(d)} className={cn('rounded-full border px-4 py-1.5 text-sm', range === d ? 'border-deep bg-deep text-ivory' : 'border-line bg-ivory')}>Last {l}</button>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue" value={formatINR(r.revenue)} />
        <Stat label="Orders" value={r.count} />
        <Stat label="Average order value" value={formatINR(r.aov)} />
      </div>
      <Panel title={`Revenue per ${r.bucket === 7 ? 'week' : 'day'}`} className="mt-6">
        <div className="h-72" role="img" aria-label={`Revenue per ${r.bucket === 7 ? 'week' : 'day'}, total ${formatINR(r.revenue)}`}>
          <ResponsiveContainer>
            <BarChart data={r.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke={T.grid} />
              <XAxis dataKey="label" tick={{ fill: T.axis, fontSize: 11 }} tickLine={false} axisLine={{ stroke: T.grid }} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={{ fill: T.axis, fontSize: 11 }} tickLine={false} axisLine={false} width={60} tickFormatter={(v) => formatINR(v)} />
              <Tooltip contentStyle={T.tooltip} cursor={{ fill: T.markSoft }} formatter={(v) => [formatINR(v), 'Revenue']} />
              <Bar dataKey="revenue" fill={T.mark} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-deep">Sales by category</h2>
          <Table caption="Sales by category" rows={r.categories} columns={[
            { key: 'name', label: 'Category' },
            { key: 'share', label: 'Share', render: (c) => <span className="flex items-center gap-2"><span className="h-1.5 w-24 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-forest" style={{ width: `${c.share * 100}%` }} /></span><span className="text-xs tabular-nums text-muted">{Math.round(c.share * 100)}%</span></span> },
            { key: 'revenue', label: 'Revenue', align: 'right', render: (c) => formatINR(c.revenue) },
          ]} />
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-deep">Payment methods</h2>
          <Table caption="Payment methods" rows={r.payments} columns={[
            { key: 'method', label: 'Method' },
            { key: 'orders', label: 'Orders', align: 'right' },
            { key: 'share', label: 'Share', align: 'right', render: (p) => `${Math.round(p.share * 100)}%` },
          ]} />
        </div>
      </div>
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-deep">Sales by product</h2>
      <Table caption="Sales by product" rows={r.products} columns={[
        { key: 'name', label: 'Product' },
        { key: 'units', label: 'Units', align: 'right' },
        { key: 'revenue', label: 'Revenue', align: 'right', render: (p) => formatINR(p.revenue) },
      ]} />
    </div>
  )
}
