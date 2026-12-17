import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import Button from '../../components/ui/Button.jsx'
import Picture from '../../components/ui/Picture.jsx'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { cn, formatINR } from '../../utils/format.js'

export default function Products() {
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const updateProduct = useProductStore((s) => s.updateProduct)
  const deleteProduct = useProductStore((s) => s.deleteProduct)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const rows = products.filter((p) => (!cat || p.category === cat) && (!q || `${p.name} ${p.nameTa} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <AdminHeader title="Products" desc={`${products.length} products · changes appear on the storefront immediately`} actions={<Button to="/admin/products/add"><Plus className="h-4 w-4" />Add product</Button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-[240px] flex-1"><span className="sr-only">Search products</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or SKU" className="field h-10 pl-9" /></label>
        <label><span className="sr-only">Category</span><select value={cat} onChange={(e) => setCat(e.target.value)} className="field h-10 w-auto"><option value="">All categories</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
      </div>
      <Table
        caption="Products"
        rows={rows}
        columns={[
          { key: 'name', label: 'Product', render: (p) => (
            <span className="flex items-center gap-3">
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-paper"><Picture base={p.images[0]} widths={[400]} sizes="44px" alt="" /></span>
              <span><Link to={`/admin/products/edit/${p.id}`} className="font-semibold text-deep hover:underline">{p.name}</Link><span className="block text-xs text-muted">{p.nameTa}</span></span>
            </span>
          ) },
          { key: 'category', label: 'Category', render: (p) => categories.find((c) => c.slug === p.category)?.name || p.category },
          { key: 'variants', label: 'Variants', render: (p) => p.variants.map((v) => v.label).join(', ') },
          { key: 'price', label: 'From', align: 'right', render: (p) => formatINR(Math.min(...p.variants.map((v) => v.price))) },
          { key: 'stock', label: 'Stock', align: 'right', render: (p) => { const s = p.variants.reduce((n, v) => n + v.stock, 0); return <span className={cn(s === 0 && 'text-terracotta-deep')}>{s}</span> } },
          { key: 'featured', label: 'Featured', render: (p) => <input type="checkbox" checked={!!p.featured} onChange={(e) => updateProduct(p.id, { featured: e.target.checked })} aria-label={`Featured: ${p.name}`} className="accent-[#34513B]" /> },
          { key: 'actions', label: <span className="sr-only">Actions</span>, align: 'right', render: (p) => (
            <span className="inline-flex gap-1">
              <Link to={`/admin/products/edit/${p.id}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-cream" aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></Link>
              <button type="button" onClick={() => { if (window.confirm(`Delete ${p.name}? (Demo data — restore with “Reset demo data”.)`)) { deleteProduct(p.id); toast(`${p.name} deleted`) } }} className="grid h-8 w-8 place-items-center rounded-lg text-terracotta-deep hover:bg-cream" aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
            </span>
          ) },
        ]}
      />
    </div>
  )
}
