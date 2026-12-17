import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Link2, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import Seo from '../../components/seo/Seo.jsx'
import Picture from '../../components/ui/Picture.jsx'
import { Breadcrumbs } from '../../components/ui/Bits.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import { ArticleCard, stockWidths } from '../../components/home/Cards.jsx'
import NotFound from './NotFound.jsx'
import { articleImage, getArticle } from '../../data/articles.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useProductStore } from '../../stores/productStore.js'
import { articleLd } from '../../utils/structuredData.js'
import { SITE } from '../../config/site.js'
import { cn, formatDate } from '../../utils/format.js'

export default function Article() {
  const { slug } = useParams()
  const article = getArticle(slug)
  const status = useProductStore((s) => s.articleStatus[slug])
  const products = useProducts()
  const [active, setActive] = useState(article?.sections[0]?.id)

  useEffect(() => {
    if (!article) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -60% 0px' })
    article.sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [article])

  if (!article || status === 'draft') return <NotFound />
  const base = articleImage(article)
  const url = `${SITE.url}/journal/${slug}`
  const items = article.products.map((s) => products.find((p) => p.slug === s)).filter(Boolean).slice(0, 4)
  const related = (article.related || []).map(getArticle).filter(Boolean)
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/journal', label: 'Journal' }, { to: `/journal/${slug}`, label: article.title }]

  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: article.title, url }) } catch { /* cancelled */ } }
    else { await navigator.clipboard?.writeText(url); toast.success('Link copied') }
  }

  return (
    <>
      <Seo title={article.title} description={article.description} path={`/journal/${slug}`} type="article" image={`${base}-800.webp`} breadcrumbs={crumbs} jsonLd={articleLd(article, base)} />
      <article>
        <header className="container-x max-w-4xl pb-10 pt-8 text-center">
          <Breadcrumbs items={crumbs} className="mb-10 flex justify-center" />
          <p className="eyebrow">{article.category}</p>
          <h1 className="display-lg mt-4">{article.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-ink/75">{article.description}</p>
          <p className="mt-6 text-sm text-muted">{article.author} · <time dateTime={article.date}>{formatDate(article.date)}</time> · {article.readingTime} min read</p>
        </header>
        <div className="container-x">
          <div className="relative aspect-[21/9] overflow-hidden rounded-[2rem]">
            <Picture base={base} widths={stockWidths(base)} alt="" priority sizes="100vw" width={1600} height={686} className="absolute inset-0" />
          </div>
          <p className="mt-2 text-xs text-muted">Illustrative photograph. See <a href="/about-us#credits" className="underline">photo credits</a>.</p>
        </div>

        <div className="container-x grid gap-12 py-14 lg:grid-cols-[240px_1fr_220px]">
          <nav aria-label="Table of contents" className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep">In this article</p>
            <ol className="mt-4 space-y-2 border-l border-line text-sm">
              {article.sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className={cn('-ml-px block border-l-2 py-1 pl-4 transition', active === s.id ? 'border-forest font-medium text-deep' : 'border-transparent text-muted hover:text-deep')}>{s.heading}</a></li>
              ))}
            </ol>
          </nav>
          <div className="prose-nom max-w-[68ch]">
            {article.sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2>{s.heading}</h2>
                {s.body.map((p, n) => <p key={n}>{p}</p>)}
              </section>
            ))}
            <p className="!mt-12 text-sm text-muted">This article is general information written for the Namma Ooru Maligai demo. It does not make health or medical claims.</p>
          </div>
          <aside className="space-y-3 lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep">Share</p>
            <button type="button" onClick={share} className="flex w-full items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-deep"><Share2 className="h-4 w-4" />Share article</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="flex w-full items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-deep">Share on WhatsApp</a>
            <button type="button" onClick={async () => { await navigator.clipboard?.writeText(url); toast.success('Link copied') }} className="flex w-full items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-deep"><Link2 className="h-4 w-4" />Copy link</button>
          </aside>
        </div>
      </article>

      {items.length > 0 && (
        <section aria-labelledby="art-products" className="bg-cream/60 py-16">
          <div className="container-x">
            <h2 id="art-products" className="display-md mb-8">Products in this article</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((p) => <li key={p.id}><ProductCard product={p} className="h-full" /></li>)}</ul>
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="art-related" className="container-x py-16">
          <h2 id="art-related" className="display-md mb-8">Keep reading</h2>
          <div className="grid gap-8 md:grid-cols-3">{related.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
        </section>
      )}
    </>
  )
}
