import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import { SITE } from '../../config/site.js'
import { breadcrumbLd } from '../../utils/structuredData.js'

/**
 * Per-page metadata. Rendered into the prerendered HTML at build time and kept
 * in sync on client navigation.
 *
 * - `noindex` pages (cart, checkout, account, admin, search) are always excluded.
 * - While VITE_ENABLE_INDEXING=false every page is noindex (demo phase).
 * - `jsonLd` accepts one object or an array; `breadcrumbs` adds BreadcrumbList.
 */
export default function Seo({ title, description, path, image, type = 'website', noindex = false, jsonLd, breadcrumbs, alternates }) {
  const location = useLocation()
  const canonicalPath = path ?? location.pathname
  const url = `${SITE.url}${canonicalPath === '/' ? '' : canonicalPath}` || SITE.url
  const fullTitle = title ? (title.includes(SITE.name) ? title : `${title} | ${SITE.name}`) : `${SITE.name} | Traditional Groceries & Erode Turmeric`
  const img = image ? (image.startsWith('http') ? image : `${SITE.url}${image}`) : `${SITE.url}${SITE.defaultOgImage}`
  const robots = noindex || !SITE.enableIndexing ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
  const ld = [...(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []), ...(breadcrumbs ? [breadcrumbLd(breadcrumbs)] : [])]
  const langs = alternates || [{ hrefLang: 'en-IN', href: url }, { hrefLang: 'x-default', href: url }]

  const head = (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={robots} />
      <link rel="canonical" href={url} />
      {!noindex && langs.map((l) => <link key={l.hrefLang} rel="alternate" hrefLang={l.hrefLang} href={l.href} />)}
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:locale:alternate" content="ta_IN" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={img} />
    </Helmet>
  )
  return (
    <>
      {head}
      {ld.map((obj, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(obj).replace(/</g, '\\u003c') }} />
      ))}
    </>
  )
}
