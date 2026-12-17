import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { AdminHeader, Panel, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { formatINR } from '../../utils/format.js'

const blank = { code: '', type: 'percent', value: 10, minOrder: 0, category: '', description: '', active: true }

export default function Coupons() {
  const coupons = useProductStore((s) => s.coupons)
  const categories = useProductStore((s) => s.categories)
  const upsert = useProductStore((s) => s.upsertCoupon)
  const del = useProductStore((s) => s.deleteCoupon)
  const [f, setF] = useState(blank)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (!/^[A-Z0-9]{3,16}$/i.test(f.code)) return toast.error('Code: 3–16 letters or numbers.')
    upsert({ ...f, value: Number(f.value) || 0, minOrder: Number(f.minOrder) || 0, category: f.category || undefined, description: f.description || `${f.type === 'percent' ? `${f.value}% off` : f.type === 'flat' ? `₹${f.value} off` : 'Free shipping'}${Number(f.minOrder) ? ` above ₹${f.minOrder}` : ''}` })
    toast.success(`Coupon ${f.code.toUpperCase()} saved`)
    setF(blank)
  }
  return (
    <div>
      <AdminHeader title="Coupons" desc="Coupons work at cart and checkout immediately." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Table caption="Coupons" rowKey="code" rows={coupons} columns={[
          { key: 'code', label: 'Code', render: (c) => <button type="button" className="font-mono font-semibold text-deep underline" onClick={() => setF({ ...blank, ...c, category: c.category || '' })}>{c.code}</button> },
          { key: 'description', label: 'Offer' },
          { key: 'min', label: 'Min order', align: 'right', render: (c) => (c.minOrder ? formatINR(c.minOrder) : '—') },
          { key: 'active', label: 'Active', render: (c) => <input type="checkbox" checked={c.active} onChange={(e) => upsert({ ...c, active: e.target.checked })} className="accent-[#34513B]" aria-label={`${c.code} active`} /> },
          { key: 'del', label: <span className="sr-only">Delete</span>, align: 'right', render: (c) => <button type="button" onClick={() => { del(c.code); toast(`${c.code} deleted`) }} className="grid h-8 w-8 place-items-center rounded-lg text-terracotta-deep hover:bg-cream" aria-label={`Delete ${c.code}`}><Trash2 className="h-4 w-4" /></button> },
        ]} />
        <Panel title="Add / edit coupon">
          <form onSubmit={save} className="grid gap-3">
            <Field label="Code"><input className="field font-mono uppercase" value={f.code} onChange={set('code')} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type"><select className="field" value={f.type} onChange={set('type')}><option value="percent">Percent</option><option value="flat">Flat ₹</option><option value="shipping">Free shipping</option></select></Field>
              <Field label="Value"><input type="number" min={0} className="field" value={f.value} onChange={set('value')} disabled={f.type === 'shipping'} /></Field>
            </div>
            <Field label="Minimum order ₹"><input type="number" min={0} className="field" value={f.minOrder} onChange={set('minOrder')} /></Field>
            <Field label="Limit to category"><select className="field" value={f.category} onChange={set('category')}><option value="">Whole order</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
            <Field label="Description (optional)"><input className="field" value={f.description} onChange={set('description')} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.active} onChange={set('active')} className="accent-[#34513B]" />Active</label>
            <Button type="submit">Save coupon</Button>
          </form>
        </Panel>
      </div>
    </div>
  )
}
