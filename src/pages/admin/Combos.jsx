import { toast } from 'sonner'
import Picture from '../../components/ui/Picture.jsx'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore, findVariant } from '../../stores/productStore.js'
import { comboImage } from '../../data/combos.js'
import { formatINR } from '../../utils/format.js'

function PriceInput({ combo }) {
  const update = useProductStore((s) => s.updateCombo)
  return <input type="number" min={1} defaultValue={combo.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== combo.price) { update(combo.id, { price: v }); toast.success(`${combo.name}: ${formatINR(v)}`) } }} className="field h-9 w-24 text-right" aria-label={`Price for ${combo.name}`} />
}

export default function Combos() {
  const combos = useProductStore((s) => s.combos)
  const products = useProductStore((s) => s.products)
  const update = useProductStore((s) => s.updateCombo)
  return (
    <div>
      <AdminHeader title="Combo packs" desc="Combos are built only from catalogue products. Adjust price, badge and visibility." />
      <Table caption="Combo packs" rows={combos} columns={[
        { key: 'name', label: 'Combo', render: (c) => <span className="flex items-center gap-3"><span className="h-10 w-14 overflow-hidden rounded-lg bg-paper"><Picture base={comboImage(c.slug)} widths={[400]} sizes="56px" alt="" /></span><span className="font-semibold text-deep">{c.name}</span></span> },
        { key: 'items', label: 'Contents', render: (c) => <span className="text-xs text-muted">{c.items.map((i) => { const f = findVariant(products, i.sku); return f ? `${f.product.name} ${f.variant.label}` : i.sku }).join(' · ')}</span> },
        { key: 'worth', label: 'Items value', align: 'right', render: (c) => formatINR(c.items.reduce((s, i) => s + (findVariant(products, i.sku)?.variant.price || 0) * i.qty, 0)) },
        { key: 'price', label: 'Combo price', align: 'right', render: (c) => <PriceInput combo={c} /> },
        { key: 'badge', label: 'Badge', render: (c) => <input defaultValue={c.badge || ''} onBlur={(e) => update(c.id, { badge: e.target.value || undefined })} className="field h-9 w-36" aria-label={`Badge for ${c.name}`} /> },
      ]} />
    </div>
  )
}
