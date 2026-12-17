# Namma Ooru Maligai — நம்ம ஊரு மளிகை

**From Our Soil to Your Kitchen.** A frontend-only demo of a premium online store for traditional Tamil Nadu groceries (Erode, Tamil Nadu).

> **Demo status.** No backend is connected. Products, prices, stock, orders, accounts and reviews are sample data kept in the browser's `localStorage`. Payments are simulated, and no card, UPI or password data is ever collected. Business contact details are placeholders until they are verified. Search indexing is disabled.

---

## Quick start

Requires **Node.js 20.19+ or 22.12+** (tested on Node 24.21, npm 11.19).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # client build + SSR build + prerender → dist/
npm run preview    # serves dist/ at http://localhost:4173, with the same routing as production
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with HMR (client-rendered). |
| `npm run build` | `vite build`, then `vite build --ssr src/entry-server.jsx`, then `node scripts/prerender.mjs`. Public routes become static HTML, and `sitemap.xml` and `robots.txt` are generated. |
| `npm run build:spa` | Client build only, without prerendering. |
| `npm run preview` | Serves `dist/`. A small Vite plugin mirrors the Netlify/Vercel rules: prerendered routes serve their own HTML, everything else gets `app-shell.html`. |
| `npm run assets` | Regenerates the original product-pack, combo, hero and pattern artwork in `public/images` (uses `sharp`). |
| `npm run stock` | Re-downloads the licensed Unsplash photos listed in `src/data/stockPhotos.js`. |

npm may print an `install-scripts` notice for `sharp`. It is only needed by `npm run assets`, and the build does not depend on it.

## Environment

Copy `.env.example` to `.env`. All variables are read at build time.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_APP_MODE` | `demo` | `demo` = mock services + `localStorage`. Any other value makes `src/services/apiClient.js` call `VITE_API_BASE_URL` (reserved for the future backend). |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Future API base URL. Not used in demo mode. |
| `VITE_SITE_URL` | `http://localhost:5173` | Origin for canonical URLs, Open Graph, the sitemap and robots.txt. Set this to the real domain before deploying. |
| `VITE_ENABLE_INDEXING` | `false` | While `false`, every page is `noindex, nofollow` and robots.txt disallows everything. Set `true` only after products, prices, domain and business details are confirmed. Cart, checkout, account, admin, search, login and order pages stay `noindex` regardless. |
| `VITE_PRERENDER` | `true` | `false` skips prerendering (pure SPA output). |
| `VITE_GA4_ID` | empty | Optional GA4 ID. Analytics events are no-ops when empty. |
| `VITE_GSC_VERIFICATION` | empty | Optional Search Console verification token. |

## Demo guide

### Accounts
- **Demo customer:** on `/login`, click **Use the demo account** (`demo@nammaooru.test`). It comes with 8 past orders, saved addresses and reorder.
- **New accounts:** register any email. No passwords are stored: sign-in only checks that the account exists in this browser and that 6+ characters were typed. *This is not real security.*
- **Admin:** `/admin` is open without a login. A banner on every page marks it as a frontend demo, not a secure admin system.

### Coupons

| Code | Rule |
|---|---|
| `NAMMA10` | 10% off orders above ₹499 (also applied automatically at Build Your Box's top tier) |
| `WELCOME100` | ₹100 off orders above ₹999 |
| `ERODE15` | 15% off Erode turmeric items |
| `FREESHIP` | Free shipping above ₹299 |

Admins can add, edit and disable coupons in **Admin → Coupons**.

### Checkout and payments
- Guest checkout or a signed-in account. Indian mobile and PIN code validation, with a delivery ETA estimated from the PIN code.
- Cash on delivery is offered for Tamil Nadu PIN codes only (`60xxxx`–`64xxxx`).
- UPI, card and net banking open a **simulated** payment sheet that collects no payment details. It has a "simulate failure" option for testing the error path.
- Orders get IDs like `NOM-34931327` and are tracked through **Placed → Confirmed → Packed → Shipped → Delivered** (or Cancelled). A status change in **Admin → Orders** appears immediately on `/track-order` and in the customer's account.

### Resetting
**Admin → Reset demo data** restores products, stock, coupons, banners, reviews, orders and settings. To clear everything else (cart, wishlist, accounts), clear the site's `localStorage` (keys start with `nom:`).

## Features

**Storefront**
- *Living Harvest* hero: six scenes, GSAP timelines, a particle canvas, 7-second autoplay, pause/play and prev/next controls. Autoplay pauses on hover, focus, a hidden tab or when off-screen. Reduced motion and mobile get static fallbacks.
- Eight collections (Dal Varieties, Traditional Pulses, Millets, Cold-Pressed Oils, Erode Turmeric, Traditional Sweeteners, Traditional Paruppu, Traditional Rice), 28 products with size variants, 6 combos, 6 recipes and 6 journal articles.
- Search across English, Tamil and Tanglish names (e.g. `manjal`, `பருப்பு`, `kambu`), with suggestions, recent searches and Tamil voice search where the browser supports it.
- Filters for category, price, size, stock and sort, all kept in the URL. Quick view, wishlist, a cart drawer with a fly-to-cart animation, a free-shipping meter and coupons.
- **Build Your Box:** box sizes of 6, 10 or 15 items, with tiered savings.
- **Smart Grocery Assistant:** a rule-based basket planner, not an AI service.
- **Recipes:** servings scaling, an ingredient checklist and "add all ingredients to cart".
- Product passport (illustrative sourcing story, clearly labelled), a PIN-code delivery check, recently viewed items and related products.
- Tamil/English interface toggle. It is a UI preference stored locally; there are no separate Tamil URLs.
- *From Soil to Kitchen* scroll story (GSAP ScrollTrigger plus Lenis smooth scrolling on desktop).

**Account:** profile, order history and detail with reorder, and saved addresses (add, edit, set default, remove).

**Admin (demo):**
- **Dashboard:** revenue, orders by status, sales by category, low stock, recent orders.
- **Catalogue:** products (search, featured toggle, delete), add/edit with variants, categories (copy, SEO text, order), inventory per variant.
- **Orders and customers:** orders (filter, inline status changes), order detail, customers.
- **Marketing and content:** coupons, combos (price, badge), banners plus the announcement bar, review moderation, journal publish/draft.
- **Reports:** 7, 30 or 90 days, with CSV export.
- **Settings:** shipping fees, COD fee, low-stock threshold, announcement.

Charts are single-series, in the brand green, with tooltips. Every figure also appears in a table.

## SEO

- Each public route is **prerendered at build time** (61 routes). The static HTML contains the real `<h1>`, copy, prices, `<title>`, meta description, canonical, Open Graph/Twitter tags and JSON-LD, so crawlers do not need to run JavaScript. The client then *hydrates* the HTML instead of re-rendering it.
- JSON-LD: Organization, WebSite, BreadcrumbList, Product/Offer (no ratings: the sample reviews are never put into structured data), Recipe, Article and FAQPage.
- `dist/sitemap.xml` lists the public, indexable routes only. `dist/robots.txt` disallows everything while indexing is off. Once indexing is on, it disallows cart, checkout, account, admin, search and login, and points to the sitemap.
- The homepage H1 is "Traditional Groceries from Tamil Nadu — Namma Ooru Maligai". Hero scene headlines are H2.

## Deployment

The output is static (`dist/`). Prerendered pages are real files; every other path falls back to `dist/app-shell.html`, a clean SPA shell with `noindex`.

- **Cloudflare Workers (static assets):** `wrangler.jsonc` is committed. Use build command `npm run build` and deploy command `npx wrangler deploy`. Wrangler uploads `dist/` as-is, with no Worker script. Without this file, `wrangler deploy` auto-configures the project, injects `@cloudflare/vite-plugin` and breaks the prerender step (`Cannot find module dist-ssr/entry-server.js`). Unknown paths fall back to `index.html` (`single-page-application`). An inline script in `index.html` clears that homepage markup before first paint, so `/cart` or `/admin` never flash the homepage. Set `VITE_SITE_URL` (and later `VITE_ENABLE_INDEXING`) as **build** environment variables in the Cloudflare dashboard.
- **Netlify:** `netlify.toml` (build `npm run build`, publish `dist`, `/*` → `/app-shell.html` with status 200).
- **Vercel:** `vercel.json` (`cleanUrls`, a rewrite to `/app-shell.html`; existing files are served first).
- **Any static host:** serve `dist/`, map `/<route>` to `/<route>/index.html` where it exists, otherwise to `/app-shell.html`. `dist/404.html` is a static not-found page for hosts that use one.

Set `VITE_SITE_URL` to the production origin before building.

## Architecture

```
src/
  main.jsx               hydrateRoot when #root[data-prerendered] matches the path, else createRoot
  entry-server.jsx       render(url) for prerendering + the publicRoutes list
  App.jsx                fonts, global CSS, routes, toaster; rehydrates persisted stores on mount
  routes/AppRoutes.jsx   route table; every page is code-split; preloadRoute() for SSR + hydration
  layouts/               StoreLayout, AccountLayout (auth guard), AdminLayout
  pages/                 storefront/, account/, admin/, policies/
  components/            hero/, home/, storytelling/, products/, cart/, checkout/, admin/, layout/, navigation/, seo/, ui/ …
  stores/                Zustand stores (persist → localStorage, prefix nom:, hydrated after mount)
  services/              async service layer (productService, orderService, authService, paymentService, apiClient)
  data/                  catalogue, combos, recipes, articles, mock orders, hero scenes, photo credits
  utils/                 pricing, search, structured data, analytics, assistant rules, formatting
  locales/               en.json, ta.json
scripts/                 prerender.mjs, generate-assets.mjs, fetch-stock.mjs
```

- **Stack:** React 19 + Vite 8, Tailwind CSS 4, React Router 7, Motion, GSAP + ScrollTrigger, Lenis, Zustand 5, React Hook Form + Zod 4, React Helmet Async, Recharts 3, Sonner, Lucide, self-hosted Fontsource fonts.
- **Service layer:** pages talk only to `src/services/*`. In demo mode these resolve against the stores and mock data with a small artificial delay. Connecting the backend means implementing the same functions against `apiClient` (`{ data, error }` results), with no page changes.
- **Hydration safety:** persisted stores use `skipHydration` and rehydrate after the first render. Pages that depend on browser data (cart, checkout, wishlist, account, order success) wait for `useHydrated()`. The prerendered HTML is therefore always the "empty browser" state and hydrates without mismatches.
- **Bundles:** vendor code is split into `react`, `router` and `motion` chunks. The app entry is about 129 kB (40 kB gzip). Recharts (about 409 kB) loads only on admin chart pages, and GSAP only with the hero and story sections.
- **Three.js / React Three Fiber** were removed together with the floating-grain scene (removed at the product owner's request), so the demo ships no 3D code.

## Images and credits

- Product packs, combo boxes, hero scenes and patterns are **original artwork** generated by `scripts/generate-assets.mjs`, as WebP at several widths.
- Ingredient, category, storytelling, recipe and journal photos are **Unsplash** photos (Unsplash License), listed with photographer credits in `src/data/stockPhotos.js` and on `/about-us#credits`. They are illustrative and do not show the business's actual operations or products.

## Accessibility and performance notes

- Skip link, landmarks, one H1 per page, labelled controls, focus-trapped dialogs, Escape to close, visible focus, `aria-live` updates for the cart, and reduced-motion support (the hero, story, reveals and smooth scrolling all degrade).
- Responsive images (`srcset`/`sizes`, WebP, explicit dimensions), lazy-loaded below the fold. Self-hosted variable fonts.
- Lighthouse has not been run as part of this handover. Run it against `npm run preview` (not the dev server) for representative numbers.

## Content guardrails

- The scope is limited to the eight grocery collections. There are no sweets, snacks, pickles or unrelated products.
- Product reviews and testimonials are labelled **sample content** and never appear in structured data.
- The product passport, sourcing stories and production imagery are **illustrative** and labelled as such.
- No health or medical claims. Turmeric marked for external use carries an "external use only" notice.
- Policies (shipping, returns, privacy, terms) are **drafts** for the business to review.

## What a production launch still needs

1. The backend (catalogue, orders, payments, auth), wired through `src/services/`.
2. A real payment gateway and server-side order and price validation.
3. Real authentication and an access-controlled admin.
4. Verified business details (`BUSINESS` in `src/config/site.js`), reviewed policies, final prices and stock.
5. `VITE_SITE_URL` set to the domain, then `VITE_ENABLE_INDEXING=true`.
