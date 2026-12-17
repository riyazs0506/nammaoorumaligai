import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo.jsx'
import LanguageSwitch from '../navigation/LanguageSwitch.jsx'
import { categories } from '../../data/categories.js'
import { BUSINESS } from '../../config/site.js'
import { useT } from '../../hooks/useT.js'

const COLS = [
  { title: 'Shop', links: [...categories.map((c) => [c.name, `/categories/${c.slug}`]), ['Combo Packs', '/combo-packs'], ['Build Your Box', '/build-your-box']] },
  { title: 'Discover', links: [['Our Story', '/about-us'], ['Namma Ooru Journal', '/journal'], ['Recipes', '/recipes'], ['Erode Turmeric', '/categories/erode-turmeric'], ['FAQ', '/faq'], ['Contact Us', '/contact']] },
  { title: 'Help', links: [['Track Order', '/track-order'], ['My Account', '/account'], ['Shipping Policy', '/shipping-policy'], ['Return & Refund Policy', '/return-policy'], ['Privacy Policy', '/privacy-policy'], ['Terms & Conditions', '/terms-and-conditions'], ['Admin (demo)', '/admin']] },
]

export default function Footer() {
  const { t } = useT()
  return (
    <footer className="relative mt-24 overflow-hidden bg-deep pb-28 text-ivory/80 md:pb-10">
      <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden="true" />
      <div className="container-x relative">
        <div className="grid gap-12 border-b border-ivory/10 py-16 lg:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm font-display text-2xl text-ivory">{t('footer.tagline')}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">Traditional groceries from Erode, Tamil Nadu — dals, pulses, millets, cold-pressed oils, Erode turmeric, Nattu Sakkarai, Karupatti and Mannukattina Paruppu.</p>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" /><span>Erode, Tamil Nadu · {BUSINESS.address}</span></li>
              <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" /><span>{BUSINESS.phone}</span></li>
              <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" /><span>{BUSINESS.email}</span></li>
            </ul>
          </div>
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">{col.title}</h2>
              <ul className="mt-5 space-y-2.5 text-sm">
                {col.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="transition hover:text-ivory hover:underline underline-offset-4">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-col gap-4 py-8 text-xs md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl leading-relaxed">© {new Date().getFullYear()} Namma Ooru Maligai · நம்ம ஊரு மளிகை. {t('footer.demo')} Photography: <Link to="/about-us#credits" className="underline underline-offset-2">Unsplash contributors</Link> and original illustrations.</p>
          <LanguageSwitch light className="self-start" />
        </div>
      </div>
    </footer>
  )
}
