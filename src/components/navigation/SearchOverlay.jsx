import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clock, Mic, Search, TrendingUp, X } from 'lucide-react'
import Picture from '../ui/Picture.jsx'
import { useUiStore } from '../../stores/uiStore.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useFocusTrap, useLockBody, useMounted } from '../../hooks/useMisc.js'
import { useT } from '../../hooks/useT.js'
import { searchProducts, POPULAR_SEARCHES } from '../../utils/search.js'
import { formatINR } from '../../utils/format.js'
import { track, EVENTS } from '../../utils/analytics.js'

/** Full-screen search with live suggestions, recent searches and optional Tamil voice input. */
export default function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen)
  const setOpen = useUiStore((s) => s.setSearchOpen)
  const recent = useUiStore((s) => s.recentSearches)
  const addRecent = useUiStore((s) => s.addRecentSearch)
  const clearRecent = useUiStore((s) => s.clearRecentSearches)
  const products = useProducts()
  const navigate = useNavigate()
  const { t } = useT()
  const mounted = useMounted()
  const [q, setQ] = useState('')
  const [listening, setListening] = useState(false)
  const recRef = useRef(null)
  const close = () => setOpen(false)
  const ref = useFocusTrap(open, close)
  useLockBody(open)
  useEffect(() => { if (!open) { setQ(''); recRef.current?.abort?.() } }, [open])

  const results = useMemo(() => (q.trim().length > 0 ? searchProducts(q, products).slice(0, 6) : []), [q, products])
  const voiceSupported = mounted && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)

  const go = (term) => {
    const s = term.trim()
    if (!s) return
    addRecent(s)
    track(EVENTS.SEARCH, { search_term: s })
    close()
    navigate(`/search?q=${encodeURIComponent(s)}`)
  }

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = 'ta-IN'
    rec.interimResults = true
    rec.onresult = (e) => setQ([...e.results].map((r) => r[0].transcript).join(''))
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  if (!mounted) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] bg-cream/97 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div ref={ref} role="dialog" aria-modal="true" aria-label={t('common.search')} className="container-x h-full overflow-y-auto pb-16 pt-6 md:pt-16" data-lenis-prevent>
            <div className="flex justify-end">
              <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full bg-ivory shadow-soft" aria-label="Close search"><X className="h-5 w-5" /></button>
            </div>
            <motion.form initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05, duration: 0.4 }} onSubmit={(e) => { e.preventDefault(); go(q) }} role="search" className="mx-auto mt-4 max-w-3xl">
              <label htmlFor="site-search" className="eyebrow">{t('common.search')} · English, தமிழ், Tanglish</label>
              <div className="mt-3 flex items-center gap-3 border-b-2 border-deep pb-3">
                <Search className="h-7 w-7 shrink-0 text-deep" aria-hidden="true" />
                <input id="site-search" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.searchPlaceholder')} autoComplete="off" className="w-full bg-transparent font-display text-2xl text-deep outline-none placeholder:text-muted/60 md:text-4xl" aria-controls="search-suggestions" />
                {voiceSupported && (
                  <button type="button" onClick={listening ? () => recRef.current?.stop() : startVoice} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${listening ? 'bg-terracotta-deep text-ivory' : 'bg-ivory text-deep'} shadow-soft`} aria-label={listening ? 'Stop voice search' : 'Search by voice (Tamil)'} aria-pressed={listening}>
                    <Mic className="h-5 w-5" />
                  </button>
                )}
              </div>
              {listening && <p className="mt-2 text-sm text-earth" role="status">Listening in Tamil… speak a product name</p>}
            </motion.form>

            <div id="search-suggestions" className="mx-auto mt-10 max-w-3xl" aria-live="polite">
              {q.trim() ? (
                results.length ? (
                  <ul className="grid gap-2">
                    {results.map((p, i) => (
                      <motion.li key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                        <Link to={`/products/${p.slug}`} onClick={() => { addRecent(q); close() }} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-ivory">
                          <span className="h-14 w-14 overflow-hidden rounded-xl bg-paper"><Picture base={p.images[0]} alt="" widths={[400]} sizes="56px" /></span>
                          <span className="flex-1">
                            <span className="block font-display text-lg text-deep">{p.name}</span>
                            <span className="tamil block text-sm text-earth" lang="ta">{p.nameTa}</span>
                          </span>
                          <span className="text-sm font-semibold text-deep">{formatINR(p.variants[0].price)}</span>
                        </Link>
                      </motion.li>
                    ))}
                    <li><button type="button" onClick={() => go(q)} className="mt-2 text-sm font-semibold text-deep underline underline-offset-4">See all results for “{q}”</button></li>
                  </ul>
                ) : (
                  <p className="text-muted">No products match “{q}”. Try “toor”, “manjal”, “கொள்ளு” or “nallennai”.</p>
                )
              ) : (
                <div className="grid gap-10 md:grid-cols-2">
                  {recent.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between"><h2 className="eyebrow flex items-center gap-2"><Clock className="h-3.5 w-3.5" />Recent searches</h2><button type="button" onClick={clearRecent} className="text-xs text-muted underline">Clear</button></div>
                      <ul className="mt-4 flex flex-wrap gap-2">{recent.map((r) => <li key={r}><button type="button" onClick={() => go(r)} className="rounded-full bg-ivory px-4 py-2 text-sm shadow-soft hover:bg-white">{r}</button></li>)}</ul>
                    </div>
                  )}
                  <div>
                    <h2 className="eyebrow flex items-center gap-2"><TrendingUp className="h-3.5 w-3.5" />Popular searches</h2>
                    <ul className="mt-4 flex flex-wrap gap-2">{POPULAR_SEARCHES.map((r) => <li key={r}><button type="button" onClick={() => go(r)} className="rounded-full border border-line px-4 py-2 text-sm hover:border-deep">{r}</button></li>)}</ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
