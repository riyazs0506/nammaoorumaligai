import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import ProductListing from '../../components/products/ProductListing.jsx'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useProducts } from '../../hooks/useCatalog.js'
import { useProductStore } from '../../stores/productStore.js'

export default function Shop() {
  const products = useProducts()
  const banners = useProductStore((s) => s.banners).filter((b) => b.active)
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/shop', label: 'Shop All' }]
  return (
    <>
      <Seo
        title="Shop Traditional Groceries Online — Dal, Millets, Oils & Erode Turmeric"
        description="Browse every Namma Ooru Maligai product: dal varieties, traditional pulses, millets, cold-pressed oils, Erode turmeric, Nattu Sakkarai, Karupatti and Mannukattina Paruppu."
        path="/shop"
        breadcrumbs={crumbs}
      />
      <PageHeader crumbs={crumbs} eyebrow="The whole maligai" title="Shop All Products" titleTa="அனைத்துப் பொருட்களும்" intro="Seven traditional collections for everyday Tamil Nadu cooking. Filter by category, price, pack size or availability." />
      {banners.length > 0 && (
        <ul className="container-x mt-8 grid gap-3 md:grid-cols-3" aria-label="Offers">
          {banners.map((b) => (
            <li key={b.id}>
              <Link to={b.to} className="group flex h-full items-center justify-between gap-4 rounded-2xl bg-forest px-5 py-4 text-ivory transition hover:bg-deep">
                <span><span className="block font-display text-lg text-ivory">{b.title}</span><span className="text-sm text-ivory/75">{b.subtitle}</span></span>
                <ArrowRight className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section className="container-x py-12 md:py-16" aria-label="Products">
        <ProductListing products={products} />
      </section>
    </>
  )
}
