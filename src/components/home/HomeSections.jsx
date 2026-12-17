import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Boxes, Droplets, Leaf, MapPin, PackageCheck, Quote, Sparkles, Sun, Wheat } from 'lucide-react'
import { toast } from 'sonner'
import Button from '../ui/Button.jsx'
import Picture from '../ui/Picture.jsx'
import { Accordion, Badge, DemoNotice, SectionHeading } from '../ui/Bits.jsx'
import ProductCard from '../products/ProductCard.jsx'
import { ArticleCard, CategoryCard, ComboCard } from './Cards.jsx'
import { useCategories, useCombos, useProducts } from '../../hooks/useCatalog.js'
import { useT } from '../../hooks/useT.js'
import { articles } from '../../data/articles.js'
import { useProductStore } from '../../stores/productStore.js'
import { cn } from '../../utils/format.js'
import { track, EVENTS } from '../../utils/analytics.js'


/* ───────────────────────── highlights ───────────────────────── */
const HIGHLIGHTS = [
  { icon: Sun, title: 'Erode Turmeric', ta: 'ஈரோடு மஞ்சள்', body: 'Cooking, special, bathing and Kasturi turmeric from Erode — clearly labelled for kitchen or external use.' },
  { icon: Droplets, title: 'Cold-Pressed Oils', ta: 'மரச்செக்கு எண்ணெய்', body: 'Groundnut, coconut and gingelly oils, presented in the marachekku tradition.' },
  { icon: Wheat, title: 'Traditional Grains', ta: 'பாரம்பரிய தானியங்கள்', body: 'Traditional rice, seven millets, dals and whole pulses for everyday Tamil Nadu cooking.' },
  { icon: PackageCheck, title: 'Careful Packing', ta: 'கவனமான பொதியிடல்', body: 'Resealable pouches, glass bottles and jars. Free shipping above ₹799 (demo rule).' },
]

export function Highlights() {
  const { t } = useT()
  return (
    <section aria-labelledby="highlights-title" className="relative border-b border-line bg-ivory">
      <h2 id="highlights-title" className="sr-only">{t('home.highlights')}</h2>
      <ul className="container-x grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {HIGHLIGHTS.map(({ icon: Icon, title, ta, body }, i) => (
          <li key={title} data-reveal style={{ '--reveal-delay': `${i * 80}ms` }} className="flex gap-4 py-8 lg:px-8 lg:first:pl-0">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-soft text-deep"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <h3 className="font-display text-lg">{title}</h3>
              <p className="tamil text-xs text-earth" lang="ta">{ta}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ───────────────────────── categories ───────────────────────── */
export function CategoriesSection() {
  const categories = useCategories()
  const products = useProducts()
  const { t } = useT()
  // signature collection first (2×2 tile), the rest fill around it; last two go wide
  const sorted = [...categories].sort((a, b) => (b.signature ? 1 : 0) - (a.signature ? 1 : 0) || a.order - b.order)
  const count = (slug) => products.filter((p) => p.category === slug).length
  // lg (4 cols): signature 2×2 + 4 cards fill two rows; widen enough of the rest to close the last row.
  // sm (2 cols): an odd card left over spans the full row.
  const rest = Math.max(0, sorted.length - 5)
  const wide = Math.min(rest, (4 - (rest % 4)) % 4)
  const smOdd = (sorted.length - 1) % 2 === 1
  return (
    <section aria-labelledby="cat-title" className="container-x py-24 md:py-32">
      <SectionHeading eyebrow="Eight traditional collections" title={<span id="cat-title">{t('home.categories')}</span>} titleTa="வகைகள் வாரியாக வாங்குங்கள்" action={<Button to="/shop" variant="outline">{t('common.viewAll')} <ArrowRight className="h-4 w-4" /></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sorted.map((c, i) => (
          <div key={c.id} data-reveal style={{ '--reveal-delay': `${i * 60}ms` }} className={cn(c.signature && 'sm:col-span-2 lg:row-span-2', !c.signature && i >= 5 && i - 5 < wide && 'lg:col-span-2', smOdd && i === sorted.length - 1 && 'sm:col-span-2', smOdd && i === sorted.length - 1 && !(i >= 5 && i - 5 < wide) && 'lg:col-span-1')}>
            <CategoryCard category={c} count={count(c.slug)} large={c.signature} className="h-full" />
          </div>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── product rails ───────────────────────── */
export function ProductRail({ id, eyebrow, title, titleTa, desc, items, action, tone }) {
  return (
    <section aria-labelledby={id} className={cn('py-20 md:py-28', tone === 'cream' && 'bg-cream/60')}>
      <div className="container-x">
        <SectionHeading eyebrow={eyebrow} title={<span id={id}>{title}</span>} titleTa={titleTa} desc={desc} action={action} />
      </div>
      <div className="container-x">
        <ul className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-4">
          {items.map((p, i) => (
            <li key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-auto" data-reveal style={{ '--reveal-delay': `${(i % 4) * 70}ms` }}>
              <ProductCard product={p} className="h-full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function FeaturedAndBestsellers() {
  const products = useProducts()
  const { t } = useT()
  const [tab, setTab] = useState('featured')
  const featured = products.filter((p) => p.featured).slice(0, 8)
  const best = [...products].filter((p) => p.bestseller).sort((a, b) => b.popularity - a.popularity).slice(0, 8)
  const items = tab === 'featured' ? featured : best
  return (
    <ProductRail
      id="featured-title"
      eyebrow="Handpicked for your pantry"
      title={tab === 'featured' ? t('home.featured') : t('home.bestsellers')}
      titleTa={tab === 'featured' ? 'சிறப்புப் பொருட்கள்' : 'அதிகம் விற்பனையாவை'}
      items={items}
      action={
        <div role="tablist" aria-label="Product list" className="inline-flex rounded-full bg-ivory p-1 shadow-[var(--shadow-inner-line)]">
          {[['featured', t('home.featured')], ['best', t('home.bestsellers')]].map(([k, label]) => (
            <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('rounded-full px-5 py-2 text-sm font-medium transition', tab === k ? 'bg-deep text-ivory' : 'text-deep hover:bg-cream')}>{label}</button>
          ))}
        </div>
      }
    />
  )
}

/* ───────────────────────── Erode golden collection ───────────────────────── */
export function ErodeGolden() {
  const products = useProducts()
  const items = products.filter((p) => p.category === 'erode-turmeric')
  return (
    <section aria-labelledby="erode-title" className="relative overflow-hidden bg-[#F3DFA0] py-24 md:py-32">
      <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true" />
      <div className="container-x relative grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <Badge tone="forest">Signature collection</Badge>
          <h2 id="erode-title" className="display-lg mt-5 text-[#3A2A10]" data-reveal>The Erode Golden Collection</h2>
          <p className="tamil mt-2 text-xl text-[#7A5A16]" lang="ta">ஈரோடு மஞ்சள் தொகுப்பு</p>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#3A2A10]/80" data-reveal>
            Erode is a name Tamil households have long linked with turmeric. Our collection keeps it simple: cooking turmeric for the
            kitchen, a special turmeric with a deeper colour, and two turmerics that are <strong>for external use only</strong> — bathing
            (virali) manjal and Kasturi manjal.
          </p>
          <ul className="mt-8 grid max-w-lg grid-cols-2 gap-3 text-sm">
            {['Cooking use — clearly marked', 'External-use labels on bathing & Kasturi', '50 g and 100 g jars', 'Stored in airtight glass'].map((x) => (
              <li key={x} className="flex items-start gap-2 text-[#3A2A10]"><Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5A16]" aria-hidden="true" />{x}</li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button to="/categories/erode-turmeric" size="lg">Explore Erode Turmeric <ArrowRight className="h-4 w-4" /></Button>
            <Button to="/journal/what-makes-erode-turmeric-special" variant="light" size="lg">Read the guide</Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-[2rem]" data-reveal="mask">
            <Picture base="/images/stock/ing-turmeric-fresh-roots" alt="Fresh turmeric roots" widths={[400, 800, 1600]} sizes="(min-width:1024px) 50vw, 100vw" width={1600} height={900} />
          </div>
          {items.slice(0, 4).map((p) => (
            <Link key={p.id} to={`/products/${p.slug}`} className="group flex items-center gap-3 rounded-2xl bg-ivory/70 p-3 backdrop-blur transition hover:bg-ivory">
              <span className="h-16 w-14 shrink-0"><Picture base={`/images/products/${p.slug}/pack`} widths={[240]} sizes="56px" width={320} height={420} alt="" imgClassName="object-contain transition-transform duration-500 group-hover:-translate-y-1" /></span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[0.98rem] text-deep">{p.name}</span>
                <span className={cn('mt-1 inline-block rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider', p.useType === 'external' ? 'bg-terracotta-deep text-ivory' : 'bg-forest text-ivory')}>{p.useType === 'external' ? 'External use only' : 'For cooking'}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── collection spotlights ───────────────────────── */
const SPOTLIGHTS = [
  { slug: 'cold-pressed-oils', photo: 'ing-oil-bowl', title: 'Cold-Pressed Oils', ta: 'மரச்செக்கு எண்ணெய்', line: 'Tradition in every drop.', body: 'Groundnut oil for everyday tempering, gingelly (nallennai) for idli podi and kuzhambu, coconut oil for Kerala-style dishes and more.', bg: '#E4E8CF' },
  { slug: 'millets', photo: 'ing-millet-clay-pot', title: 'Traditional Millets', ta: 'சிறுதானியங்கள்', line: 'Ancient grains. Everyday goodness.', body: 'Little millet, kodo, foxtail, barnyard, ragi, kambu and proso — swap them into pongal, upma, dosa and kanji.', bg: '#EDE2C6' },
  { slug: 'dal-varieties', photo: 'ing-toor-dal', title: 'Dal & Pulses', ta: 'பருப்பு & பயறு', line: 'Goodness in every grain.', body: 'Toor, chana, moong, urad and masoor dal, plus whole black gram, green gram and kollu for sundal and rasam.', bg: '#F1E5C8', extra: 'traditional-pulses' },
  { slug: 'traditional-paruppu', photo: 'cat-paruppu-clay-pots', title: 'Mannukattina Paruppu', ta: 'மண்கட்டின பருப்பு', line: 'Rediscover our traditional roots.', body: 'Toor dal presented in the clay-coated (mannukattina) style remembered from village kitchens — rinse well and cook as usual.', bg: '#EAD7C4' },
  { slug: 'traditional-sweeteners', photo: 'ing-jaggery-pieces', title: 'Traditional Sweeteners', ta: 'பாரம்பரிய இனிப்பூட்டிகள்', line: 'Sweetness rooted in tradition.', body: 'Nattu Sakkarai (country sugar) for coffee and payasam, and Karupatti (palm jaggery) for kaapi and sweets.', bg: '#EAD6BE' },
]

export function CollectionSpotlights() {
  const products = useProducts()
  return (
    <section aria-label="Collections" className="space-y-6 py-12 md:space-y-8">
      {SPOTLIGHTS.map((s, i) => {
        const items = products.filter((p) => p.category === s.slug || p.category === s.extra).slice(0, 3)
        const flip = i % 2 === 1
        return (
          <article key={s.slug} aria-labelledby={`spot-${s.slug}`} className="container-x">
            <div className="grid overflow-hidden rounded-[2.2rem] lg:grid-cols-2" style={{ background: s.bg }}>
              <div className={cn('relative min-h-[320px] overflow-hidden lg:min-h-[520px]', flip && 'lg:order-2')} data-reveal="mask">
                <Picture base={`/images/stock/${s.photo}`} alt="" widths={[400, 800, 1600]} sizes="(min-width:1024px) 50vw, 100vw" width={1600} height={1200} className="absolute inset-0" />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-14">
                <p className="eyebrow">{s.line}</p>
                <h2 id={`spot-${s.slug}`} className="display-md mt-3" data-reveal>{s.title}</h2>
                <p className="tamil mt-1 text-lg text-earth" lang="ta">{s.ta}</p>
                <p className="mt-5 max-w-md leading-relaxed text-ink/75">{s.body}</p>
                <ul className="mt-8 grid grid-cols-3 gap-3">
                  {items.map((p) => (
                    <li key={p.id}>
                      <Link to={`/products/${p.slug}`} className="group block text-center">
                        <span className="block aspect-[3/4] rounded-2xl bg-ivory/60 p-2 transition group-hover:bg-ivory">
                          <Picture base={`/images/products/${p.slug}/pack`} widths={[240]} sizes="120px" width={320} height={450} alt="" imgClassName="object-contain transition-transform duration-500 group-hover:-translate-y-1.5" />
                        </span>
                        <span className="mt-2 block text-xs font-medium leading-snug text-deep">{p.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Button to={`/categories/${s.slug}`} variant="primary" className="mt-8 self-start">Shop {s.title} <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}

/* ───────────────────────── build-your-box teaser ───────────────────────── */
export function BoxTeaser() {
  return (
    <section aria-labelledby="box-title" className="container-x py-20">
      <div className="relative overflow-hidden rounded-[2.2rem] bg-forest px-8 py-14 text-ivory md:px-16 md:py-20">
        <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow text-gold">Build your own</p>
            <h2 id="box-title" className="display-lg mt-3 text-ivory">Build Your Maligai Box</h2>
            <p className="tamil mt-1 text-lg text-sage" lang="ta">உங்கள் மளிகைப் பெட்டி</p>
            <p className="mt-5 max-w-lg text-lg text-ivory/80">Pick a box size, fill it with your favourites and watch your savings grow — 5% off at 5 items, 10% off at 8 (demo rules).</p>
            <Button to="/build-your-box" variant="gold" size="lg" className="mt-8" magnetic><Boxes className="h-5 w-5" />Start building</Button>
          </div>
          <div className="relative mx-auto grid w-full max-w-sm grid-cols-3 gap-3 rounded-[1.6rem] border border-ivory/15 bg-ivory/5 p-4" aria-hidden="true">
            {['toor-dal', 'little-millet', 'cold-pressed-groundnut-oil', 'erode-cooking-turmeric', 'karupatti', 'horse-gram'].map((s, i) => (
              <div key={s} className="aspect-[3/4] rounded-xl bg-ivory/10 p-1.5" style={{ animation: `rise-in .7s ${i * 90}ms both` }}>
                <Picture base={`/images/products/${s}/pack`} widths={[240]} sizes="100px" width={320} height={450} alt="" imgClassName="object-contain" />
              </div>
            ))}
            <div className="col-span-3 flex items-center justify-between rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-deep"><span>6 items</span><span>5% saved</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── combos / recipes / journal ───────────────────────── */
export function CombosSection() {
  const combos = useCombos()
  const { t } = useT()
  return (
    <section aria-labelledby="combos-title" className="container-x py-20 md:py-28">
      <SectionHeading eyebrow="Curated bundles" title={<span id="combos-title">{t('home.combos')}</span>} titleTa="மளிகைத் தொகுப்புகள்" action={<Button to="/combo-packs" variant="outline">{t('common.viewAll')} <ArrowRight className="h-4 w-4" /></Button>} />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {combos.slice(0, 3).map((c, i) => <div key={c.id} data-reveal style={{ '--reveal-delay': `${i * 80}ms` }}><ComboCard combo={c} className="h-full" /></div>)}
      </div>
    </section>
  )
}

export function JournalSection() {
  const { t } = useT()
  const status = useProductStore((s) => s.articleStatus)
  const list = articles.filter((a) => status[a.slug] !== 'draft').slice(0, 3)
  return (
    <section aria-labelledby="journal-title" className="container-x py-20 md:py-28">
      <SectionHeading eyebrow="Stories, guides & kitchen notes" title={<span id="journal-title">{t('home.journal')}</span>} titleTa="நம்ம ஊரு இதழ்" action={<Button to="/journal" variant="outline">Read the journal <ArrowRight className="h-4 w-4" /></Button>} />
      <div className="grid gap-8 md:grid-cols-3">
        {list.map((a, i) => <div key={a.slug} data-reveal style={{ '--reveal-delay': `${i * 80}ms` }}><ArticleCard article={a} /></div>)}
      </div>
    </section>
  )
}

/* ───────────────────────── brand story (with lazy 3D grains) ───────────────────────── */
export function BrandStory() {
  return (
    <section aria-labelledby="brand-title" className="relative overflow-hidden bg-ivory py-24 md:py-32">
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.2rem]" data-reveal="mask">
            <Picture base="/images/stock/brand-kolam-drawing" alt="Drawing a kolam on the ground" widths={[400, 800, 1600]} sizes="(min-width:1024px) 45vw, 100vw" width={1200} height={1500} />
          </div>
          <div className="glass absolute -bottom-6 right-4 max-w-[240px] rounded-2xl p-4 shadow-soft md:-right-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-deep"><MapPin className="h-4 w-4 text-terracotta-deep" />Erode, Tamil Nadu</p>
            <p className="mt-1 text-xs text-muted">Rooted in the Kongu region’s turmeric town.</p>
          </div>
        </div>
        <div>
          <p className="eyebrow">Our story</p>
          <h2 id="brand-title" className="display-lg mt-3" data-reveal>A neighbourhood maligai, reimagined.</h2>
          <p className="tamil mt-2 text-lg text-earth" lang="ta">நம்ம ஊரு மளிகை — நம்ம ஊரு சுவை</p>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
            <p>Namma Ooru Maligai means “our town’s grocery store”. We want buying dal, millets, oil and turmeric online to feel like a visit to the maligai down the street — familiar names, honest packs and a shopkeeper who knows what goes into sambar.</p>
            <p>Our range is deliberately small: eight traditional collections, chosen for everyday Tamil Nadu cooking.</p>
          </div>
          <Button to="/about-us" variant="primary" size="lg" className="mt-8">Explore Our Story <ArrowRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── sample testimonials ───────────────────────── */
const SAMPLE_TESTIMONIALS = [
  { text: 'The toor dal cooks soft and the pouch reseals properly — exactly what I wanted for weekday sambar.', who: 'Sample customer, Coimbatore' },
  { text: 'Finally a site where bathing turmeric is clearly marked as external use. Very helpful.', who: 'Sample customer, Chennai' },
  { text: 'Started with the Millet Starter Pack. Little millet pongal is now a Sunday habit.', who: 'Sample customer, Erode' },
]

export function Testimonials() {
  const { t } = useT()
  return (
    <section aria-labelledby="testi-title" className="container-x py-20 md:py-28">
      <SectionHeading align="center" eyebrow="Kind words" title={<span id="testi-title">{t('home.testimonials')}</span>} />
      <ul className="grid gap-6 md:grid-cols-3">
        {SAMPLE_TESTIMONIALS.map((q, i) => (
          <li key={i} data-reveal style={{ '--reveal-delay': `${i * 90}ms` }}>
            <figure className="flex h-full flex-col rounded-[1.6rem] bg-ivory p-7 shadow-[var(--shadow-inner-line)]">
              <Quote className="h-7 w-7 text-gold" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 font-display text-xl leading-snug text-deep">“{q.text}”</blockquote>
              <figcaption className="mt-6 text-sm text-muted">— {q.who}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <DemoNotice className="mx-auto mt-8 max-w-xl justify-center">These are sample testimonials written for the demo, not reviews from real customers.</DemoNotice>
    </section>
  )
}

/* ───────────────────────── FAQ ───────────────────────── */
export const HOME_FAQS = [
  { q: 'Which turmeric should I use for cooking?', a: 'Use Erode Cooking Turmeric or Erode Special Turmeric in food. Bathing (virali) turmeric and Kasturi turmeric are labelled “External use only” and are not meant for cooking.' },
  { q: 'What does “cold-pressed” mean on your oils?', a: 'Cold-pressed (marachekku) oils are pressed mechanically without high heat. On this demo store the description is illustrative; batch details on product passports are sample data.' },
  { q: 'How should I store dals and millets?', a: 'Keep them in airtight containers in a cool, dry place away from sunlight. Our journal has a full storage guide.' },
  { q: 'Do you deliver outside Tamil Nadu?', a: 'This is a demonstration store, so no real deliveries happen. The demo shipping rules show how delivery estimates would work across India.' },
  { q: 'Is my payment information safe?', a: 'No real payment information is ever requested. Checkout simulates UPI, card, net banking and COD without collecting card numbers, UPI PINs or passwords.' },
]

export function FaqSection() {
  const { t } = useT()
  return (
    <section aria-labelledby="faq-title" className="bg-cream/60 py-20 md:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHeading eyebrow="Good to know" title={<span id="faq-title">{t('home.faq')}</span>} titleTa="அடிக்கடி கேட்கப்படும் கேள்விகள்" className="!mb-6" />
          <Button to="/faq" variant="outline">All FAQs <ArrowRight className="h-4 w-4" /></Button>
        </div>
        <Accordion items={HOME_FAQS.map((f) => ({ title: f.q, content: f.a }))} />
      </div>
    </section>
  )
}

/* ───────────────────────── newsletter ───────────────────────── */
export function Newsletter() {
  const { t } = useT()
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  return (
    <section aria-labelledby="news-title" className="container-x py-20">
      <div className="relative overflow-hidden rounded-[2.2rem] bg-[#F3DFA0] px-8 py-14 md:px-16">
        <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.1]" aria-hidden="true" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow flex items-center gap-2"><Sparkles className="h-4 w-4" />Newsletter</p>
            <h2 id="news-title" className="display-md mt-3">{t('home.newsletter')}</h2>
            <p className="mt-3 text-ink/75">Seasonal recipes, new arrivals and pantry tips — once a month.</p>
          </div>
          {done ? (
            <p className="rounded-2xl bg-ivory/80 p-6 font-display text-xl text-deep" role="status">Nandri! You’re on the (demo) list — no email will actually be sent.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!valid) return toast.error('Please enter a valid email address.')
                track(EVENTS.NEWSLETTER)
                setDone(true)
              }}
              className="flex flex-col gap-3 sm:flex-row"
              noValidate
            >
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input id="newsletter-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field h-13 flex-1 bg-ivory" autoComplete="email" />
              <Button type="submit" size="lg">Subscribe</Button>
            </form>
          )}
        </div>
        <p className="relative mt-4 text-xs text-ink/60">Demo form — your email is not stored or sent anywhere.</p>
      </div>
    </section>
  )
}

