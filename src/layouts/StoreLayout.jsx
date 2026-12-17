import { Suspense, lazy, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from '../components/layout/Header.jsx'
import Footer from '../components/layout/Footer.jsx'
import { MobileBottomNav, MobileNavDrawer } from '../components/layout/MobileNav.jsx'
import CartDrawer from '../components/cart/CartDrawer.jsx'
import SmoothScroll from '../components/animations/SmoothScroll.jsx'
import { BrandLoader } from '../components/ui/Bits.jsx'
import { useGlobalReveal } from '../hooks/useGlobalReveal.js'
import { useProductStore } from '../stores/productStore.js'
import { useMounted } from '../hooks/useMisc.js'

// Overlays that are not needed for first paint load on demand.
const SearchOverlay = lazy(() => import('../components/navigation/SearchOverlay.jsx'))
const QuickViewModal = lazy(() => import('../components/products/QuickViewModal.jsx'))
const GroceryAssistant = lazy(() => import('../components/assistant/GroceryAssistant.jsx'))

function AnnouncementBar() {
  const text = useProductStore((s) => s.settings.announcement)
  return (
    <div className="relative overflow-hidden bg-deep py-2 text-center text-[0.78rem] font-medium tracking-wide text-ivory/90">
      <p className="container-x">{text}</p>
    </div>
  )
}

export default function StoreLayout() {
  const { pathname } = useLocation()
  const mounted = useMounted()
  // animate page entry only on client-side navigation, never on the first (prerendered) paint
  const firstPath = useRef(pathname)
  const navigated = useRef(false)
  useEffect(() => { if (pathname !== firstPath.current) navigated.current = true }, [pathname])
  useGlobalReveal()
  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-deep px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<BrandLoader />}>
          <div key={pathname} className={navigated.current || pathname !== firstPath.current ? 'page-enter' : undefined}>
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      <MobileBottomNav />
      <MobileNavDrawer />
      <CartDrawer />
      <SmoothScroll />
      {mounted && (
        <Suspense fallback={null}>
          <SearchOverlay />
          <QuickViewModal />
          <GroceryAssistant />
        </Suspense>
      )}
    </>
  )
}
