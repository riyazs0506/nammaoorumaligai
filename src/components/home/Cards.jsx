import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, Plus, Users } from 'lucide-react'
import Picture from '../ui/Picture.jsx'
import Button from '../ui/Button.jsx'
import { Badge } from '../ui/Bits.jsx'
import { categoryPhoto } from '../../data/categories.js'
import { comboImage } from '../../data/combos.js'
import { recipeImage } from '../../data/recipes.js'
import { articleImage } from '../../data/articles.js'
import { findVariant } from '../../stores/productStore.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useT } from '../../hooks/useT.js'
import { cn, formatDate, formatINR } from '../../utils/format.js'

export const stockWidths = (base) => (base.includes('/stock/') ? [400, 800, 1600] : base.includes('/journal/') ? [600, 1200] : [400, 800])

export function CategoryCard({ category, count, className, large }) {
  const { pick } = useT()
  const base = categoryPhoto(category)
  return (
    <Link to={`/categories/${category.slug}`} className={cn('group relative isolate flex overflow-hidden rounded-[1.8rem] bg-deep text-ivory', large ? 'min-h-[420px]' : 'min-h-[300px]', className)}>
      <Picture base={base} alt="" widths={stockWidths(base)} sizes={large ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 25vw, 50vw'} width={800} height={600} className="absolute inset-0 -z-10" imgClassName="transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.07]" />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-deep/90 via-deep/30 to-deep/0 transition-opacity duration-700 group-hover:opacity-90" />
      <span className="flex w-full flex-col justify-end p-6">
        {category.signature && <Badge tone="gold" className="mb-auto self-start">Signature</Badge>}
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em]" style={{ color: category.theme.accent }}>{category.tagline}</span>
        <span className={cn('mt-2 font-display leading-tight text-ivory', large ? 'text-4xl' : 'text-2xl')}>{pick(category.name, category.nameTa)}</span>
        <span className="tamil mt-1 text-sm text-ivory/70" lang="ta">{category.nameTa}</span>
        <span className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ivory/75">{count} products</span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ivory/15 backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-gold group-hover:text-deep"><ArrowUpRight className="h-4 w-4" /></span>
        </span>
      </span>
    </Link>
  )
}

export function ComboCard({ combo, className }) {
  const products = useProducts()
  const { addCombo } = useAddToCart()
  const { pick } = useT()
  const ref = useRef(null)
  const parts = combo.items.map((i) => ({ ...i, ...findVariant(products, i.sku) })).filter((x) => x.variant)
  const worth = parts.reduce((s, x) => s + x.variant.price * x.qty, 0)
  const save = Math.max(0, worth - combo.price)
  const out = parts.some((x) => x.variant.stock < x.qty)
  return (
    <article className={cn('group flex flex-col overflow-hidden rounded-[1.8rem] bg-ivory shadow-[var(--shadow-inner-line)] transition-shadow duration-500 hover:shadow-lift', className)}>
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        <Picture ref={ref} base={comboImage(combo.slug)} alt={`${combo.name} — combo pack`} sizes="(min-width:1024px) 33vw, 90vw" width={800} height={600} imgClassName="transition-transform duration-[1200ms] group-hover:scale-105" />
        {combo.badge && <Badge tone="forest" className="absolute left-4 top-4">{combo.badge}</Badge>}
        {save > 0 && <Badge tone="terracotta" className="absolute right-4 top-4">Save {formatINR(save)}</Badge>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl">{pick(combo.name, combo.nameTa)}</h3>
        <p className="tamil text-sm text-earth" lang="ta">{combo.nameTa}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{combo.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5 text-xs">
          {parts.map((x) => (
            <li key={x.sku}><Link to={`/products/${x.slug}`} className="inline-block rounded-full bg-cream px-2.5 py-1 text-deep hover:bg-gold-soft">{x.product.name} · {x.variant.label}{x.qty > 1 ? ` ×${x.qty}` : ''}</Link></li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-6">
          <p>
            <span className="block font-display text-2xl text-deep">{formatINR(combo.price)}</span>
            {save > 0 && <span className="text-sm text-muted line-through">{formatINR(worth)}</span>}
          </p>
          <Button onClick={() => addCombo(combo.id, ref.current)} disabled={out} size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />{out ? 'Out of stock' : 'Add combo'}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function RecipeCard({ recipe, className }) {
  const { pick } = useT()
  const base = recipeImage(recipe)
  return (
    <Link to={`/recipes/${recipe.slug}`} className={cn('group block', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-paper">
        <Picture base={base} alt={`${recipe.title} — sample recipe`} widths={stockWidths(base)} sizes="(min-width:1024px) 25vw, 60vw" width={800} height={1000} imgClassName="transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
        <span className="absolute inset-x-3 bottom-3 flex gap-2 text-xs">
          <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-deep"><Clock className="h-3 w-3" aria-hidden="true" />{recipe.time} min</span>
          <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-deep"><Users className="h-3 w-3" aria-hidden="true" />Serves {recipe.servings}</span>
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl transition group-hover:text-forest">{pick(recipe.title, recipe.titleTa)}</h3>
      <p className="tamil text-sm text-earth" lang="ta">{recipe.titleTa}</p>
      <p className="mt-1.5 line-clamp-2 text-sm text-muted">{recipe.description}</p>
    </Link>
  )
}

export function ArticleCard({ article, className, featured }) {
  const base = articleImage(article)
  return (
    <Link to={`/journal/${article.slug}`} className={cn('group flex flex-col', featured && 'md:col-span-2', className)}>
      <div className={cn('relative overflow-hidden rounded-[1.6rem] bg-paper', featured ? 'aspect-[16/9]' : 'aspect-[3/2]')}>
        <Picture base={base} alt="" widths={stockWidths(base)} sizes={featured ? '(min-width:1024px) 66vw, 100vw' : '(min-width:1024px) 33vw, 90vw'} width={1200} height={800} imgClassName="transition-transform duration-[1400ms] group-hover:scale-[1.05]" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-earth">{article.category} · {article.readingTime} min read</p>
      <h3 className={cn('mt-2 font-display leading-snug transition group-hover:text-forest', featured ? 'text-3xl' : 'text-xl')}>{article.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted">{article.description}</p>
      <p className="mt-3 text-xs text-muted"><time dateTime={article.date}>{formatDate(article.date)}</time></p>
    </Link>
  )
}
