import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import { RecipeCard } from '../../components/home/Cards.jsx'
import { recipes } from '../../data/recipes.js'

export default function Recipes() {
  const crumbs = [{ to: '/', label: 'Home' }, { to: '/recipes', label: 'Recipes' }]
  return (
    <>
      <Seo title="Traditional Tamil Recipes — Sambar, Millet Pongal, Karupatti Coffee" description="Simple home-style Tamil Nadu recipes using dal, millets, cold-pressed oils, Erode turmeric and traditional sweeteners. Add every ingredient to your cart in one tap." path="/recipes" breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="Cook · then shop the ingredients" title="Recipes from the Maligai" titleTa="சமையல் குறிப்புகள்" intro="Home-style recipes built around our pantry. Adjust servings, then add the catalogue ingredients to your cart in one go." image="/images/stock/recipe-south-indian-meal" imageAlt="A South Indian meal on a plate" />
      <section className="container-x py-14" aria-label="All recipes">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r, i) => <li key={r.slug} data-reveal style={{ '--reveal-delay': `${(i % 3) * 80}ms` }}><RecipeCard recipe={r} /></li>)}
        </ul>
        <p className="mt-12 text-sm text-muted">Recipes are sample home-style content written for this demo.</p>
      </section>
    </>
  )
}
