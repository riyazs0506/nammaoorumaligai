import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Lenis smooth scrolling wired to GSAP ScrollTrigger. Loaded after first paint,
 * skipped for reduced-motion users and touch devices (native momentum is better).
 */
export default function SmoothScroll() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(pointer: coarse)').matches) return
    let lenis
    let cancelled = false
    let tick
    ;(async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
      window.__lenis = lenis
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    })()
    return () => {
      cancelled = true
      if (lenis) {
        import('gsap').then(({ gsap }) => tick && gsap.ticker.remove(tick))
        lenis.destroy()
        window.__lenis = undefined
      }
    }
  }, [])

  // scroll to top (or #hash) on navigation
  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) return void setTimeout(() => (window.__lenis ? window.__lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView()), 60)
    }
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])

  return null
}
