import { useState } from 'react'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Picture from '../../components/ui/Picture.jsx'
import { Field } from '../../components/ui/Bits.jsx'
import { Modal } from '../../components/ui/Overlay.jsx'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { categoryPhoto } from '../../data/categories.js'

/** The seven collections are fixed by the business scope; admins edit copy and order. */
export default function Categories() {
  const categories = useProductStore((s) => s.categories)
  const products = useProductStore((s) => s.products)
  const upsert = useProductStore((s) => s.upsertCategory)
  const [edit, setEdit] = useState(null)
  return (
    <div>
      <AdminHeader title="Categories" desc="The seven collections are fixed by the store’s scope — edit their names, copy, SEO text and order." />
      <Table caption="Categories" rows={[...categories].sort((a, b) => a.order - b.order)} columns={[
        { key: 'name', label: 'Category', render: (c) => <span className="flex items-center gap-3"><span className="h-10 w-14 overflow-hidden rounded-lg bg-paper"><Picture base={categoryPhoto(c)} widths={[400]} sizes="56px" alt="" /></span><span><span className="block font-semibold text-deep">{c.name}</span><span className="text-xs text-muted">{c.nameTa}</span></span></span> },
        { key: 'slug', label: 'URL', render: (c) => <span className="font-mono text-xs">/categories/{c.slug}</span> },
        { key: 'count', label: 'Products', align: 'right', render: (c) => products.filter((p) => p.category === c.slug).length },
        { key: 'order', label: 'Order', align: 'right' },
        { key: 'edit', label: <span className="sr-only">Edit</span>, align: 'right', render: (c) => <Button size="sm" variant="outline" onClick={() => setEdit({ ...c })}><Pencil className="h-3.5 w-3.5" />Edit</Button> },
      ]} />
      <Modal open={!!edit} onClose={() => setEdit(null)} labelledBy="cat-edit">
        {edit && (
          <form className="grid gap-4 p-7 sm:p-9" onSubmit={(e) => { e.preventDefault(); upsert({ ...edit, order: Number(edit.order) || 1 }); toast.success('Category saved'); setEdit(null) }}>
            <h2 id="cat-edit" className="font-display text-2xl">Edit {edit.name}</h2>
            {[['name', 'Name'], ['nameTa', 'Tamil name'], ['tagline', 'Tagline'], ['seoTitle', 'SEO title'], ['order', 'Sort order']].map(([k, l]) => (
              <Field key={k} label={l}><input className="field" value={edit[k] ?? ''} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} required /></Field>
            ))}
            <Field label="Description"><textarea rows={3} className="field py-3" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
            <Field label="Meta description" hint={`${(edit.metaDescription || '').length}/160`}><textarea rows={2} className="field py-3" value={edit.metaDescription} onChange={(e) => setEdit({ ...edit, metaDescription: e.target.value })} /></Field>
            <Button type="submit">Save</Button>
          </form>
        )}
      </Modal>
    </div>
  )
}
