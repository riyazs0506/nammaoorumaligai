import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import ProductListing from '../../components/products/ProductListing.jsx'
import Button from '../../components/ui/Button.jsx'
import { useProducts } from '../../hooks/useCatalog.js'
import { useUiStore } from '../../stores/uiStore.js'
import { POPULAR_SEARCHES } from '../../utils/search.js'
import { track, EVENTS } from '../../utils/analytics.js'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [input, setInput] = useState(q)
  const products = useProducts()
  const addRecent = useUiStore((s) => s.addRecentSearch)
  useEffect(() => setInput(q), [q])
  useEffect(() => { if (q) track(EVENTS.SEARCH, { search_term: q }) }, [q])

  const submit = (term) => {
    const next = new URLSearchParams()
    if (term.trim()) { next.set('q', term.trim()); addRecent(term.trim()) }
    setParams(next)
  }

  return (
    <>
      <Seo title={q ? `Search results for “${q}”` : 'Search'} description="Search Namma Ooru Maligai in English, Tamil or Tanglish." noindex />
      <header className="bg-cream/70 py-12 md:py-16">
        <div className="container-x">
          <p className="eyebrow">Search · English · தமிழ் · Tanglish</p>
          <h1 className="display-md mt-3">{q ? <>Results for “{q}”</> : 'Search the maligai'}</h1>
          <form role="search" className="mt-6 flex max-w-2xl gap-2" onSubmit={(e) => { e.preventDefault(); submit(input) }}>
            <label htmlFor="search-page-input" className="sr-only">Search products</label>
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input id="search-page-input" type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Try toor, manjal, கொள்ளு, nallennai…" className="field h-12 pl-12" />
            </div>
            <Button type="submit" size="lg" className="h-12">Search</Button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Popular searches">
            {POPULAR_SEARCHES.map((s) => <li key={s}><button type="button" onClick={() => submit(s)} className="rounded-full border border-line bg-ivory px-3 py-1 hover:border-deep">{s}</button></li>)}
          </ul>
        </div>
      </header>
      <section className="container-x py-12" aria-label="Search results">
        <ProductListing key={q} products={products} query={q || undefined} emptyAction={<Button to="/shop">Browse all products</Button>} />
      </section>
    </>
  )
}
