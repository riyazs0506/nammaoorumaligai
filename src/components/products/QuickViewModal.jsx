import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Modal } from '../ui/Overlay.jsx'
import Picture from '../ui/Picture.jsx'
import { Badge, Price } from '../ui/Bits.jsx'
import VariantSelector from './VariantSelector.jsx'
import StockStatus from './StockStatus.jsx'
import CartControl from './CartControl.jsx'
import WishlistButton from '../wishlist/WishlistButton.jsx'
import { useUiStore } from '../../stores/uiStore.js'
import { useProductStore } from '../../stores/productStore.js'
import { categories } from '../../data/categories.js'

/** Global quick-view dialog driven by uiStore.quickViewSlug. */
export default function QuickViewModal() {
  const slug = useUiStore((s) => s.quickViewSlug)
  const close = useUiStore((s) => s.closeQuickView)
  const product = useProductStore((s) => s.products.find((p) => p.slug === slug))
  const [sku, setSku] = useState(null)
  const [img, setImg] = useState(0)
  const imgRef = useRef(null)
  useEffect(() => { if (product) { setSku(product.variants[0].sku); setImg(0) } }, [product?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const variant = product?.variants.find((v) => v.sku === sku) || product?.variants[0]
  const cat = categories.find((c) => c.slug === product?.category)

  return (
    <Modal open={!!product} onClose={close} labelledBy="qv-title" size="lg">
      {product && variant && (
        <div className="grid md:grid-cols-2">
          <div className="bg-paper p-4 md:rounded-l-[2rem] md:p-6">
            <div className="overflow-hidden rounded-[1.4rem]">
              <Picture ref={imgRef} base={product.images[img]} alt={product.imageAlt} sizes="(min-width:768px) 480px, 100vw" className="block aspect-square" priority />
            </div>
            <div className="mt-3 flex gap-2">
              {product.images.map((b, i) => (
                <button key={b} type="button" onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`} aria-pressed={img === i} className={`h-16 w-16 overflow-hidden rounded-xl border-2 transition ${img === i ? 'border-deep' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <Picture base={b} alt="" widths={[400]} sizes="64px" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col p-6 md:p-10">
            <p className="eyebrow">{cat?.name}</p>
            <h2 id="qv-title" className="mt-2 font-display text-3xl">{product.name}</h2>
            <p className="tamil mt-1 text-lg text-earth" lang="ta">{product.nameTa}</p>
            {product.useType === 'external' && <Badge tone="terracotta" className="mt-3 self-start">For external use only — not for cooking</Badge>}
            <p className="mt-4 text-muted">{product.short}</p>
            <div className="mt-6"><VariantSelector product={product} value={variant.sku} onChange={setSku} /></div>
            <div className="mt-5 flex items-center justify-between">
              <Price value={variant.price} mrp={variant.mrp} size="lg" />
              <StockStatus stock={variant.stock} />
            </div>
            <p className="mt-1 text-xs text-muted">SKU {variant.sku} · demo price, inclusive of taxes</p>
            <div className="mt-6 flex gap-3">
              <CartControl variant={variant} productName={product.name} imageRef={imgRef} />
              <WishlistButton product={product} />
            </div>
            <Link to={`/products/${product.slug}`} onClick={close} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-deep underline-offset-4 hover:underline">
              View full details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  )
}
