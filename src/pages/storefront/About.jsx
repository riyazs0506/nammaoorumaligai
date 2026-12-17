import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Picture from '../../components/ui/Picture.jsx'
import Button from '../../components/ui/Button.jsx'
import { DemoNotice } from '../../components/ui/Bits.jsx'
import SoilToKitchen from '../../components/storytelling/SoilToKitchen.jsx'
import { stockPhotos } from '../../data/stockPhotos.js'
import { organizationLd } from '../../utils/structuredData.js'

const VALUES = [
  { title: 'A small, honest range', ta: 'சிறிய, நேர்மையான தேர்வு', body: 'Seven traditional collections — nothing else. Every product earns its place on a Tamil kitchen shelf.' },
  { title: 'Clear labels', ta: 'தெளிவான லேபிள்கள்', body: 'Cooking and external-use turmerics are separated and marked on every pack and page.' },
  { title: 'Names you know', ta: 'பழக்கமான பெயர்கள்', body: 'Thuvaram paruppu, samai, nallennai, karupatti — search in English, Tamil or Tanglish.' },
]

export default function About() {
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/about-us', label: 'Our Story' }]
  return (
    <>
      <Seo title="Our Story — A Traditional Grocery Store from Erode" description="Namma Ooru Maligai means “our town’s grocery store”. Learn why we bring traditional Tamil Nadu groceries from Erode to kitchens online." path="/about-us" breadcrumbs={crumbs} jsonLd={organizationLd()} />
      <PageHeader crumbs={crumbs} eyebrow="Our story" title="From Our Soil to Your Kitchen" titleTa="நம்ம ஊரு மளிகை" intro="Namma Ooru Maligai means “our town’s grocery store”. We started with one idea: buying dal, millets, oil and turmeric online should feel as familiar as the maligai down the street in Erode." image="/images/stock/brand-kolam-drawing" imageAlt="Drawing a kolam on the ground" />

      <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:items-center" aria-labelledby="why-title">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]" data-reveal="mask">
          <Picture base="/images/stock/brand-spice-box" alt="A steel spice box with traditional spices" widths={[400, 800, 1600]} sizes="(min-width:1024px) 45vw, 100vw" width={1200} height={1500} className="absolute inset-0" />
        </div>
        <div>
          <p className="eyebrow">Why we exist</p>
          <h2 id="why-title" className="display-md mt-3">A neighbourhood maligai, reimagined</h2>
          <div className="prose-nom mt-4">
            <p>Every Tamil household has its shop — the one where the owner knows which dal you buy for sambar and which oil your grandmother insists on for idli podi. We wanted that same familiarity online.</p>
            <p>So we kept the range small and the names familiar: dal varieties, traditional pulses, millets, cold-pressed oils, Erode turmeric, Nattu Sakkarai and Karupatti, and Mannukattina Paruppu.</p>
            <p>We are rooted in Erode, a town long associated with turmeric — which is why the Erode Golden Collection is our signature.</p>
          </div>
        </div>
      </section>

      <section className="bg-cream/60 py-16" aria-labelledby="values-title">
        <div className="container-x">
          <h2 id="values-title" className="display-md">What we care about</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <li key={v.title} className="rounded-[1.6rem] bg-ivory p-7 shadow-[var(--shadow-inner-line)]" data-reveal>
                <h3 className="font-display text-2xl">{v.title}</h3>
                <p className="tamil text-sm text-earth" lang="ta">{v.ta}</p>
                <p className="mt-3 text-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SoilToKitchen />

      <section id="credits" className="container-x scroll-mt-28 py-16" aria-labelledby="credits-title">
        <h2 id="credits-title" className="display-md">Photography credits</h2>
        <p className="mt-3 max-w-2xl text-muted">Ingredient, category, storytelling, recipe and journal photographs are from Unsplash and used under the Unsplash License. They are illustrative and do not show Namma Ooru Maligai’s own products, farms or facilities. Product pack images are original illustrations.</p>
        <ul className="mt-8 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {stockPhotos.map((p) => (
            <li key={p.name}><a href={p.page} target="_blank" rel="noopener noreferrer" className="text-deep underline decoration-line underline-offset-4 hover:decoration-deep">{p.alt}</a> <span className="text-muted">— {p.by}</span></li>
          ))}
        </ul>
        <DemoNotice className="mt-10 max-w-2xl">This is a demonstration storefront. Business details, sourcing and production descriptions are illustrative and will be confirmed before launch.</DemoNotice>
        <Button to="/shop" size="lg" className="mt-8">Shop the collections</Button>
      </section>
    </>
  )
}
