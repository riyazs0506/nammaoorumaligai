import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, LayoutGroup } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Plus } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Picture from '../ui/Picture.jsx'
import HeroBowl from './HeroBowl.jsx'
import ParticleCanvas from './ParticleCanvas.jsx'
import { heroScenes, HERO_SCENE_MS } from '../../data/heroScenes.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useMediaQuery, useMounted } from '../../hooks/useMisc.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useT } from '../../hooks/useT.js'
import { cn, formatINR } from '../../utils/format.js'

const PACK_SIZE = { pouch: [320, 450], bottle: [320, 470], jar: [320, 420] }
const JOURNEY = ['Soil', 'Harvest', 'Tradition', 'Pack', 'Kitchen']
// bowl geometry inside the square stage (percent) → canvas target
const BOWL = { left: 2, bottom: 5, width: 38 }
const TARGET = { x: BOWL.left + BOWL.width / 2, y: 100 - BOWL.bottom - (BOWL.width * 130) / 240 + (BOWL.width * 130 * (30 / 130)) / 240, w: BOWL.width }
// slots for the interactive showcase: 0 = hero pack (front/centre)
const SLOTS = [
  'left-[50%] bottom-[9%] h-[66%] -translate-x-1/2 z-30',
  'left-[30%] bottom-[22%] h-[44%] -translate-x-1/2 z-10 -rotate-6 opacity-95',
  'left-[83%] bottom-[18%] h-[47%] -translate-x-1/2 z-20 rotate-[7deg]',
]

export default function LivingHarvestHero() {
  const { t, pick, lang } = useT()
  const products = useProducts()
  const mounted = useMounted()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const desktop = useMediaQuery('(min-width: 768px)')
  const finePointer = useMediaQuery('(pointer: fine)')
  const { add } = useAddToCart()

  const [index, setIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const [tabHidden, setTabHidden] = useState(false)
  const [order, setOrder] = useState({}) // per-scene product order for the showcase

  const sectionRef = useRef(null)
  const textRef = useRef(null)
  const stageRef = useRef(null)
  const progressRefs = useRef([])
  const gsapRef = useRef(null)
  const animating = useRef(false)
  const elapsed = useRef(0)
  const firstRun = useRef(true)

  const scene = heroScenes[index]
  const fx = mounted && !reduced && desktop
  const autoplay = mounted && !reduced && !userPaused
  // keeps running under the mouse; stops only via the Pause button, a hidden tab or when off-screen
  const playing = autoplay && visible && !tabHidden

  const sceneProducts = useMemo(() => {
    const slugs = order[scene.id] || scene.products
    return slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean)
  }, [order, scene, products])
  const hero = sceneProducts[0]

  // ── load GSAP after first paint ──
  useEffect(() => {
    if (reduced) return
    import('gsap').then(({ gsap }) => { gsapRef.current = gsap })
  }, [reduced])

  // ── pause when tab hidden / hero offscreen ──
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    if (sectionRef.current) io.observe(sectionRef.current)
    return () => { document.removeEventListener('visibilitychange', onVis); io.disconnect() }
  }, [])

  // ── scene entrance timeline ──
  useEffect(() => {
    const gsap = gsapRef.current
    if (firstRun.current) { firstRun.current = false; return }
    if (!gsap || reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { animating.current = false } })
      tl.fromTo('[data-hero="eyebrow"]', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 })
        .fromTo('[data-hero="word"]', { yPercent: 110, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.06 }, '<0.05')
        .fromTo('[data-hero="sub"], [data-hero="cta"]', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, '<0.35')
        .fromTo('[data-hero="pack-main"]', { clipPath: 'inset(100% 0% 0% 0%)', y: 50, rotate: -4 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, rotate: 0, duration: 1.3 }, 0.1)
        .fromTo('[data-hero="pack-side"]', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.35)
        .fromTo('[data-hero="bowl"]', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.25)
        .fromTo('[data-hero="floater"]', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, stagger: 0.07, ease: 'back.out(1.6)' }, 0.3)
        .fromTo('[data-hero="info"]', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.7)
    }, sectionRef)
    return () => ctx.revert()
  }, [index, reduced])

  // ── go to scene with an exit animation ──
  const goTo = useCallback((next) => {
    const n = (next + heroScenes.length) % heroScenes.length
    if (n === index || animating.current) return
    elapsed.current = 0
    progressRefs.current.forEach((el, i) => el && (el.style.transform = `scaleX(${i < n ? 1 : 0})`))
    const gsap = gsapRef.current
    if (!gsap || reduced) { setIndex(n); return }
    animating.current = true
    gsap.timeline({ defaults: { ease: 'power3.in', duration: 0.45 }, onComplete: () => setIndex(n) })
      .to(sectionRef.current.querySelectorAll('[data-hero="word"]'), { yPercent: -110, stagger: 0.025 }, 0)
      .to(sectionRef.current.querySelectorAll('[data-hero="eyebrow"], [data-hero="sub"], [data-hero="cta"], [data-hero="info"]'), { opacity: 0, y: -10 }, 0)
      .to(sectionRef.current.querySelectorAll('[data-hero="pack-main"]'), { clipPath: 'inset(0% 0% 100% 0%)', y: -30 }, 0.05)
      .to(sectionRef.current.querySelectorAll('[data-hero="pack-side"], [data-hero="bowl"], [data-hero="floater"]'), { opacity: 0, y: 20, stagger: 0.03 }, 0)
  }, [index, reduced])

  // ── autoplay clock (rAF, no re-renders) ──
  useEffect(() => {
    if (!playing) return
    let raf, last = performance.now()
    const tick = (now) => {
      elapsed.current += now - last
      last = now
      const p = Math.min(1, elapsed.current / HERO_SCENE_MS)
      const bar = progressRefs.current[index]
      if (bar) bar.style.transform = `scaleX(${p})`
      if (p >= 1) goTo(index + 1)
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, index, goTo])

  // ── mouse-follow depth ──
  const onPointerMove = (e) => {
    if (!finePointer || reduced) return
    const r = sectionRef.current.getBoundingClientRect()
    sectionRef.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    sectionRef.current.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  const bringToFront = (slug) => {
    const cur = order[scene.id] || scene.products
    setOrder({ ...order, [scene.id]: [slug, ...cur.filter((s) => s !== slug)] })
  }

  // preload next scene's hero pack (only one scene's assets load at a time)
  useEffect(() => {
    if (!mounted) return
    const next = heroScenes[(index + 1) % heroScenes.length]
    const img = new Image()
    img.src = `/images/products/${next.products[0]}/pack-480.webp`
  }, [index, mounted])

  const headline = pick(scene.headline, scene.headlineTa)
  const words = headline.split(' ')

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Living Harvest — Ingredients in Motion"
      onPointerMove={onPointerMove}
      className="relative isolate overflow-hidden transition-colors duration-[1400ms] ease-[var(--ease-soft)]"
      style={{ backgroundColor: scene.bg, '--mx': 0, '--my': 0, '--accent': scene.accent }}
    >
      {/* layered background */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 transition-[background] duration-[1400ms]" style={{ background: `radial-gradient(ellipse 60% 70% at 72% 45%, ${scene.bg2} 0%, transparent 70%)` }} />
        <div className="kolam-bg absolute inset-0 opacity-[0.06]" />
        <svg className="absolute inset-x-0 bottom-0 h-[34%] w-full" viewBox="0 0 1440 300" preserveAspectRatio="none" style={{ transform: 'translate3d(calc(var(--mx) * -18px), 0, 0)', transition: 'transform .6s var(--ease-soft)' }}>
          <path d="M0 210 Q240 150 480 190 T960 170 T1440 160 V300 H0 Z" fill={scene.ink} opacity=".06" />
          <path d="M0 250 Q360 200 720 240 T1440 220 V300 H0 Z" fill={scene.ink} opacity=".07" />
          {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${60 + i * 100} 300 Q${70 + i * 100} 255 ${62 + i * 100} 230`} stroke={scene.ink} strokeOpacity=".08" strokeWidth="2" fill="none" />)}
        </svg>
      </div>

      <div className="container-x grid min-h-[calc(100svh-7.5rem)] items-center gap-6 pb-28 pt-8 md:pb-32 lg:min-h-[min(calc(92svh-7rem),900px)] lg:grid-cols-[1.02fr_1fr] lg:gap-4 lg:pb-28 lg:pt-6">
        {/* ── editorial text ── */}
        <div ref={textRef} className="relative z-10 order-2 lg:order-1" aria-live="polite">
          <h1 className="mb-6 inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-deep/80 md:text-xs">
            <span className="h-px w-8 bg-current" aria-hidden="true" />
            <span>{t('hero.h1')}</span>
          </h1>
          <p data-hero="eyebrow" className="eyebrow" style={{ color: scene.ink }}>
            {pick(scene.eyebrow, scene.eyebrowTa)} <span className="tamil ml-2 normal-case tracking-normal opacity-70" lang="ta">{lang === 'en' ? scene.eyebrowTa : ''}</span>
          </p>
          <h2 key={scene.id} className="display-xl mt-4 max-w-[13ch]" style={{ color: scene.ink }}>
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <span data-hero="word" className="inline-block will-change-transform">{w}{i < words.length - 1 && ' '}</span>
              </span>
            ))}
          </h2>
          <p data-hero="sub" className="mt-6 max-w-md text-lg leading-relaxed text-ink/80">{pick(scene.sub, scene.subTa)}</p>
          <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-3">
            <Button to={scene.cta.to} variant="primary" size="lg" magnetic>
              {pick(scene.cta.label, scene.cta.labelTa)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button to="/shop" variant="light" size="lg" magnetic>{t('hero.shop')}</Button>
            <Button to="/about-us" variant="link" className="ml-1 font-semibold">{t('hero.story')}</Button>
          </div>
          {/* From Soil to Kitchen micro-journey */}
          <ol className="mt-10 hidden max-w-md items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-deep/60 sm:flex" aria-label="From our soil to your kitchen">
            {JOURNEY.map((j, i) => (
              <li key={j} className="flex items-center gap-2">
                <span className="relative grid h-6 w-6 place-items-center rounded-full border border-deep/20 text-[0.6rem]" style={{ background: i <= index % 5 ? scene.accent : 'transparent', color: i <= index % 5 ? '#243D2B' : undefined }}>{i + 1}</span>
                <span>{j}</span>
                {i < JOURNEY.length - 1 && <span className="h-px w-3 bg-deep/20" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>

        {/* ── cinematic stage ── */}
        <div className="relative order-1 mx-auto w-full max-w-[min(620px,88vw)] lg:order-2 lg:max-w-[640px]">
          <div ref={stageRef} className="relative aspect-square" style={{ transform: 'translate3d(calc(var(--mx) * 10px), calc(var(--my) * 8px), 0)', transition: 'transform .8s var(--ease-soft)' }}>
            {/* sun disc + rotating kolam ring */}
            <div className="absolute inset-[7%] rounded-full transition-colors duration-[1400ms]" style={{ background: `radial-gradient(circle at 50% 40%, ${scene.bg2}, ${scene.bg} 72%)`, boxShadow: `inset 0 0 0 1px ${scene.ink}14` }} aria-hidden="true" />
            <svg className="animate-slow-spin absolute inset-[3%] opacity-25" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="96" fill="none" stroke={scene.ink} strokeWidth=".5" strokeDasharray="1 5" />
              {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={100 + 92 * Math.cos((i / 24) * Math.PI * 2)} cy={100 + 92 * Math.sin((i / 24) * Math.PI * 2)} r="1.2" fill={scene.ink} />)}
            </svg>

            {/* floating ingredients (depth parallax) */}
            {scene.floaters.map((f, i) => (
              <div key={`${scene.id}-${i}`} data-hero="floater" className="absolute z-40" style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${(f.w / 640) * 100}%`, transform: `translate3d(calc(var(--mx) * ${f.depth * 40}px), calc(var(--my) * ${f.depth * 30}px), 0)`, transition: 'transform .7s var(--ease-soft)' }} aria-hidden="true">
                <img src={`/images/ingredients/${f.src}.svg`} alt="" className={cn('w-full drop-shadow-[0_10px_12px_rgba(43,33,22,.18)]', fx && (i % 2 ? 'animate-drift' : 'animate-float'))} style={{ '--r': `${f.r}deg`, animationDelay: `${i * -1.3}s`, transform: `rotate(${f.r}deg)` }} />
              </div>
            ))}

            {/* bowl that receives the ingredient motion */}
            <div data-hero="bowl" className="absolute z-[25]" style={{ left: `${BOWL.left}%`, bottom: `${BOWL.bottom}%`, width: `${BOWL.width}%` }}>
              <HeroBowl material={scene.bowl.material} fill={scene.bowl.fill} className="w-full" />
            </div>

            {fx && <ParticleCanvas mode={scene.motion} colors={scene.particles} target={TARGET} active={playing} className="pointer-events-none absolute inset-0 z-[26] h-full w-full" />}

            {/* interactive product showcase */}
            <LayoutGroup id={scene.id}>
              {sceneProducts.slice(0, 3).map((p, slot) => {
                const [w, h] = PACK_SIZE[p.visual?.pack] || PACK_SIZE.pouch
                const isMain = slot === 0
                return (
                  <motion.button
                    key={`${scene.id}-${p.slug}`}
                    layout
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                    type="button"
                    data-hero={isMain ? 'pack-main' : 'pack-side'}
                    onClick={() => (isMain ? null : bringToFront(p.slug))}
                    tabIndex={isMain ? -1 : 0}
                    aria-hidden={isMain ? 'true' : undefined}
                    aria-label={isMain ? undefined : `Show ${p.name} in front`}
                    className={cn('absolute aspect-[320/450] origin-bottom outline-offset-4', SLOTS[slot], isMain ? 'cursor-default' : 'cursor-pointer transition-[filter] hover:brightness-105')}
                    style={{ aspectRatio: `${w}/${h}` }}
                  >
                    <Picture base={`/images/products/${p.slug}/pack`} widths={[240, 480]} sizes={isMain ? '(min-width:1024px) 300px, 45vw' : '200px'} width={w} height={h} alt={isMain ? `${p.name} pack` : ''} priority={index === 0 && isMain} imgClassName="object-contain drop-shadow-[0_30px_30px_rgba(43,33,22,.28)]" />
                  </motion.button>
                )
              })}
            </LayoutGroup>

            {/* product info chip */}
            {hero && (
              <div data-hero="info" className="glass absolute bottom-[1%] right-0 z-50 flex max-w-[min(300px,72%)] items-center gap-3 rounded-2xl p-2.5 pr-3 shadow-soft">
                <Link to={`/products/${hero.slug}`} className="min-w-0 flex-1 pl-1.5">
                  <span className="block truncate font-display text-[0.98rem] leading-tight text-deep">{pick(hero.name, hero.nameTa)}</span>
                  <span className="block text-xs text-muted">from <span className="font-semibold text-deep">{formatINR(hero.variants[0].price)}</span> · {hero.variants[0].label}</span>
                </Link>
                <button type="button" onClick={(e) => add(hero.variants[0].sku, 1, stageRef.current?.querySelector('[data-hero="pack-main"] img'))} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-deep text-ivory transition hover:bg-forest" aria-label={`Add ${hero.name} ${hero.variants[0].label} to cart`}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── controls: category tabs w/ progress, prev/next, pause ── */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="container-x flex items-end gap-3 pb-5 md:pb-7 md:pr-24">
          <div role="tablist" aria-label="Hero collections" className="scrollbar-none flex flex-1 gap-1.5 overflow-x-auto md:gap-2">
            {heroScenes.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                type="button"
                aria-selected={i === index}
                aria-controls={undefined}
                onClick={() => goTo(i)}
                className={cn('group min-w-[92px] flex-1 rounded-xl px-2 pb-2 pt-1.5 text-left transition md:min-w-0', i === index ? 'bg-ivory/70' : 'hover:bg-ivory/40')}
              >
                <span className="block truncate text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-deep/80 md:text-[0.72rem]">{['Turmeric', 'Oils', 'Millets', 'Dal & Pulses', 'Sweeteners', 'Paruppu'][i]}</span>
                <span className="hero-progress mt-1.5 block h-[3px] overflow-hidden rounded-full bg-deep/15">
                  <span ref={(el) => (progressRefs.current[i] = el)} className="block h-full rounded-full bg-deep" style={{ transform: `scaleX(${i < index ? 1 : 0})`, transformOrigin: 'left' }} />
                </span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" onClick={() => goTo(index - 1)} className="grid h-11 w-11 place-items-center rounded-full bg-ivory/80 text-deep shadow-soft transition hover:bg-ivory" aria-label={t('hero.prev')}><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => goTo(index + 1)} className="grid h-11 w-11 place-items-center rounded-full bg-ivory/80 text-deep shadow-soft transition hover:bg-ivory" aria-label={t('hero.next')}><ChevronRight className="h-5 w-5" /></button>
            <button type="button" onClick={() => setUserPaused((p) => !p)} className="grid h-11 w-11 place-items-center rounded-full bg-deep text-ivory shadow-soft transition hover:bg-forest" aria-label={autoplay ? t('hero.pause') : t('hero.play')} aria-pressed={!autoplay}>
              {autoplay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">Scene {index + 1} of {heroScenes.length}: {scene.headline}</p>

      {/* scroll cue */}
      <div className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex" aria-hidden="true">
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-deep/50">{t('hero.scroll')}</span>
        <span className="relative h-10 w-px overflow-hidden bg-deep/15"><span className="absolute inset-x-0 top-0 h-1/2 bg-deep/60" style={{ animation: 'scroll-cue 1.8s ease-in-out infinite' }} /></span>
      </div>
    </section>
  )
}
