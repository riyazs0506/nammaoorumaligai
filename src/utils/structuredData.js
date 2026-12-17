/**
 * JSON-LD builders. Only facts that are visible on the page are included; no
 * ratings, reviews, certifications or unverified business addresses.
 */
import { SITE, BUSINESS } from '../config/site.js'

const abs = (path) => (path.startsWith('http') ? path : `${SITE.url}${path}`)

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  alternateName: SITE.nameTa,
  url: SITE.url,
  logo: abs('/icons/icon-512.png'),
  slogan: SITE.tagline,
  ...(BUSINESS.verified ? { email: BUSINESS.email, telephone: BUSINESS.phone } : {}),
})

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE.name,
  url: SITE.url,
  inLanguage: ['en-IN', 'ta-IN'],
  potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
})

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: abs(it.to) })),
})

export const productLd = (p) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  alternateName: p.nameTa,
  description: p.description,
  image: p.images.map((b) => abs(`${b}-800.webp`)),
  sku: p.variants[0].sku,
  brand: { '@type': 'Brand', name: SITE.name },
  category: p.category,
  offers: p.variants.map((v) => ({
    '@type': 'Offer',
    sku: v.sku,
    name: `${p.name} ${v.label}`,
    price: v.price,
    priceCurrency: 'INR',
    availability: v.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    url: abs(`/products/${p.slug}`),
    itemCondition: 'https://schema.org/NewCondition',
  })),
})

export const articleLd = (a, image) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: a.title,
  description: a.description,
  image: [abs(`${image}-1600.webp`)],
  datePublished: a.date,
  dateModified: a.date,
  author: { '@type': 'Organization', name: SITE.name },
  publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: abs('/icons/icon-512.png') } },
  mainEntityOfPage: abs(`/journal/${a.slug}`),
})

export const recipeLd = (r, image) => ({
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: r.title,
  description: r.description,
  image: [abs(`${image}-800.webp`)],
  author: { '@type': 'Organization', name: SITE.name },
  totalTime: `PT${r.time}M`,
  recipeYield: `${r.servings} servings`,
  recipeCategory: r.course,
  recipeCuisine: r.cuisine,
  recipeIngredient: r.ingredients.map((i) => `${i.amount} ${i.name}`),
  recipeInstructions: r.steps.map((s) => ({ '@type': 'HowToStep', text: s })),
})

export const faqLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})
