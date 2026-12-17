import { useEffect, useRef, useState } from 'react'
import { Sprout, Wheat, HandHeart, Package, CookingPot } from 'lucide-react'
import Picture from '../ui/Picture.jsx'
import { DemoNotice } from '../ui/Bits.jsx'
import { getStock } from '../../data/stockPhotos.js'
import { cn } from '../../utils/format.js'

/**
 * "From Soil to Kitchen" — a sticky visual panel that swaps scenes as the
 * chapters scroll past (ScrollTrigger, no pinning / scroll hijacking).
 * Photography is illustrative and not a record of our own operations.
 */
const CHAPTERS = [
  { id: 'soil', icon: Sprout, no: '01', title: 'Soil', ta: 'மண்', photo: 'story-soil-paddy', art: '/images/storytelling/soil', body: 'Every pantry staple starts in a field — red earth, monsoon rain and the farming calendar of Tamil Nadu’s Kongu belt and beyond.' },
  { id: 'harvest', icon: Wheat, no: '02', title: 'Harvest', ta: 'அறுவடை', photo: 'story-harvest-winnowing', art: '/images/storytelling/harvest', body: 'Grains, pulses, groundnuts and turmeric rhizomes are harvested in season, then dried in the sun the way it has been done for generations.' },
  { id: 'tradition', icon: HandHeart, no: '03', title: 'Tradition', ta: 'பாரம்பரியம்', photo: 'story-tradition-sifting', art: '/images/storytelling/tradition', body: 'Cleaning, sifting and winnowing by hand; oils pressed slowly in a wooden chekku; Mannukattina Paruppu cured with clay — methods we celebrate.' },
  { id: 'packaging', icon: Package, no: '04', title: 'Packaging', ta: 'பொதியிடல்', photo: null, art: '/images/storytelling/packaging', body: 'Resealable kraft pouches, glass bottles and jars — simple packs that keep your groceries fresh and your shelf tidy.' },
  { id: 'kitchen', icon: CookingPot, no: '05', title: 'Your Kitchen', ta: 'உங்கள் சமையலறை', photo: 'story-kitchen-cooking', art: '/images/storytelling/kitchen', body: 'Sambar on the stove, pongal for breakfast, karupatti coffee in the evening — From Our Soil to Your Kitchen.' },
]

export default function SoilToKitchen() {
  const [active, setActive] = useState(0)
  const root = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // still switch scenes, without scroll-scrubbed effects
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.index))), { rootMargin: '-45% 0px -45% 0px' })
      root.current.querySelectorAll('[data-chapter]').forEach((el) => io.observe(el))
      return () => io.disconnect()
    }
    let ctx
    let cancelled = false
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !root.current) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        root.current.querySelectorAll('[data-chapter]').forEach((el, i) => {
          ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(i) })
        })
        gsap.to('[data-story-progress]', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-story-chapters]', start: 'top 60%', end: 'bottom 60%', scrub: true } })
        gsap.utils.toArray('[data-story-img]').forEach((img) => {
          gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      }, root)
    })
    return () => { cancelled = true; ctx?.revert() }
  }, [])

  return (
    <section ref={root} aria-labelledby="story-title" className="relative bg-deep py-24 text-ivory md:py-32">
      <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden="true" />
      <div className="container-x relative">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold" data-reveal>From Soil to Kitchen</p>
          <h2 id="story-title" className="display-lg mt-3 text-ivory" data-reveal>The journey of every grain</h2>
          <p className="tamil mt-2 text-lg text-sage" lang="ta">மண்ணிலிருந்து உங்கள் சமையலறைக்கு</p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          {/* sticky visual */}
          <div className="lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)] lg:self-start">
            <div className="relative h-[52vh] overflow-hidden rounded-[2rem] bg-forest lg:h-full">
              {CHAPTERS.map((c, i) => {
                const base = c.photo ? `/images/stock/${c.photo}` : c.art
                return (
                  <div key={c.id} className={cn('absolute inset-0 transition-[opacity,transform,clip-path] duration-[1100ms] ease-[var(--ease-soft)]', i === active ? 'opacity-100' : 'opacity-0')} style={{ clipPath: i === active ? 'inset(0 0 0 0 round 2rem)' : i < active ? 'inset(0 0 100% 0 round 2rem)' : 'inset(100% 0 0 0 round 2rem)' }} aria-hidden={i !== active}>
                    <Picture data-story-img base={base} alt={c.photo ? getStock(c.photo)?.alt || '' : ''} widths={[800, 1600]} sizes="(min-width:1024px) 55vw, 100vw" width={1600} height={1200} className="absolute inset-[-6%]" imgClassName="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep/75 via-deep/10 to-transparent" />
                  </div>
                )
              })}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-8">
                <div>
                  <p className="font-display text-6xl leading-none text-gold md:text-7xl" aria-hidden="true">{CHAPTERS[active].no}</p>
                  <p className="mt-2 font-display text-2xl text-ivory">{CHAPTERS[active].title} <span className="tamil ml-2 text-base text-sage" lang="ta">{CHAPTERS[active].ta}</span></p>
                </div>
                <ol className="flex gap-1.5" aria-hidden="true">
                  {CHAPTERS.map((c, i) => <li key={c.id} className={cn('h-1.5 rounded-full transition-all duration-500', i === active ? 'w-8 bg-gold' : 'w-1.5 bg-ivory/40')} />)}
                </ol>
              </div>
            </div>
            <p className="mt-3 text-xs text-ivory/55">Illustrative photography (Unsplash) and artwork — not a record of Namma Ooru Maligai’s own farms or facilities.</p>
          </div>

          {/* chapters */}
          <div className="relative" data-story-chapters>
            <div className="absolute bottom-0 left-[1.2rem] top-0 hidden w-px bg-ivory/15 md:block" aria-hidden="true">
              <span data-story-progress className="block h-full w-full origin-top scale-y-0 bg-gold" />
            </div>
            <ol className="space-y-[18vh] py-[6vh] lg:space-y-[30vh] lg:py-[20vh]">
              {CHAPTERS.map((c, i) => {
                const Icon = c.icon
                return (
                  <li key={c.id} data-chapter data-index={i} className={cn('relative transition-opacity duration-700 md:pl-16', i === active ? 'opacity-100' : 'opacity-45')}>
                    <span className={cn('absolute left-0 top-0 hidden h-10 w-10 place-items-center rounded-full border transition-colors duration-500 md:grid', i <= active ? 'border-gold bg-gold text-deep' : 'border-ivory/30 bg-deep text-ivory/70')} aria-hidden="true"><Icon className="h-5 w-5" /></span>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Chapter {c.no}</p>
                    <h3 className="mt-3 font-display text-4xl text-ivory md:text-5xl">{c.title}</h3>
                    <p className="tamil mt-1 text-lg text-sage" lang="ta">{c.ta}</p>
                    <p className="mt-5 max-w-md text-lg leading-relaxed text-ivory/75">{c.body}</p>
                  </li>
                )
              })}
            </ol>
            <DemoNotice className="bg-ivory/10 text-ivory/85">This is a storytelling section. It illustrates traditional methods we admire and does not certify how any specific product was grown or processed.</DemoNotice>
          </div>
        </div>
      </div>
    </section>
  )
}
