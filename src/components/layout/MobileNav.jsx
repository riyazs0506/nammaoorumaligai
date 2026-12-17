import { useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, Home, Search, ShoppingBag, Store } from 'lucide-react'
import { Drawer } from '../ui/Overlay.jsx'
import Picture from '../ui/Picture.jsx'
import LanguageSwitch from '../navigation/LanguageSwitch.jsx'
import { NAV } from './Header.jsx'
import { useUiStore } from '../../stores/uiStore.js'
import { useCartStore, selectCartCount } from '../../stores/cartStore.js'
import { useWishlistStore } from '../../stores/wishlistStore.js'
import { useCategories } from '../../hooks/useCatalog.js'
import { categoryPhoto } from '../../data/categories.js'
import { useT } from '../../hooks/useT.js'
import { cn } from '../../utils/format.js'

/** Slide-in navigation drawer for tablet/mobile. */
export function MobileNavDrawer() {
  const open = useUiStore((s) => s.mobileNavOpen)
  const setOpen = useUiStore((s) => s.setMobileNavOpen)
  const categories = useCategories()
  const { pathname } = useLocation()
  const { t, pick } = useT()
  const close = () => setOpen(false)
  useEffect(() => close(), [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Drawer open={open} onClose={close} title={t('nav.menu')} side="left">
      <nav aria-label="Mobile" className="px-6 py-6">
        <ul className="space-y-1">
          {NAV.filter((n) => !n.mega).map((n) => (
            <li key={n.key}>
              <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cn('block rounded-2xl px-4 py-3 font-display text-xl text-deep transition hover:bg-cream', isActive && 'bg-cream')}>{t(n.key)}</NavLink>
            </li>
          ))}
        </ul>
        <p className="eyebrow mt-8 px-4">{t('nav.categories')}</p>
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {[...categories].sort((a, b) => a.order - b.order).map((c) => (
            <li key={c.id}>
              <Link to={`/categories/${c.slug}`} className="block overflow-hidden rounded-2xl bg-cream">
                <Picture base={categoryPhoto(c)} alt="" widths={[400]} sizes="180px" width={400} height={300} className="block aspect-[4/3]" />
                <span className="block px-3 py-2 text-sm font-medium text-deep">{pick(c.name, c.nameTa)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-2 border-t border-line pt-6 text-sm">
          <Link to="/build-your-box" className="px-4 py-2 font-medium text-deep">{t('nav.box')}</Link>
          <Link to="/recipes" className="px-4 py-2 font-medium text-deep">{t('nav.recipes')}</Link>
          <Link to="/track-order" className="px-4 py-2 font-medium text-deep">{t('nav.track')}</Link>
          <Link to="/account" className="px-4 py-2 font-medium text-deep">{t('nav.account')}</Link>
          <LanguageSwitch className="justify-start" />
        </div>
      </nav>
    </Drawer>
  )
}

/** Sticky bottom bar on phones: Home, Shop, Search, Wishlist, Cart. */
export function MobileBottomNav() {
  const { t } = useT()
  const setSearchOpen = useUiStore((s) => s.setSearchOpen)
  const openCart = useCartStore((s) => s.open)
  const cartCount = useCartStore(selectCartCount)
  const wishCount = useWishlistStore((s) => s.ids.length)
  const item = 'relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[0.7rem] font-medium text-deep'
  return (
    <nav aria-label="Quick" className="glass fixed inset-x-0 bottom-0 z-40 border-t border-line pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="flex">
        <li className="flex flex-1"><NavLink to="/" end className={({ isActive }) => cn(item, isActive && 'text-forest')}><Home className="h-5 w-5" />{t('nav.home')}</NavLink></li>
        <li className="flex flex-1"><NavLink to="/shop" className={({ isActive }) => cn(item, isActive && 'text-forest')}><Store className="h-5 w-5" />{t('nav.shop')}</NavLink></li>
        <li className="flex flex-1"><button type="button" className={item} onClick={() => setSearchOpen(true)}><Search className="h-5 w-5" />{t('nav.search')}</button></li>
        <li className="flex flex-1"><NavLink to="/wishlist" className={({ isActive }) => cn(item, isActive && 'text-forest')}><span className="relative"><Heart className="h-5 w-5" />{wishCount > 0 && <span className="absolute -right-2 -top-1 h-2 w-2 rounded-full bg-terracotta-deep" aria-hidden="true" />}</span>{t('nav.wishlist')}</NavLink></li>
        <li className="flex flex-1">
          <button type="button" className={item} onClick={openCart} data-cart-target aria-label={`${t('nav.cart')} — ${cartCount} items`}>
            <span className="relative"><ShoppingBag className="h-5 w-5" />{cartCount > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta-deep px-1 text-[9px] font-bold text-ivory">{cartCount}</span>}</span>
            {t('nav.cart')}
          </button>
        </li>
      </ul>
    </nav>
  )
}

