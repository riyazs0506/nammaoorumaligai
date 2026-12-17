import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Button from '../../components/ui/Button.jsx'
import { BrandLoader, EmptyState } from '../../components/ui/Bits.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import { useWishlistStore } from '../../stores/wishlistStore.js'
import { useHydrated } from '../../stores/hydration.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useT } from '../../hooks/useT.js'

export default function Wishlist() {
  const ids = useWishlistStore((s) => s.ids)
  const remove = useWishlistStore((s) => s.remove)
  const clear = useWishlistStore((s) => s.clear)
  const products = useProducts()
  const hydrated = useHydrated()
  const { addMany } = useAddToCart()
  const { t } = useT()
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean)

  const moveAll = () => {
    const entries = items.map((p) => ({ sku: (p.variants.find((v) => v.stock > 0) || p.variants[0]).sku, qty: 1 }))
    const r = addMany(entries)
    items.forEach((p) => { if (p.variants.some((v) => v.stock > 0)) remove(p.id) })
    return r
  }

  return (
    <>
      <Seo title="Wishlist" noindex />
      <div className="container-x py-12 md:py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Saved for later</p>
            <h1 className="display-md mt-2">{t('wishlist.title')}</h1>
          </div>
          {items.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={clear}><Trash2 className="h-4 w-4" />Clear</Button>
              <Button onClick={moveAll}><ShoppingBag className="h-4 w-4" />Move all to cart</Button>
            </div>
          )}
        </div>
        {!hydrated ? <BrandLoader /> : items.length === 0 ? (
          <EmptyState icon={Heart} title={t('wishlist.empty')} body="Tap the heart on any product to save it here." action={<Button to="/shop">{t('common.continueShopping')}</Button>} />
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => <li key={p.id}><ProductCard product={p} className="h-full" /></li>)}
          </ul>
        )}
      </div>
    </>
  )
}
