import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from 'lucide-react'
import Logo from './Logo.jsx'
import MegaMenu from '../navigation/MegaMenu.jsx'
import LanguageSwitch from '../navigation/LanguageSwitch.jsx'
import { useCartStore, selectCartCount } from '../../stores/cartStore.js'
import { useWishlistStore } from '../../stores/wishlistStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import { useCurrentUser } from '../../stores/authStore.js'
import { useT } from '../../hooks/useT.js'
import { cn } from '../../utils/format.js'

export const NAV = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.shop', to: '/shop' },
  { key: 'nav.categories', mega: true },
  { key: 'nav.erode', to: '/categories/erode-turmeric' },
  { key: 'nav.combos', to: '/combo-packs' },
  { key: 'nav.story', to: '/about-us' },
  { key: 'nav.journal', to: '/journal' },
  { key: 'nav.contact', to: '/contact' },
]

function CountBadge({ n, label }) {
  if (!n) return null
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-terracotta-deep px-1 text-[10px] font-bold text-ivory" aria-label={label}>
      {n > 99 ? '99+' : n}
    </span>
  )
}

export default function Header() {
  const { t } = useT()
  const { pathname } = useLocation()
  const [mega, setMega] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const timer = useRef()
  const cartCount = useCartStore(selectCartCount)
  const openCart = useCartStore((s) => s.open)
  const wishCount = useWishlistStore((s) => s.ids.length)
  const setSearchOpen = useUiStore((s) => s.setSearchOpen)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const user = useCurrentUser()

  useEffect(() => setMega(false), [pathname])
  useEffect(() => {
    let last = window.scrollY
    // hide on scroll down, reveal on scroll up
    const handler = () => {
      const y = window.scrollY
      setScrolled(y > 12)
      if (y > 400 && y > last + 4) setHidden(true)
      else if (y < last - 4 || y < 400) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])
  useEffect(() => {
    if (!mega) return
    const onKey = (e) => e.key === 'Escape' && setMega(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mega])

  const enter = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMega(true), 120) }
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setMega(false), 180) }

  return (
    <header
      className={cn('sticky top-0 z-50 transition-[transform,background,box-shadow] duration-500 ease-[var(--ease-soft)]', hidden && !mega ? '-translate-y-full' : 'translate-y-0', scrolled || mega ? 'glass shadow-[0_10px_30px_-20px_rgb(36_61_43/.35)]' : 'bg-cream/80 backdrop-blur-sm')}
      onMouseLeave={leave}
    >
      <div className="container-x flex h-[72px] items-center gap-3 sm:gap-4 lg:h-20">
        <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-deep hover:bg-deep/5 xl:hidden" onClick={() => setMobileNavOpen(true)} aria-label={t('nav.menu')}>
          <Menu className="h-5 w-5" />
        </button>
        <Logo className="mr-auto xl:mr-0" />

        <nav aria-label="Main" className="mx-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((n) =>
              n.mega ? (
                <li key={n.key} onMouseEnter={enter}>
                  <button type="button" onClick={() => setMega((m) => !m)} aria-expanded={mega} aria-controls="mega-menu" className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[0.9rem] font-medium text-deep transition hover:bg-deep/5', (mega || pathname.startsWith('/categories/') && pathname !== '/categories/erode-turmeric') && 'bg-deep/5')}>
                    {t(n.key)} <ChevronDown className={cn('h-4 w-4 transition-transform', mega && 'rotate-180')} aria-hidden="true" />
                  </button>
                </li>
              ) : (
                <li key={n.key} onMouseEnter={leave}>
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cn('relative whitespace-nowrap rounded-full px-3 py-2 text-[0.9rem] font-medium text-deep transition hover:bg-deep/5', isActive && 'after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold')}>
                    {t(n.key)}
                  </NavLink>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <div className="hidden sm:block"><LanguageSwitch /></div>
          <button type="button" onClick={() => setSearchOpen(true)} className="grid h-10 w-10 place-items-center rounded-full text-deep transition hover:bg-deep/5" aria-label={t('nav.search')}>
            <Search className="h-5 w-5" />
          </button>
          <Link to={user ? '/account' : '/login'} className="hidden h-10 w-10 place-items-center rounded-full text-deep transition hover:bg-deep/5 sm:grid" aria-label={user ? `${t('nav.account')} (${user.name})` : t('nav.account')}>
            <User className="h-5 w-5" />
          </Link>
          <Link to="/wishlist" className="relative hidden h-10 w-10 place-items-center rounded-full text-deep transition hover:bg-deep/5 sm:grid" aria-label={`${t('nav.wishlist')} (${wishCount})`}>
            <Heart className="h-5 w-5" />
            <CountBadge n={wishCount} label={`${wishCount} saved`} />
          </Link>
          <button type="button" onClick={openCart} data-cart-target className="relative grid h-10 w-10 place-items-center rounded-full bg-deep text-ivory transition hover:bg-forest" aria-label={`${t('nav.cart')} — ${cartCount} items`}>
            <ShoppingBag className="h-[1.1rem] w-[1.1rem]" />
            <CountBadge n={cartCount} label={`${cartCount} items in cart`} />
          </button>
        </div>
      </div>
      <AnimatePresence>{mega && <div onMouseEnter={enter}><MegaMenu id="mega-menu" onNavigate={() => setMega(false)} /></div>}</AnimatePresence>
    </header>
  )
}
