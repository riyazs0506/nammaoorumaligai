import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Send, Sparkles, X } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Picture from '../ui/Picture.jsx'
import { useUiStore } from '../../stores/uiStore.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useFocusTrap } from '../../hooks/useMisc.js'
import { planBasket, ASSISTANT_EXAMPLES } from '../../utils/assistant.js'
import { formatINR } from '../../utils/format.js'

/** Floating rule-based Smart Grocery Assistant. */
export function AssistantPanel({ embedded = false }) {
  const products = useProducts()
  const { addMany } = useAddToCart()
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Vanakkam! Tell me your budget or what you need — e.g. “monthly groceries under ₹1,500” — and I will build a basket from our catalogue.' },
  ])

  const ask = (text) => {
    const q = text.trim()
    if (!q) return
    const plan = planBasket(q, products)
    setMessages((m) => [...m, { from: 'user', text: q }, { from: 'bot', text: plan.summary, plan }])
    setInput('')
  }

  return (
    <div className={embedded ? 'flex h-full flex-col' : 'flex h-full max-h-[min(640px,80vh)] flex-col'}>
      <div className="flex-1 space-y-4 overflow-y-auto p-5" data-lenis-prevent aria-live="polite">
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={m.from === 'user' ? 'ml-10 rounded-2xl rounded-br-md bg-deep px-4 py-3 text-sm text-ivory' : 'mr-6 rounded-2xl rounded-bl-md bg-cream px-4 py-3 text-sm text-deep'}>
            <p>{m.text}</p>
            {m.plan?.basket.length > 0 && (
              <div className="mt-3 space-y-2">
                {m.plan.basket.map((b) => (
                  <Link key={b.variant.sku} to={`/products/${b.product.slug}`} className="flex items-center gap-3 rounded-xl bg-ivory p-2 hover:bg-white">
                    <span className="h-10 w-10 overflow-hidden rounded-lg bg-paper"><Picture base={b.product.images[0]} alt="" widths={[400]} sizes="40px" /></span>
                    <span className="flex-1 text-xs"><span className="block font-semibold">{b.product.name}</span>{b.variant.label} × {b.qty}</span>
                    <span className="text-xs font-semibold tabular-nums">{formatINR(b.variant.price * b.qty)}</span>
                  </Link>
                ))}
                <Button size="sm" className="mt-1 w-full" onClick={() => addMany(m.plan.basket.map((b) => ({ sku: b.variant.sku, qty: b.qty })))}>Add all to cart · {formatINR(m.plan.total)}</Button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
      <div className="border-t border-line p-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {ASSISTANT_EXAMPLES.map((e) => (
            <button key={e} type="button" onClick={() => ask(e)} className="rounded-full border border-line px-3 py-1 text-xs text-deep hover:border-deep">{e}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(input) }} className="flex gap-2">
          <label htmlFor="assistant-input" className="sr-only">Ask the grocery assistant</label>
          <input id="assistant-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. millets under ₹500" className="field h-11 flex-1" data-autofocus />
          <Button type="submit" size="icon" aria-label="Send"><Send className="h-4 w-4" /></Button>
        </form>
        <p className="mt-2 text-[0.7rem] text-muted">Rule-based demo assistant — no AI service or personal data used.</p>
      </div>
    </div>
  )
}

export default function GroceryAssistant() {
  const open = useUiStore((s) => s.assistantOpen)
  const setOpen = useUiStore((s) => s.setAssistantOpen)
  const ref = useFocusTrap(open, () => setOpen(false))
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="assistant-panel" aria-label="Open Smart Grocery Assistant" className="group fixed bottom-24 right-4 z-40 inline-flex h-14 w-14 items-center justify-center gap-2 overflow-hidden rounded-full bg-forest text-sm font-semibold text-ivory shadow-lift transition-[width,background] duration-500 ease-[var(--ease-soft)] hover:bg-deep md:bottom-6 md:right-6 md:hover:w-[13.5rem] md:focus-visible:w-[13.5rem]">
        <Sparkles className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        <span className="hidden whitespace-nowrap md:group-hover:inline md:group-focus-visible:inline" aria-hidden="true">Grocery Assistant</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.section ref={ref} id="assistant-panel" role="dialog" aria-label="Smart Grocery Assistant" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-x-3 bottom-24 z-[70] origin-bottom-right overflow-hidden rounded-[1.8rem] bg-ivory shadow-lift ring-1 ring-line md:inset-x-auto md:bottom-24 md:right-6 md:w-[400px]">
            <header className="flex items-center justify-between bg-deep px-5 py-4 text-ivory">
              <div>
                <p className="font-display text-lg text-ivory">Smart Grocery Assistant</p>
                <p className="text-xs text-sage">Budget-aware basket builder</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ivory/10" aria-label="Close assistant"><X className="h-5 w-5" /></button>
            </header>
            <AssistantPanel />
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
