import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

/** SSR-safe media query (false on the server and first render). */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')

/** True after the first client render (use to avoid hydration mismatches). */
export function useMounted() {
  const [m, setM] = useState(false)
  useEffect(() => setM(true), [])
  return m
}

/** Lock page scroll while an overlay is open (also pauses Lenis). */
export function useLockBody(locked) {
  useEffect(() => {
    if (!locked) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.__lenis?.stop()
    return () => {
      document.documentElement.style.overflow = prev
      window.__lenis?.start()
    }
  }, [locked])
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Traps focus inside `ref` while active, closes on Escape, restores focus on close. */
export function useFocusTrap(active, onClose) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!active) return
    const prevFocus = document.activeElement
    const node = ref.current
    const first = () => node?.querySelectorAll(FOCUSABLE)[0]
    const t = setTimeout(() => (node?.querySelector('[data-autofocus]') || first() || node)?.focus(), 30)
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current?.() }
      if (e.key !== 'Tab' || !node) return
      const els = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!els.length) return
      const f = els[0], l = els[els.length - 1]
      if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus() }
      else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      prevFocus?.focus?.()
    }
  }, [active])
  return ref
}

/** Adds .is-visible to the element once it scrolls into view. */
export function useInView(options = { rootMargin: '0px 0px -10% 0px' }) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, options)
    io.observe(el)
    return () => io.disconnect()
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, inView]
}
