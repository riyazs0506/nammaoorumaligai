import { useState } from 'react'
import { toast } from 'sonner'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { cn, formatINR } from '../../utils/format.js'

function StockInput({ product, variant }) {
  const setVariantStock = useProductStore((s) => s.setVariantStock)
  const [v, setV] = useState(variant.stock)
  const commit = () => { if (Number(v) !== variant.stock) { setVariantStock(product.id, variant.sku, v); toast.success(`${product.name} ${variant.label}: stock ${Math.max(0, Number(v) || 0)}`) } }
  return <input type="number" min={0} value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className="field h-9 w-24 text-right" aria-label={`Stock for ${product.name} ${variant.label}`} />
}

export default function Inventory() {
  const products = useProductStore((s) => s.products)
  const threshold = useProductStore((s) => s.settings.lowStockThreshold)
  const [filter, setFilter] = useState('all')
  const rows = products.flatMap((p) => p.variants.map((v) => ({ id: v.sku, product: p, variant: v })))
    .filter((r) => filter === 'all' || (filter === 'low' ? r.variant.stock > 0 && r.variant.stock <= threshold : r.variant.stock === 0))
  return (
    <div>
      <AdminHeader title="Inventory & variants" desc="Edit stock per variant. Press Enter or leave the field to save." />
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Stock filter">
        {[['all', 'All'], ['low', `Low (≤ ${threshold})`], ['out', 'Out of stock']].map(([k, l]) => <button key={k} role="tab" aria-selected={filter === k} type="button" onClick={() => setFilter(k)} className={cn('rounded-full border px-4 py-1.5 text-sm', filter === k ? 'border-deep bg-deep text-ivory' : 'border-line bg-ivory')}>{l}</button>)}
      </div>
      <Table caption="Inventory" rows={rows} columns={[
        { key: 'sku', label: 'SKU', render: (r) => <span className="font-mono text-xs">{r.variant.sku}</span> },
        { key: 'product', label: 'Product', render: (r) => <span className="font-medium text-deep">{r.product.name}</span> },
        { key: 'variant', label: 'Variant', render: (r) => r.variant.label },
        { key: 'price', label: 'Price', align: 'right', render: (r) => formatINR(r.variant.price) },
        { key: 'status', label: 'Status', render: (r) => <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', r.variant.stock === 0 ? 'bg-terracotta/20 text-terracotta-deep' : r.variant.stock <= threshold ? 'bg-gold-soft text-deep' : 'bg-sage-soft text-deep')}>{r.variant.stock === 0 ? 'Out' : r.variant.stock <= threshold ? 'Low' : 'In stock'}</span> },
        { key: 'stock', label: 'Stock', align: 'right', render: (r) => <StockInput key={r.variant.stock} product={r.product} variant={r.variant} /> },
      ]} />
    </div>
  )
}
