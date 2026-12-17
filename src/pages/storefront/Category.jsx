import { Link, useParams } from 'react-router-dom'
import { ArrowRight, MapPin, ShieldAlert } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import ProductListing from '../../components/products/ProductListing.jsx'
import Button from '../../components/ui/Button.jsx'
import { Accordion, DemoNotice } from '../../components/ui/Bits.jsx'
import { ArticleCard, CategoryCard, RecipeCard } from '../../components/home/Cards.jsx'
import NotFound from './NotFound.jsx'
import { useCategories, useProducts } from '../../hooks/useCatalog.js'
import { useT } from '../../hooks/useT.js'
import { categoryPhoto } from '../../data/categories.js'
import { articles } from '../../data/articles.js'
import { recipes } from '../../data/recipes.js'
import { BUSINESS } from '../../config/site.js'
import { faqLd } from '../../utils/structuredData.js'

/** Short buying guides + FAQs per category (original content, no health claims). */
const GUIDES = {
  'dal-varieties': {
    guide: ['Toor dal is the everyday sambar dal; chana dal adds crunch to tempering and body to kootu; moong dal makes pongal and payasam creamy; urad dal goes into idli and dosa batter; masoor cooks fastest of all.', 'Buy 1 kg packs of the dals you cook weekly and 500 g of the rest — they keep well in airtight jars.'],
    faqs: [
      { q: 'Which dal is best for sambar?', a: 'Toor dal (thuvaram paruppu) is the classic choice. Some families add a spoon of moong dal for extra creaminess.' },
      { q: 'Do I need to soak dal before cooking?', a: 'Toor and moong dal cook well without soaking in a pressure cooker. Soak chana and urad dal for vadai and batter.' },
    ],
  },
  'traditional-pulses': {
    guide: ['Whole pulses take a little planning: soak black gram, green gram and horse gram (kollu) overnight, then pressure-cook. They are perfect for sundal, kuzhambu, kanji and kollu rasam.'],
    faqs: [{ q: 'How long should I soak horse gram?', a: 'Soak kollu for 6–8 hours or overnight, then pressure-cook for 5–6 whistles until soft.' }],
  },
  millets: {
    guide: ['Start with little millet (samai) or foxtail millet (thinai) — they cook like rice in 15 minutes. Ragi (kezhvaragu) is best as flour or koozh; kambu (pearl millet) suits kanji and dosa.', 'Rinse millets well and use roughly 2½ cups of water per cup for a soft, rice-like texture.'],
    faqs: [
      { q: 'Can I replace rice with millet?', a: 'Many people use little millet or foxtail millet in place of rice for pongal, upma and lemon rice. Adjust water and cooking time to taste.' },
      { q: 'Do millets need soaking?', a: 'Not always. A 20–30 minute soak gives a softer texture, especially for kodo and barnyard millet.' },
    ],
  },
  'cold-pressed-oils': {
    guide: ['Groundnut oil is the everyday frying and tempering oil of Tamil Nadu kitchens. Gingelly (nallennai) brings its aroma to idli podi, kuzhambu and pickles. Coconut oil suits avial, thoran and many Kongu-style dishes.', 'Cold-pressed oils can show natural sediment — this is normal for unrefined oils.'],
    faqs: [
      { q: 'What is marachekku oil?', a: 'Marachekku (wooden press) oil is pressed slowly in a wooden chekku without high heat. Production details shown on this demo site are illustrative.' },
      { q: 'Why is there sediment at the bottom?', a: 'Unrefined oils can carry fine particles from the seed that settle over time. Simply leave the last few spoons in the bottle.' },
    ],
  },
  'erode-turmeric': {
    guide: ['Use Erode Cooking Turmeric and Erode Special Turmeric in food — a pinch colours a pot of sambar. Bathing (virali) turmeric and Kasturi turmeric are traditional external-use turmerics and are clearly labelled “External use only”.'],
    faqs: [
      { q: 'Can I cook with bathing turmeric?', a: 'No. Bathing (virali) turmeric and Kasturi turmeric are for external use only. Use our cooking or Erode Special turmeric in food.' },
      { q: 'Why is Erode associated with turmeric?', a: 'Erode in Tamil Nadu has long been known as a major turmeric trading centre, which is why “Erode manjal” is a familiar name in South Indian homes.' },
    ],
  },
  'traditional-sweeteners': {
    guide: ['Nattu Sakkarai (country sugar) dissolves easily in coffee, tea and payasam. Karupatti (palm jaggery) has a deep, smoky sweetness that is loved in karupatti coffee and traditional sweets.'],
    faqs: [{ q: 'How do I stop jaggery from getting sticky?', a: 'Keep it in an airtight jar and always use a dry spoon. Natural sweeteners absorb moisture from the air.' }],
  },
  'traditional-rice': {
    guide: ['Traditional rice is unpolished, so it keeps its bran layer and needs a little more time than white rice. Soak red rice (segappu arisi) for 4–6 hours and black rice (karuppu kavuni) or Mappillai Samba for 6–8 hours, then pressure-cook with about 3 cups of water per cup.', 'Start with a 1 kg pack of red rice or Mappillai Samba for everyday meals; karuppu kavuni is a favourite for festive kavuni arisi.'],
    faqs: [
      { q: 'Is segappu arisi the same as red rice?', a: 'Yes — segappu (or sivappu) arisi is the Tamil name for red rice. Mappillai Samba is a specific traditional red rice variety.' },
      { q: 'Why does black rice turn the water purple?', a: 'The colour comes naturally from the outer layer of the grain. It is normal and does not mean the rice is dyed.' },
      { q: 'Do I need to soak traditional rice?', a: 'Soaking is recommended. It shortens cooking time and gives a softer texture to unpolished rice.' },
    ],
  },
  'traditional-paruppu': {
    guide: ['Mannukattina Paruppu is toor dal presented in the traditional clay-coated style. Rinse it two or three times in water until the water runs clear, then cook as you would regular toor dal.'],
    faqs: [{ q: 'Do I need to wash Mannukattina Paruppu?', a: 'Yes — rinse it well until the water runs clear before cooking.' }],
  },
}

export default function Category() {
  const { slug } = useParams()
  const categories = useCategories()
  const products = useProducts()
  const { pick } = useT()
  const category = categories.find((c) => c.slug === slug)
  if (!category) return <NotFound />

  const items = products.filter((p) => p.category === slug)
  const g = GUIDES[slug] || { guide: [], faqs: [] }
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/shop', label: 'Shop' }, { to: `/categories/${slug}`, label: category.name }]
  const relArticles = articles.filter((a) => a.products.some((s) => items.some((p) => p.slug === s))).slice(0, 2)
  const relRecipes = recipes.filter((r) => r.ingredients.some((i) => items.some((p) => p.slug === i.slug))).slice(0, 3)
  const others = categories.filter((c) => c.slug !== slug).sort((a, b) => a.order - b.order).slice(0, 3)
  const isErode = slug === 'erode-turmeric'

  return (
    <>
      <Seo title={category.seoTitle} description={category.metaDescription} path={`/categories/${slug}`} image={`${categoryPhoto(category)}-800.webp`} breadcrumbs={crumbs} jsonLd={g.faqs.length ? faqLd(g.faqs) : undefined} />
      <PageHeader crumbs={crumbs} eyebrow={category.tagline} title={pick(category.name, category.nameTa)} titleTa={category.nameTa} intro={category.description} image={categoryPhoto(category)} imageAlt={`${category.name} — illustrative photograph`} tone={category.theme.bg}>
        {isErode && (
          <p className="mt-6 inline-flex items-start gap-2 rounded-2xl bg-ivory/70 px-4 py-3 text-sm text-deep">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-deep" aria-hidden="true" />
            Bathing turmeric and Kasturi turmeric are for <strong className="mx-1">external use only</strong> and are labelled on every pack.
          </p>
        )}
      </PageHeader>

      <section className="container-x py-12 md:py-16" aria-label={`${category.name} products`}>
        <ProductListing products={items} lockCategory />
      </section>

      {g.guide.length > 0 && (
        <section aria-labelledby="guide-title" className="bg-cream/60 py-16 md:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Buying guide</p>
              <h2 id="guide-title" className="display-md mt-3">Choosing {category.name.toLowerCase()}</h2>
              <div className="prose-nom mt-6">{g.guide.map((p) => <p key={p}>{p}</p>)}</div>
            </div>
            {g.faqs.length > 0 && (
              <div>
                <h2 className="font-display text-2xl">Questions about {category.name.toLowerCase()}</h2>
                <Accordion className="mt-4" items={g.faqs.map((f) => ({ title: f.q, content: f.a }))} />
              </div>
            )}
          </div>
        </section>
      )}

      {isErode && (
        <section aria-labelledby="local-title" className="container-x py-16 md:py-24">
          <div className="grid gap-10 rounded-[2rem] bg-[#F3DFA0] p-8 md:p-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow flex items-center gap-2"><MapPin className="h-4 w-4" />Erode, Tamil Nadu</p>
              <h2 id="local-title" className="display-md mt-3">Erode turmeric from an Erode grocery store</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-ink/80">Namma Ooru Maligai is based in Erode, the town most Tamil households connect with turmeric. Our Erode Golden Collection brings that name to your kitchen with clearly separated cooking and external-use turmerics.</p>
              <p className="mt-4 text-sm text-ink/70">Serving (demo): {BUSINESS.serviceAreas.join(' · ')}</p>
              <Button to="/journal/what-makes-erode-turmeric-special" variant="primary" className="mt-6">What makes Erode turmeric special? <ArrowRight className="h-4 w-4" /></Button>
            </div>
            <dl className="grid content-start gap-4 rounded-2xl bg-ivory/70 p-6 text-sm">
              <div><dt className="font-semibold text-deep">Store address</dt><dd className="text-muted">{BUSINESS.address}</dd></div>
              <div><dt className="font-semibold text-deep">Phone</dt><dd className="text-muted">{BUSINESS.phone}</dd></div>
              <div><dt className="font-semibold text-deep">Hours</dt><dd className="text-muted">{BUSINESS.hours}</dd></div>
              <div><dt className="font-semibold text-deep">Google Business Profile</dt><dd className="text-muted">{BUSINESS.googleBusinessProfile}</dd></div>
              <DemoNotice className="mt-2">Business details are placeholders and will be published only after verification.</DemoNotice>
            </dl>
          </div>
        </section>
      )}

      {(relRecipes.length > 0 || relArticles.length > 0) && (
        <section aria-labelledby="cook-title" className="container-x py-16">
          <h2 id="cook-title" className="display-md mb-10">Cook with {category.name.toLowerCase()}</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {relRecipes.map((r) => <RecipeCard key={r.slug} recipe={r} />)}
            {relArticles.slice(0, Math.max(0, 3 - relRecipes.length)).map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </section>
      )}

      <section aria-labelledby="more-cats" className="container-x py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 id="more-cats" className="display-md">More collections</h2>
          <Link to="/shop" className="text-sm font-semibold text-deep underline underline-offset-4">Shop all</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {others.map((c) => <CategoryCard key={c.slug} category={c} count={products.filter((p) => p.category === c.slug).length} />)}
        </div>
      </section>
    </>
  )
}
