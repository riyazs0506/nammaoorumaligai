import { Link } from 'react-router-dom'
import Seo from '../../components/seo/Seo.jsx'
import PageHeader from '../../components/layout/PageHeader.jsx'
import { DemoNotice } from '../../components/ui/Bits.jsx'
import { DEFAULT_SETTINGS, BUSINESS } from '../../config/site.js'

const S = DEFAULT_SETTINGS
const POLICIES = {
  shipping: {
    path: '/shipping-policy', title: 'Shipping Policy', ta: 'அனுப்புதல் கொள்கை',
    description: 'Delivery areas, timelines and shipping charges at Namma Ooru Maligai (draft).',
    sections: [
      ['Where we deliver', [`We plan to deliver across India, with faster delivery in Tamil Nadu. Planned service areas: ${BUSINESS.serviceAreas.join(', ')}.`]],
      ['Shipping charges', [`Standard shipping is free on orders of ₹${S.freeShippingThreshold} or more after discounts. Below that, standard shipping costs ₹${S.standardShippingFee}.`, `Express delivery costs ₹${S.expressShippingFee}. Cash on delivery (Tamil Nadu only) carries a ₹${S.codFee} fee.`]],
      ['Delivery timelines', ['Erode region: 1–2 business days. Rest of Tamil Nadu: 2–3 business days. Other states: 4–7 business days. Timelines are estimates and may vary during festivals or bad weather.']],
      ['Packing', ['Dals, pulses and millets ship in resealable pouches; oils in sealed bottles with protective wrapping; turmeric in sealed jars.']],
      ['Damaged or missing items', ['If a parcel arrives damaged or something is missing, contact us within 48 hours of delivery with photos and your order ID.']],
    ],
  },
  returns: {
    path: '/return-policy', title: 'Return & Refund Policy', ta: 'திருப்பி அனுப்புதல் கொள்கை',
    description: 'How returns, replacements and refunds work at Namma Ooru Maligai (draft).',
    sections: [
      ['Food safety first', ['Because we sell food products, opened packs cannot be returned unless the product is damaged, incorrect or has a quality issue.']],
      ['Eligible returns', ['Unopened products in original packaging can be returned within 7 days of delivery. Damaged, leaking or incorrect items will be replaced or refunded.']],
      ['How to request a return', ['Contact us with your order ID, the item and photos. We will arrange a pickup or ask you to ship it back, depending on your location.']],
      ['Refunds', ['Approved refunds are issued to the original payment method within 5–7 business days. COD orders are refunded by bank transfer or UPI after verification.']],
    ],
  },
  privacy: {
    path: '/privacy-policy', title: 'Privacy Policy', ta: 'தனியுரிமைக் கொள்கை',
    description: 'How Namma Ooru Maligai collects, uses and protects personal information (draft).',
    sections: [
      ['This demo', ['In the current demonstration, everything you enter — cart, wishlist, demo account, addresses and orders — is stored only in your browser’s local storage. Nothing is sent to a server. Clearing your browser data removes it.']],
      ['What we will collect at launch', ['Name, phone, email and delivery address to fulfil orders; order history; and basic, privacy-respecting analytics. We will not store card numbers or UPI PINs — payments will be handled by a licensed payment gateway.']],
      ['How we use it', ['To process and deliver orders, provide support, prevent fraud and, if you opt in, send newsletters. We will never sell your personal data.']],
      ['Your choices', ['You can request access to, correction of, or deletion of your personal data by contacting us.']],
      ['Cookies & analytics', ['Analytics (Google Analytics 4) will load only when configured, and essential storage is used for your cart and preferences.']],
    ],
  },
  terms: {
    path: '/terms-and-conditions', title: 'Terms & Conditions', ta: 'விதிமுறைகள்',
    description: 'Terms of use for the Namma Ooru Maligai website and store (draft).',
    sections: [
      ['Demonstration notice', ['This website is currently a demonstration. Products, prices, stock levels, reviews and orders are illustrative. No real orders are fulfilled and no payments are processed.']],
      ['Products & pricing', ['We aim to describe products accurately. Prices and availability may change. External-use turmerics (bathing and Kasturi) are not for consumption.']],
      ['Orders', ['An order is confirmed once payment is verified (or, for COD, once we confirm by phone). We may cancel orders affected by stock or pricing errors and refund any amount paid.']],
      ['Use of the site', ['Please don’t misuse the site, attempt to access other users’ data or interfere with its operation.']],
      ['Governing law', ['These terms will be governed by the laws of India, with courts in Erode, Tamil Nadu having jurisdiction (to be confirmed by legal review).']],
    ],
  },
}

export default function Policy({ kind }) {
  const p = POLICIES[kind]
  const crumbs = [{ to: '/', label: 'Home' }, { to: p.path, label: p.title }]
  return (
    <>
      <Seo title={p.title} description={p.description} path={p.path} breadcrumbs={crumbs} />
      <PageHeader crumbs={crumbs} eyebrow="Policies" title={p.title} titleTa={p.ta} />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="space-y-2 text-sm">
            {Object.values(POLICIES).map((x) => <li key={x.path}><Link to={x.path} className={x.path === p.path ? 'font-semibold text-deep' : 'text-muted hover:text-deep'}>{x.title}</Link></li>)}
          </ul>
        </nav>
        <div className="max-w-[70ch]">
          <DemoNotice>Draft policy for the demonstration store — to be reviewed by a legal professional before launch. Last updated 17 December 2026.</DemoNotice>
          <div className="prose-nom mt-6">
            {p.sections.map(([h, body]) => (
              <section key={h}>
                <h2>{h}</h2>
                {body.map((t) => <p key={t}>{t}</p>)}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
