import { useState } from 'react'
import { ScanLine } from 'lucide-react'
import { Modal } from '../ui/Overlay.jsx'
import Button from '../ui/Button.jsx'
import { DemoNotice } from '../ui/Bits.jsx'

const batchFor = (sku) => {
  let h = 0
  for (const c of sku) h = (h * 33 + c.charCodeAt(0)) >>> 0
  return `DEMO-${sku.split('-')[1]}-${(h % 9000) + 1000}`
}

/** Digital Product Passport — illustrative information, not verified traceability. */
export default function ProductPassport({ product, variant }) {
  const [open, setOpen] = useState(false)
  const rows = [
    ['Product', `${product.name} (${product.nameTa})`],
    ['Variant', `${variant.label} · SKU ${variant.sku}`],
    ['Illustrative batch number', batchFor(variant.sku)],
    ['Ingredients', product.ingredients],
    ['Intended use', product.useType === 'external' ? 'External / cosmetic use only — not for consumption' : 'Food — for cooking'],
    ['Storage', product.storage],
    ['Sample packaging', product.visual?.pack === 'bottle' ? 'Glass bottle with tamper-evident cap (sample description)' : product.visual?.pack === 'jar' ? 'Food-safe jar with screw lid (sample description)' : 'Resealable kraft stand-up pouch with window (sample description)'],
    ['Origin (demo)', product.origin],
  ]
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <ScanLine className="h-4 w-4" aria-hidden="true" /> Digital Product Passport
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy="passport-title" size="md">
        <div className="p-7 sm:p-10">
          <p className="eyebrow">Digital Product Passport</p>
          <h2 id="passport-title" className="mt-2 font-display text-3xl">{product.name}</h2>
          <DemoNotice className="mt-5">This passport is demonstration data. Batch numbers and packaging details are illustrative and are not verified traceability information.</DemoNotice>
          <dl className="mt-6 divide-y divide-line rounded-2xl border border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-deep">{k}</dt>
                <dd className="text-sm text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Modal>
    </>
  )
}
