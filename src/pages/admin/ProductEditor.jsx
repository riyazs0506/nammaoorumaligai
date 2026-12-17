import { useNavigate, useParams } from 'react-router-dom'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import Button from '../../components/ui/Button.jsx'
import Picture from '../../components/ui/Picture.jsx'
import { DemoNotice, Field } from '../../components/ui/Bits.jsx'
import { AdminHeader, Panel } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { productImageBase } from '../../data/products.js'
import { slugify } from '../../utils/format.js'

const num = z.coerce.number()
const schema = z.object({
  name: z.string().trim().min(2, 'Required'),
  nameTa: z.string().trim().min(1, 'Required'),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers and dashes only'),
  category: z.string().min(1, 'Choose a category'),
  short: z.string().trim().min(10, 'At least 10 characters'),
  description: z.string().trim().min(20, 'At least 20 characters'),
  ingredients: z.string().trim().min(3, 'Required'),
  usage: z.string().trim().min(3, 'Required'),
  storage: z.string().trim().min(3, 'Required'),
  tags: z.string().optional(),
  imageFrom: z.string().min(1, 'Choose artwork'),
  useType: z.enum(['', 'cooking', 'external']).optional(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  variants: z.array(z.object({
    sku: z.string().trim().min(3, 'SKU'),
    label: z.string().trim().min(1, 'Label'),
    size: num.positive('> 0'),
    unit: z.enum(['g', 'ml']),
    price: num.positive('> 0'),
    mrp: num.positive('> 0'),
    stock: num.int().min(0, '≥ 0'),
  }).refine((v) => v.mrp >= v.price, { path: ['mrp'], message: 'MRP ≥ price' })).min(1, 'Add at least one variant'),
})

export default function ProductEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const addProduct = useProductStore((s) => s.addProduct)
  const updateProduct = useProductStore((s) => s.updateProduct)
  const editing = id ? products.find((p) => p.id === id) : null

  const { register, control, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? { ...editing, tags: (editing.tags || []).join(', '), imageFrom: editing.slug, useType: editing.useType || '' }
      : { name: '', nameTa: '', slug: '', category: categories[0]?.slug, short: '', description: '', ingredients: '', usage: '', storage: '', tags: '', imageFrom: products[0]?.slug, useType: '', featured: false, bestseller: false, variants: [{ sku: '', label: '500 g', size: 500, unit: 'g', price: 0, mrp: 0, stock: 0 }] },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })
  const imageFrom = watch('imageFrom')
  const art = products.find((p) => p.slug === imageFrom)

  if (id && !editing) return <p className="text-muted">Product not found. It may have been deleted.</p>

  const onSubmit = (d) => {
    if (products.some((p) => p.slug === d.slug && p.id !== editing?.id)) return toast.error('Another product already uses this slug.')
    const skus = products.filter((p) => p.id !== editing?.id).flatMap((p) => p.variants.map((v) => v.sku))
    const dup = d.variants.find((v) => skus.includes(v.sku))
    if (dup) return toast.error(`SKU ${dup.sku} already exists.`)
    const src = products.find((p) => p.slug === d.imageFrom)
    const best = d.variants.reduce((m, v) => Math.max(m, v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0), 0)
    // New products reuse existing artwork (no uploads in the demo) so no image is ever broken.
    const patch = {
      ...d, tags: (d.tags || '').split(',').map((t) => t.trim()).filter(Boolean), useType: d.useType || undefined, discount: best,
      images: src ? src.images : [productImageBase('toor-dal')], pack: src?.pack, visual: src?.visual,
      imageAlt: `${d.name} (${d.nameTa}) — Namma Ooru Maligai pack`, seoTitle: `${d.name} Online | ${d.nameTa}`,
      metaDescription: `Buy ${d.name} (${d.nameTa}) online at Namma Ooru Maligai. ${d.short}`,
    }
    if (editing) { updateProduct(editing.id, patch); toast.success('Product updated') }
    else { addProduct({ ...patch, origin: 'Tamil Nadu, India (illustrative demo sourcing)', popularity: 40, related: [], keywords: [] }); toast.success('Product added') }
    navigate('/admin/products')
  }
  const e = (k) => k.split('.').reduce((o, p) => o?.[p], errors)?.message

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <AdminHeader title={editing ? `Edit · ${editing.name}` : 'Add product'} actions={<><Button variant="outline" to="/admin/products">Cancel</Button><Button type="submit" loading={isSubmitting}>Save product</Button></>} />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Panel title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name (English)" error={e('name')} required><input className="field" {...register('name', { onBlur: (ev) => !editing && !watch('slug') && setValue('slug', slugify(ev.target.value)) })} /></Field>
              <Field label="Name (Tamil)" error={e('nameTa')} required><input className="field tamil" lang="ta" {...register('nameTa')} /></Field>
              <Field label="URL slug" error={e('slug')} required hint="/products/your-slug"><input className="field" {...register('slug')} /></Field>
              <Field label="Category" error={e('category')} required><select className="field" {...register('category')}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
              <Field label="Short description" error={e('short')} required className="sm:col-span-2"><input className="field" {...register('short')} /></Field>
              <Field label="Description" error={e('description')} required className="sm:col-span-2"><textarea rows={4} className="field py-3" {...register('description')} /></Field>
              <Field label="Ingredients" error={e('ingredients')} required className="sm:col-span-2"><input className="field" {...register('ingredients')} /></Field>
              <Field label="How to use" error={e('usage')} required className="sm:col-span-2"><textarea rows={2} className="field py-3" {...register('usage')} /></Field>
              <Field label="Storage" error={e('storage')} required className="sm:col-span-2"><textarea rows={2} className="field py-3" {...register('storage')} /></Field>
              <Field label="Search tags (comma separated)" hint="English, Tamil and Tanglish names help search" className="sm:col-span-2"><input className="field" {...register('tags')} /></Field>
            </div>
          </Panel>
          <Panel title="Variants & pricing" action={<Button size="sm" variant="outline" onClick={() => append({ sku: '', label: '', size: 1000, unit: 'g', price: 0, mrp: 0, stock: 0 })}><Plus className="h-4 w-4" />Add variant</Button>}>
            {typeof errors.variants?.message === 'string' && <p className="mb-3 text-sm text-terracotta-deep">{errors.variants.message}</p>}
            <div className="space-y-4">
              {fields.map((f, i) => (
                <div key={f.id} className="grid grid-cols-2 gap-3 rounded-xl border border-line p-3 sm:grid-cols-4 lg:grid-cols-8">
                  <Field label="SKU" error={e(`variants.${i}.sku`)} className="col-span-2"><input className="field h-10 font-mono text-xs uppercase" {...register(`variants.${i}.sku`)} /></Field>
                  <Field label="Label" error={e(`variants.${i}.label`)}><input className="field h-10" {...register(`variants.${i}.label`)} /></Field>
                  <Field label="Size" error={e(`variants.${i}.size`)}><input type="number" className="field h-10" {...register(`variants.${i}.size`)} /></Field>
                  <Field label="Unit"><select className="field h-10" {...register(`variants.${i}.unit`)}><option value="g">g</option><option value="ml">ml</option></select></Field>
                  <Field label="Price ₹" error={e(`variants.${i}.price`)}><input type="number" className="field h-10" {...register(`variants.${i}.price`)} /></Field>
                  <Field label="MRP ₹" error={e(`variants.${i}.mrp`)}><input type="number" className="field h-10" {...register(`variants.${i}.mrp`)} /></Field>
                  <div className="flex items-end gap-2">
                    <Field label="Stock" error={e(`variants.${i}.stock`)} className="flex-1"><input type="number" className="field h-10" {...register(`variants.${i}.stock`)} /></Field>
                    <button type="button" disabled={fields.length === 1} onClick={() => remove(i)} className="mb-1 grid h-9 w-9 place-items-center rounded-lg text-terracotta-deep hover:bg-cream disabled:opacity-30" aria-label={`Remove variant ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Artwork">
            <Field label="Use artwork from" error={e('imageFrom')} hint="Image uploads arrive with the backend; the demo reuses existing artwork."><select className="field" {...register('imageFrom')}>{products.map((p) => <option key={p.id} value={p.slug}>{p.name}</option>)}</select></Field>
            {art && <div className="mt-4 aspect-square overflow-hidden rounded-xl bg-paper"><Picture base={art.images[0]} sizes="300px" alt="" /></div>}
          </Panel>
          <Panel title="Merchandising">
            <div className="space-y-3 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#34513B]" {...register('featured')} />Featured on homepage</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#34513B]" {...register('bestseller')} />Bestseller badge</label>
              <Field label="Use type (turmeric)"><select className="field" {...register('useType')}><option value="">Not applicable</option><option value="cooking">For cooking</option><option value="external">External use only</option></select></Field>
            </div>
          </Panel>
          <DemoNotice>Changes are saved to this browser only and can be undone with “Reset demo data”.</DemoNotice>
        </div>
      </div>
    </form>
  )
}
