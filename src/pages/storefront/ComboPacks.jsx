import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import { ComboCard } from '../../components/home/Cards.jsx'
import { useCombos } from '../../hooks/useCatalog.js'

export default function ComboPacks() {
  const combos = useCombos()
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/combo-packs', label: 'Combo Packs' }]
  return (
    <>
      <Seo title="Grocery Combo Packs — Millets, Oils, Dal & Erode Turmeric" description="Save on curated combo packs: Millet Starter Pack, Traditional Oil Combo, Erode Golden Combo, Dal Essentials, Sweetener Combo and the Namma Ooru Family Pack." path="/combo-packs" breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="Curated bundles" title="Combo Packs" titleTa="மளிகைத் தொகுப்புகள்" intro="Ready-made bundles from our eight collections, priced below the sum of their parts. Every combo is built only from products in our catalogue." image="/images/stock/brand-spice-box" imageAlt="A steel spice box with traditional spices" />
      <section className="container-x py-14" aria-label="Combo packs">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {combos.map((c, i) => <div key={c.id} data-reveal style={{ '--reveal-delay': `${(i % 3) * 80}ms` }}><ComboCard combo={c} className="h-full" /></div>)}
        </div>
        <div className="mt-16 flex flex-col items-center gap-4 rounded-[2rem] bg-forest px-8 py-12 text-center text-ivory">
          <h2 className="display-md text-ivory">Prefer to pick your own?</h2>
          <p className="max-w-lg text-ivory/80">Build Your Maligai Box and save up to 10% when you fill it.</p>
          <Button to="/build-your-box" variant="gold" size="lg">Build your box</Button>
        </div>
      </section>
    </>
  )
}
