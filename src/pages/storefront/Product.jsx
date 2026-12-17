import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand, Leaf, MapPin, ShieldAlert, ShoppingBag, Star, Truck, Zap } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Picture from '../../components/ui/Picture.jsx'
import Button from '../../components/ui/Button.jsx'
import { Accordion, Badge, Breadcrumbs, DemoNotice, Price, QuantityStepper } from '../../components/ui/Bits.jsx'
import { Modal } from '../../components/ui/Overlay.jsx'
import VariantSelector from '../../components/products/VariantSelector.jsx'
import StockStatus from '../../components/products/StockStatus.jsx'
import ProductPassport from '../../components/products/ProductPassport.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import WishlistButton from '../../components/wishlist/WishlistButton.jsx'
import NotFound from './NotFound.jsx'
import { useCategories, useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useMounted } from '../../hooks/useMisc.js'
import { useT } from '../../hooks/useT.js'
import { useProductStore } from '../../stores/productStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import { checkPincode } from '../../services/orderService.js'
import { productLd } from '../../utils/structuredData.js'
import { track, EVENTS } from '../../utils/analytics.js'
import { cn, formatINR } from '../../utils/format.js'

const widthsFor = (base) => (base.includes('/stock/') ? [400, 800, 1600] : [400, 800])

/** Gallery with hover zoom, thumbnails and a full-screen viewer. */
function Gallery({ product, imgRef }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  const [full, setFull] = useState(false)
  const images = product.images
  const labels = ['Pack', 'Ingredient', 'Kitchen scene']
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }
  return (
    <div className="lg:sticky lg:top-28">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-paper" onPointerMove={move} onPointerLeave={() => setZoom(null)}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={i} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0">
            <Picture ref={i === 0 ? imgRef : undefined} base={images[i]} widths={widthsFor(images[i])} alt={i === 0 ? product.imageAlt : `${product.name} — ${labels[i].toLowerCase()} (illustrative)`} priority={i === 0} sizes="(min-width:1024px) 46vw, 100vw" width={800} height={800}
              imgClassName="transition-transform duration-300 ease-out" style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={() => setFull(true)} className="glass absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-deep" aria-label="View images full screen"><Expand className="h-4 w-4" /></button>
        <div className="absolute inset-x-4 bottom-4 flex justify-between md:hidden">
          <button type="button" onClick={() => setI((i - 1 + images.length) % images.length)} className="glass grid h-10 w-10 place-items-center rounded-full" aria-label="Previous image"><ChevronLeft className="h-4 w-4" /></button>
          <button type="button" onClick={() => setI((i + 1) % images.length)} className="glass grid h-10 w-10 place-items-center rounded-full" aria-label="Next image"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-3" aria-label="Product images">
        {images.map((b, n) => (
          <li key={b}>
            <button type="button" onClick={() => setI(n)} aria-label={`Show ${labels[n].toLowerCase()} image`} aria-current={i === n} className={cn('block aspect-square w-full overflow-hidden rounded-2xl bg-paper ring-2 ring-offset-2 ring-offset-cream transition', i === n ? 'ring-deep' : 'ring-transparent hover:ring-line')}>
              <Picture base={b} widths={[400]} sizes="120px" alt="" width={400} height={400} />
            </button>
          </li>
        ))}
      </ul>
      <Modal open={full} onClose={() => setFull(false)} title={`${product.name} images`} size="xl">
        <div className="relative bg-paper">
          <Picture base={images[i]} widths={widthsFor(images[i])} sizes="90vw" alt={product.imageAlt} width={800} height={800} className="block max-h-[80vh]" imgClassName="max-h-[80vh] object-contain" />
          <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
            <button type="button" onClick={() => setI((i - 1 + images.length) % images.length)} className="glass grid h-11 w-11 place-items-center rounded-full" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => setI((i + 1) % images.length)} className="glass grid h-11 w-11 place-items-center rounded-full" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function PincodeCheck() {
  const [pin, setPin] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  return (
    <form
      className="rounded-2xl border border-line p-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setRes(await checkPincode(pin.trim()))
        setBusy(false)
      }}
    >
      <label htmlFor="pin" className="flex items-center gap-2 text-sm font-semibold text-deep"><MapPin className="h-4 w-4" />Check delivery</label>
      <div className="mt-3 flex gap-2">
        <input id="pin" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} placeholder="Enter PIN code, e.g. 638001" className="field h-10 flex-1" aria-describedby="pin-result" />
        <Button type="submit" size="sm" variant="outline" loading={busy} className="h-10">Check</Button>
      </div>
      <p id="pin-result" className={cn('mt-2 text-sm', res?.error ? 'text-terracotta-deep' : 'text-forest')} role="status">{res ? res.error?.message || res.data.message : ''}</p>
    </form>
  )
}

function Reviews({ product }) {
  const reviews = useProductStore((s) => s.reviews).filter((r) => r.productId === product.id && r.status === 'approved')
  return (
    <section aria-labelledby="reviews-title" className="container-x py-16">
      <h2 id="reviews-title" className="display-md">Reviews</h2>
      <DemoNotice className="mt-4 max-w-2xl">Reviews shown here are sample content created for this demo — they are not from real customers and are not included in structured data.</DemoNotice>
      {reviews.length ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-2xl bg-ivory p-6 shadow-[var(--shadow-inner-line)]">
              <p className="flex gap-0.5" aria-label={`${r.stars} out of 5 stars`}>{Array.from({ length: 5 }, (_, n) => <Star key={n} className={cn('h-4 w-4', n < r.stars ? 'fill-gold text-gold' : 'text-line')} aria-hidden="true" />)}</p>
              <p className="mt-3 text-ink/85">{r.text}</p>
              <p className="mt-3 text-xs text-muted">{r.name} · {r.date}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">No reviews yet for this product.</p>
      )}
    </section>
  )
}

export default function Product() {
  const { slug } = useParams()
  const products = useProducts()
  const categories = useCategories()
  const product = products.find((p) => p.slug === slug)
  const navigate = useNavigate()
  const mounted = useMounted()
  const { t, pick } = useT()
  const { add } = useAddToCart()
  const addRecentlyViewed = useUiStore((s) => s.addRecentlyViewed)
  const recentlyViewed = useUiStore((s) => s.recentlyViewed)
  const [sku, setSku] = useState(product?.variants[0].sku)
  const [qty, setQty] = useState(1)
  const [sticky, setSticky] = useState(false)
  const imgRef = useRef(null)
  const ctaRef = useRef(null)

  useEffect(() => {
    if (!product) return
    setSku(product.variants.find((v) => v.stock > 0)?.sku || product.variants[0].sku)
    setQty(1)
    addRecentlyViewed(product.slug)
    track(EVENTS.VIEW_ITEM, { currency: 'INR', value: product.variants[0].price, items: [{ item_id: product.variants[0].sku, item_name: product.name, item_category: product.category }] })
  }, [product?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ctaRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [product?.slug])

  const related = useMemo(() => {
    if (!product) return []
    const rel = (product.related || []).map((s) => products.find((p) => p.slug === s)).filter(Boolean)
    const same = products.filter((p) => p.category === product.category && p.slug !== product.slug && !rel.includes(p))
    return [...rel, ...same].slice(0, 4)
  }, [product, products])

  if (!product) return <NotFound />
  const variant = product.variants.find((v) => v.sku === sku) || product.variants[0]
  const category = categories.find((c) => c.slug === product.category)
  const crumbs = [{ to: '/', label: 'Home' }, { to: `/categories/${product.category}`, label: category?.name || 'Shop' }, { to: `/products/${product.slug}`, label: product.name }]
  const out = variant.stock <= 0
  const viewed = mounted ? recentlyViewed.filter((s) => s !== product.slug).map((s) => products.find((p) => p.slug === s)).filter(Boolean).slice(0, 4) : []

  const addToCart = () => add(variant.sku, qty, imgRef.current)
  const buyNow = () => {
    const r = add(variant.sku, qty, null, { openDrawer: false })
    if (r.ok || /already have/.test(r.message)) navigate('/checkout')
  }

  return (
    <>
      <Seo title={product.seoTitle} description={product.metaDescription} path={`/products/${product.slug}`} type="product" image={`${product.images[0]}-800.webp`} breadcrumbs={crumbs} jsonLd={productLd(product)} />
      <div className="container-x pt-8">
        <Breadcrumbs items={crumbs} />
      </div>

      <article className="container-x grid gap-10 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-12">
        <Gallery product={product} imgRef={imgRef} />

        <div>
          <div className="flex flex-wrap gap-2">
            {product.useType === 'external' && <Badge tone="terracotta">External use only</Badge>}
            {product.useType === 'cooking' && <Badge tone="forest">For cooking</Badge>}
            {product.bestseller && <Badge tone="gold">Bestseller</Badge>}
            {category && <Link to={`/categories/${category.slug}`}><Badge tone="outline">{category.name}</Badge></Link>}
          </div>
          <h1 className="display-lg mt-4">{pick(product.name, product.nameTa)}</h1>
          <p className="tamil mt-1 text-xl text-earth" lang="ta">{product.nameTa}</p>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">{product.short}</p>

          <div className="mt-6 flex items-end gap-4">
            <Price value={variant.price} mrp={variant.mrp} size="lg" />
            <StockStatus stock={variant.stock} />
          </div>
          <p className="mt-1 text-xs text-muted">Inclusive of all taxes (demo prices) · {formatINR(Math.round((variant.price / variant.size) * (variant.unit === 'ml' ? 100 : 100)))} per 100 {variant.unit}</p>

          {product.useType === 'external' && (
            <p className="mt-5 flex items-start gap-2 rounded-2xl bg-terracotta/15 px-4 py-3 text-sm text-terracotta-deep" role="note">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              For external use only — traditional bathing / skin-care turmeric. Not for consumption. Patch-test before use.
            </p>
          )}

          <div className="mt-7"><VariantSelector product={product} value={variant.sku} onChange={(s) => { setSku(s); setQty(1) }} /></div>

          <div ref={ctaRef} className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={Math.max(1, Math.min(20, variant.stock))} label={t('common.qty')} />
            <Button size="lg" className="min-w-[180px] flex-1" onClick={addToCart} disabled={out}><ShoppingBag className="h-4 w-4" />{out ? t('common.outOfStock') : t('common.addToCart')}</Button>
            <Button size="lg" variant="gold" className="flex-1 sm:flex-none" onClick={buyNow} disabled={out}><Zap className="h-4 w-4" />{t('common.buyNow')}</Button>
            <WishlistButton product={product} className="shrink-0 border border-line bg-ivory" />
          </div>

          <ul className="mt-7 grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-forest" />Free shipping above ₹799 (demo)</li>
            <li className="flex items-center gap-2"><Leaf className="h-4 w-4 text-forest" />Packed in {product.visual?.pack === 'bottle' ? 'a glass bottle' : product.visual?.pack === 'jar' ? 'a sealed jar' : 'a resealable pouch'}</li>
          </ul>

          <div className="mt-6"><PincodeCheck /></div>
          <div className="mt-5 flex flex-wrap gap-3"><ProductPassport product={product} variant={variant} /></div>

          <Accordion
            className="mt-8"
            items={[
              { title: 'Description', content: <p>{product.description}</p> },
              { title: 'Ingredients', content: <p>{product.ingredients}</p> },
              { title: product.useType === 'external' ? 'How to use (external)' : 'How to cook / use', content: <p>{product.usage}</p> },
              { title: 'Storage', content: <p>{product.storage}</p> },
              { title: 'Shipping & returns', content: <p>Demo rules: free shipping above ₹799, ₹60 standard shipping below that. Unopened products can be returned within 7 days — see the <Link className="underline" to="/return-policy">return policy</Link>.</p> },
            ]}
          />
          <p className="mt-4 text-xs text-muted">Origin: {product.origin}</p>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-cream/60 py-16">
          <div className="container-x">
            <h2 id="related-title" className="display-md mb-8">Goes well with</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((p) => <li key={p.id}><ProductCard product={p} className="h-full" /></li>)}</ul>
          </div>
        </section>
      )}

      <Reviews product={product} />

      {viewed.length > 0 && (
        <section aria-labelledby="viewed-title" className="container-x pb-16">
          <h2 id="viewed-title" className="display-md mb-8">Recently viewed</h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">{viewed.map((p) => <li key={p.id}><ProductCard product={p} className="h-full" /></li>)}</ul>
        </section>
      )}

      {/* mobile sticky add-to-cart */}
      <AnimatePresence>
        {sticky && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} className="glass fixed inset-x-0 bottom-[60px] z-30 flex items-center gap-3 border-t border-line px-4 py-3 md:bottom-0 lg:hidden">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-deep">{product.name} · {variant.label}</p>
              <p className="text-sm text-deep">{formatINR(variant.price)}</p>
            </div>
            <Button size="md" onClick={addToCart} disabled={out}><ShoppingBag className="h-4 w-4" />{out ? 'Out of stock' : 'Add'}</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

