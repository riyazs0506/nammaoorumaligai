import { useState } from 'react'
import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import { ArticleCard } from '../../components/home/Cards.jsx'
import { articles } from '../../data/articles.js'
import { useProductStore } from '../../stores/productStore.js'
import { cn } from '../../utils/format.js'

export default function Journal() {
  const status = useProductStore((s) => s.articleStatus)
  const list = articles.filter((a) => status[a.slug] !== 'draft').sort((a, b) => b.date.localeCompare(a.date))
  const cats = ['All', ...new Set(list.map((a) => a.category))]
  const [cat, setCat] = useState('All')
  const shown = list.filter((a) => cat === 'All' || a.category === cat)
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/journal', label: 'Journal' }]
  return (
    <>
      <Seo title="Namma Ooru Journal — Guides to Millets, Oils, Turmeric & Dal" description="Guides and stories from Namma Ooru Maligai: Erode turmeric, cold-pressed oils, millets, Nattu Sakkarai vs Karupatti and how to store dals." path="/journal" breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="Stories, guides & kitchen notes" title="Namma Ooru Journal" titleTa="நம்ம ஊரு இதழ்" intro="Practical guides to the traditional groceries on our shelves — what they are, how to choose them and how to cook with them." />
      <section className="container-x py-12" aria-label="Articles">
        <div className="scrollbar-none mb-10 flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter articles">
          {cats.map((c) => <button key={c} role="tab" type="button" aria-selected={cat === c} onClick={() => setCat(c)} className={cn('whitespace-nowrap rounded-full border px-4 py-1.5 text-sm', cat === c ? 'border-deep bg-deep text-ivory' : 'border-line hover:border-deep')}>{c}</button>)}
        </div>
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
          {shown.map((a, i) => <ArticleCard key={a.slug} article={a} featured={i === 0 && cat === 'All'} />)}
        </div>
      </section>
    </>
  )
}
