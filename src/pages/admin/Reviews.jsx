import { Check, Star, Trash2, X } from 'lucide-react'
import { DemoNotice } from '../../components/ui/Bits.jsx'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { cn } from '../../utils/format.js'

export default function Reviews() {
  const reviews = useProductStore((s) => s.reviews)
  const products = useProductStore((s) => s.products)
  const setStatus = useProductStore((s) => s.setReviewStatus)
  const del = useProductStore((s) => s.deleteReview)
  return (
    <div>
      <AdminHeader title="Reviews" desc="Moderate reviews. Approved reviews appear on product pages." />
      <DemoNotice className="mb-4">All reviews here are sample content written for the demo and are labelled as such on the storefront. They are never added to structured data.</DemoNotice>
      <Table caption="Reviews" rows={reviews} columns={[
        { key: 'product', label: 'Product', render: (r) => products.find((p) => p.id === r.productId)?.name || '—' },
        { key: 'stars', label: 'Rating', render: (r) => <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />{r.stars}/5</span> },
        { key: 'text', label: 'Review', className: 'max-w-sm', render: (r) => <><span className="block">{r.text}</span><span className="text-xs text-muted">{r.name} · {r.date}</span></> },
        { key: 'status', label: 'Status', render: (r) => <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', r.status === 'approved' ? 'bg-sage-soft' : r.status === 'rejected' ? 'bg-terracotta/20 text-terracotta-deep' : 'bg-gold-soft')}>{r.status}</span> },
        { key: 'actions', label: <span className="sr-only">Actions</span>, align: 'right', render: (r) => (
          <span className="inline-flex gap-1">
            <button type="button" onClick={() => setStatus(r.id, 'approved')} className="grid h-8 w-8 place-items-center rounded-lg text-forest hover:bg-cream" aria-label="Approve"><Check className="h-4 w-4" /></button>
            <button type="button" onClick={() => setStatus(r.id, 'rejected')} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-cream" aria-label="Reject"><X className="h-4 w-4" /></button>
            <button type="button" onClick={() => del(r.id)} className="grid h-8 w-8 place-items-center rounded-lg text-terracotta-deep hover:bg-cream" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
          </span>
        ) },
      ]} />
    </div>
  )
}
