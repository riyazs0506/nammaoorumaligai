import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChefHat, Clock, ShoppingBasket, Users } from 'lucide-react'
import Seo from '../../components/seo/Seo.jsx'
import Picture from '../../components/ui/Picture.jsx'
import Button from '../../components/ui/Button.jsx'
import { Breadcrumbs, QuantityStepper } from '../../components/ui/Bits.jsx'
import { RecipeCard, stockWidths } from '../../components/home/Cards.jsx'
import NotFound from './NotFound.jsx'
import { getRecipe, recipeImage, recipes } from '../../data/recipes.js'
import { useProducts } from '../../hooks/useCatalog.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'
import { useT } from '../../hooks/useT.js'
import { recipeLd } from '../../utils/structuredData.js'
import { formatINR } from '../../utils/format.js'

export default function RecipeDetail() {
  const { slug } = useParams()
  const recipe = getRecipe(slug)
  const products = useProducts()
  const { addMany } = useAddToCart()
  const { pick } = useT()
  const [servings, setServings] = useState(recipe?.servings || 4)
  const [checked, setChecked] = useState({})
  if (!recipe) return <NotFound />

  const factor = servings / recipe.servings
  const shop = recipe.ingredients.filter((i) => i.sku).map((i) => {
    const p = products.find((x) => x.slug === i.slug)
    const v = p?.variants.find((x) => x.sku === i.sku)
    return { ...i, product: p, variant: v, qty: Math.max(1, Math.ceil((i.packs || 1) * factor * 0.999)) }
  }).filter((i) => i.variant)
  const shopTotal = shop.reduce((s, i) => s + i.variant.price * i.qty, 0)
  const base = recipeImage(recipe)
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/recipes', label: 'Recipes' }, { to: `/recipes/${slug}`, label: recipe.title }]
  const more = recipes.filter((r) => r.slug !== slug).slice(0, 3)

  return (
    <>
      <Seo title={`${recipe.title} Recipe (${recipe.titleTa})`} description={recipe.description} path={`/recipes/${slug}`} type="article" image={`${base}-800.webp`} breadcrumbs={crumbs} jsonLd={recipeLd(recipe, base)} />
      <article>
        <header className="container-x grid gap-10 pb-10 pt-8 lg:grid-cols-2 lg:items-center">
          <div>
            <Breadcrumbs items={crumbs} className="mb-8" />
            <p className="eyebrow">{recipe.course} · {recipe.cuisine}</p>
            <h1 className="display-lg mt-3">{pick(recipe.title, recipe.titleTa)}</h1>
            <p className="tamil mt-1 text-xl text-earth" lang="ta">{recipe.titleTa}</p>
            <p className="mt-5 max-w-xl text-lg text-ink/80">{recipe.description}</p>
            <ul className="mt-6 flex flex-wrap gap-3 text-sm">
              <li className="inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2 shadow-[var(--shadow-inner-line)]"><Clock className="h-4 w-4 text-forest" />{recipe.time} min</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2 shadow-[var(--shadow-inner-line)]"><Users className="h-4 w-4 text-forest" />Serves {recipe.servings}</li>
              <li className="inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2 shadow-[var(--shadow-inner-line)]"><ChefHat className="h-4 w-4 text-forest" />{recipe.difficulty}</li>
            </ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Picture base={base} widths={stockWidths(base)} alt={`${recipe.title} — illustrative photo`} priority sizes="(min-width:1024px) 50vw, 100vw" width={1600} height={1200} className="absolute inset-0" />
          </div>
        </header>

        <div className="container-x grid gap-10 py-10 lg:grid-cols-[380px_1fr]">
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <section aria-labelledby="ing-title" className="rounded-[1.8rem] bg-ivory p-6 shadow-[var(--shadow-inner-line)]">
              <div className="flex items-center justify-between gap-3">
                <h2 id="ing-title" className="font-display text-2xl">Ingredients</h2>
                <div className="flex items-center gap-2 text-sm"><span className="text-muted">Serves</span><QuantityStepper size="sm" value={servings} min={1} max={12} onChange={setServings} label="Servings" /></div>
              </div>
              {factor !== 1 && <p className="mt-2 text-xs text-muted">Quantities below are for {recipe.servings} servings — scale by ×{factor.toFixed(2).replace(/\.?0+$/, '')}.</p>}
              <ul className="mt-4 space-y-2.5">
                {recipe.ingredients.map((i) => (
                  <li key={i.name}>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input type="checkbox" checked={!!checked[i.name]} onChange={() => setChecked((c) => ({ ...c, [i.name]: !c[i.name] }))} className="mt-0.5 accent-[#34513B]" />
                      <span className={checked[i.name] ? 'text-muted line-through' : ''}><strong className="font-semibold text-deep">{i.amount}</strong> {i.slug ? <Link to={`/products/${i.slug}`} className="underline decoration-gold underline-offset-4">{i.name}</Link> : i.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
            {shop.length > 0 && (
              <section aria-labelledby="shop-title" className="rounded-[1.8rem] bg-forest p-6 text-ivory">
                <h2 id="shop-title" className="font-display text-2xl text-ivory">Shop this recipe</h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {shop.map((i) => <li key={i.sku} className="flex justify-between gap-3"><span>{i.product.name} · {i.variant.label} × {i.qty}</span><span className="tabular-nums">{formatINR(i.variant.price * i.qty)}</span></li>)}
                </ul>
                <Button variant="gold" size="lg" className="mt-5 w-full" onClick={() => addMany(shop.map((i) => ({ sku: i.sku, qty: i.qty })))}><ShoppingBasket className="h-4 w-4" />Add all · {formatINR(shopTotal)}</Button>
                <p className="mt-2 text-xs text-ivory/65">Pack counts scale with servings. Non-catalogue items (vegetables, spices) are not included.</p>
              </section>
            )}
          </aside>
          <section aria-labelledby="method-title">
            <h2 id="method-title" className="display-md">Method</h2>
            <ol className="mt-8 space-y-8">
              {recipe.steps.map((s, n) => (
                <li key={n} className="flex gap-5" data-reveal>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-soft font-display text-lg text-deep">{n + 1}</span>
                  <p className="pt-1.5 text-lg leading-relaxed text-ink/85">{s}</p>
                </li>
              ))}
            </ol>
            <p className="mt-12 text-sm text-muted">Sample home-style recipe written for this demo.</p>
          </section>
        </div>
      </article>
      <section aria-labelledby="more-recipes" className="container-x py-16">
        <h2 id="more-recipes" className="display-md mb-8">More recipes</h2>
        <div className="grid gap-8 md:grid-cols-3">{more.map((r) => <RecipeCard key={r.slug} recipe={r} />)}</div>
      </section>
    </>
  )
}
