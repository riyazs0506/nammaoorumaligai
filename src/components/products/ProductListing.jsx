import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { SlidersHorizontal, X, SearchX } from 'lucide-react'
import ProductCard from './ProductCard.jsx'
import Button from '../ui/Button.jsx'
import { Drawer } from '../ui/Overlay.jsx'
import { EmptyState } from '../ui/Bits.jsx'
import { useCategories } from '../../hooks/useCatalog.js'
import { useT } from '../../hooks/useT.js'
import { searchProducts } from '../../utils/search.js'
import { cn } from '../../utils/format.js'

const PAGE = 12
export const SORTS = [
  ['popular', 'Most popular'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['discount', 'Biggest savings'],
  ['name', 'Name A–Z'],
]
const PRICE_BANDS = [
  ['0-100', 'Under ₹100'],
  ['100-250', '₹100 – ₹250'],
  ['250-500', '₹250 – ₹500'],
  ['500-99999', 'Above ₹500'],
]

const list = (v) => (v ? v.split(',').filter(Boolean) : [])
const minPrice = (p) => Math.min(...p.variants.map((v) => v.price))
const inStock = (p) => p.variants.some((v) => v.stock > 0)

/** Apply URL filters to a product list. */
export function useFilteredProducts(base, { lockCategory, query } = {}) {
  const [params] = useSearchParams()
  const cats = lockCategory ? [] : list(params.get('category'))
  const sizes = list(params.get('size'))
  const prices = list(params.get('price'))
  const stock = params.get('stock') === '1'
  const sort = params.get('sort') || (query ? 'relevance' : 'popular')

  const result = useMemo(() => {
    let out = query ? searchProducts(query, base) : [...base]
    if (cats.length) out = out.filter((p) => cats.includes(p.category))
    if (sizes.length) out = out.filter((p) => p.variants.some((v) => sizes.includes(v.label)))
    if (prices.length) out = out.filter((p) => prices.some((b) => { const [lo, hi] = b.split('-').map(Number); const m = minPrice(p); return m >= lo && m < hi }))
    if (stock) out = out.filter(inStock)
    const sorters = {
      popular: (a, b) => b.popularity - a.popularity,
      'price-asc': (a, b) => minPrice(a) - minPrice(b),
      'price-desc': (a, b) => minPrice(b) - minPrice(a),
      discount: (a, b) => b.discount - a.discount,
      name: (a, b) => a.name.localeCompare(b.name),
    }
    if (sorters[sort]) out.sort(sorters[sort])
    return out
  }, [base, query, cats.join(), sizes.join(), prices.join(), stock, sort]) // eslint-disable-line react-hooks/exhaustive-deps

  return { result, cats, sizes, prices, stock, sort }
}

function FilterGroup({ title, children }) {
  return (
    <fieldset className="border-b border-line py-5 first:pt-0">
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-deep">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  )
}

function Check({ checked, onChange, label, count }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/85 hover:text-deep">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded border-line accent-[#34513B]" />
      <span className="flex-1">{label}</span>
      {count != null && <span className="text-xs text-muted">{count}</span>}
    </label>
  )
}

function Filters({ base, lockCategory, state, toggle, set }) {
  const categories = useCategories()
  const { pick } = useT()
  const sizes = useMemo(() => {
    const m = new Map()
    base.forEach((p) => p.variants.forEach((v) => m.set(v.label, { label: v.label, n: v.size * (v.unit === 'ml' ? 1.0001 : 1) })))
    return [...m.values()].sort((a, b) => a.n - b.n).map((x) => x.label)
  }, [base])
  return (
    <div>
      {!lockCategory && (
        <FilterGroup title="Category">
          {[...categories].sort((a, b) => a.order - b.order).map((c) => (
            <Check key={c.slug} checked={state.cats.includes(c.slug)} onChange={() => toggle('category', c.slug)} label={pick(c.name, c.nameTa)} count={base.filter((p) => p.category === c.slug).length} />
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Price">
        {PRICE_BANDS.map(([k, label]) => <Check key={k} checked={state.prices.includes(k)} onChange={() => toggle('price', k)} label={label} />)}
      </FilterGroup>
      <FilterGroup title="Weight / volume">
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button key={s} type="button" aria-pressed={state.sizes.includes(s)} onClick={() => toggle('size', s)} className={cn('rounded-full border px-3 py-1.5 text-xs font-medium transition', state.sizes.includes(s) ? 'border-deep bg-deep text-ivory' : 'border-line text-deep hover:border-deep')}>{s}</button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Availability">
        <Check checked={state.stock} onChange={() => set('stock', state.stock ? null : '1')} label="In stock only" />
      </FilterGroup>
    </div>
  )
}

/**
 * Product listing with filters, sort, active-filter chips, mobile filter drawer
 * and "load more". Filter state lives in the URL so results are shareable.
 */
export default function ProductListing({ products: base, lockCategory, query, emptyAction }) {
  const [params, setParams] = useSearchParams()
  const state = useFilteredProducts(base, { lockCategory, query })
  const { result } = state
  const [shown, setShown] = useState(PAGE)
  const [drawer, setDrawer] = useState(false)
  const categories = useCategories()
  const { t } = useT()

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (value == null || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
    setShown(PAGE)
  }
  const toggle = (key, value) => {
    const cur = list(params.get(key))
    set(key, (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]).join(','))
  }
  const clearAll = () => {
    const next = new URLSearchParams()
    if (params.get('q')) next.set('q', params.get('q'))
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const chips = [
    ...state.cats.map((c) => ({ key: 'category', value: c, label: categories.find((x) => x.slug === c)?.name || c })),
    ...state.prices.map((p) => ({ key: 'price', value: p, label: PRICE_BANDS.find((b) => b[0] === p)?.[1] || p })),
    ...state.sizes.map((s) => ({ key: 'size', value: s, label: s })),
    ...(state.stock ? [{ key: 'stock', value: '1', label: 'In stock' }] : []),
  ]

  const filterProps = { base, lockCategory, state, toggle, set }

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28"><Filters {...filterProps} /></div>
      </aside>

      <div>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-sm text-muted" role="status" aria-live="polite"><span className="font-semibold text-deep">{result.length}</span> {result.length === 1 ? 'product' : 'products'}</p>
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawer(true)}><SlidersHorizontal className="h-4 w-4" />{t('common.filters')}{chips.length > 0 && ` (${chips.length})`}</Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">{t('common.sort')}</span>
            <select value={state.sort} onChange={(e) => set('sort', e.target.value)} className="field h-9 w-auto py-0 pr-8 text-sm">
              {query && <option value="relevance">Relevance</option>}
              {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>

        {chips.length > 0 && (
          <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={c.key + c.value}>
                <button type="button" onClick={() => (c.key === 'stock' ? set('stock', null) : toggle(c.key, c.value))} className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1.5 text-xs font-medium text-deep hover:bg-gold" aria-label={`Remove filter ${c.label}`}>
                  {c.label}<X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li><button type="button" onClick={clearAll} className="text-xs font-semibold text-deep underline underline-offset-4">{t('common.clearAll')}</button></li>
          </ul>
        )}

        {result.length === 0 ? (
          <EmptyState icon={SearchX} title="No products match these filters" body={query ? `Nothing found for “${query}”. Try another spelling — English, Tamil or Tanglish all work.` : 'Try removing a filter or two.'} action={chips.length ? <Button onClick={clearAll}>{t('common.clearAll')}</Button> : emptyAction} />
        ) : (
          <>
            <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
              <AnimatePresence initial={false}>
                {result.slice(0, shown).map((p, i) => (
                  <motion.li key={p.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.025 }}>
                    <ProductCard product={p} priority={i < 3} className="h-full" />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            {shown < result.length && (
              <div className="mt-12 flex flex-col items-center gap-3">
                <p className="text-sm text-muted">Showing {Math.min(shown, result.length)} of {result.length}</p>
                <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>{t('common.loadMore')}</Button>
              </div>
            )}
          </>
        )}
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} title={t('common.filters')} side="left" footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={clearAll}>{t('common.clearAll')}</Button>
          <Button className="flex-1" onClick={() => setDrawer(false)}>Show {result.length} products</Button>
        </div>
      }>
        <div className="p-6"><Filters {...filterProps} /></div>
      </Drawer>
    </div>
  )
}

