import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import Picture from '../ui/Picture.jsx'
import { Badge, Price } from '../ui/Bits.jsx'
import WishlistButton from '../wishlist/WishlistButton.jsx'
import VariantSelector from './VariantSelector.jsx'
import StockStatus from './StockStatus.jsx'
import CartControl from './CartControl.jsx'
import { useUiStore } from '../../stores/uiStore.js'
import { useT } from '../../hooks/useT.js'
import { cn } from '../../utils/format.js'

export default function ProductCard({ product, priority = false, className, tone = 'ivory' }) {
  const { t, lang } = useT()
  const [sku, setSku] = useState(product.variants[0].sku)
  const variant = product.variants.find((v) => v.sku === sku) || product.variants[0]
  const imgRef = useRef(null)
  const openQuickView = useUiStore((s) => s.openQuickView)
  const discount = variant.mrp > variant.price ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100) : 0
  const to = `/products/${product.slug}`

  return (
    <article className={cn('group relative flex flex-col rounded-[1.6rem] p-2.5 transition-shadow duration-500 hover:shadow-lift', tone === 'ivory' ? 'bg-ivory shadow-[var(--shadow-inner-line)]' : 'bg-cream', className)}>
      <div className="relative overflow-hidden rounded-[1.25rem] bg-paper">
        <Link to={to} className="block aspect-square" tabIndex={-1} aria-hidden="true">
          <Picture ref={imgRef} base={product.images[0]} alt={product.imageAlt} priority={priority} sizes="(min-width:1280px) 300px, (min-width:768px) 33vw, 50vw" imgClassName="transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.06]" />
          <Picture base={product.images[1]} alt="" sizes="(min-width:1280px) 300px, (min-width:768px) 33vw, 50vw" className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" imgClassName="scale-105 transition-transform duration-[1200ms] group-hover:scale-100" />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount > 0 && <Badge tone="gold">{discount}% off</Badge>}
          {product.useType === 'external' && <Badge tone="terracotta">External use</Badge>}
          {product.bestseller && !discount && <Badge tone="cream">Bestseller</Badge>}
        </div>
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <WishlistButton product={product} size="sm" />
          <button type="button" onClick={() => openQuickView(product.slug)} className="grid h-9 w-9 place-items-center rounded-full bg-ivory/90 text-deep shadow-soft backdrop-blur transition hover:bg-ivory md:translate-x-12 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 md:group-focus-within:translate-x-0 md:group-focus-within:opacity-100" aria-label={`${t('common.quickView')}: ${product.name}`}>
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <h3 className="font-display text-[1.15rem] leading-snug">
          <Link to={to} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {lang === 'ta' ? product.nameTa : product.name}
          </Link>
        </h3>
        <p className="tamil mt-0.5 text-sm text-earth" lang={lang === 'ta' ? 'en' : 'ta'}>{lang === 'ta' ? product.name : product.nameTa}</p>
        <div className="relative z-10 mt-3">
          <VariantSelector product={product} value={sku} onChange={setSku} size="sm" />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Price value={variant.price} mrp={variant.mrp} />
          <StockStatus stock={variant.stock} />
        </div>
        <div className="relative z-10 mt-auto pt-4">
          <CartControl variant={variant} productName={product.name} imageRef={imgRef} size="sm" />
        </div>
      </div>
    </article>
  )
}
