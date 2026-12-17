import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { BarChart3, Boxes, ChevronsLeft, FileText, Image, LayoutDashboard, Menu, MessageSquare, Package, RotateCcw, Settings, ShoppingCart, Store, Tags, Ticket, Users, Warehouse, X } from 'lucide-react'
import { toast } from 'sonner'
import { LogoMark } from '../components/layout/Logo.jsx'
import { BrandLoader } from '../components/ui/Bits.jsx'
import { resetDemoData } from '../stores/hydration.js'
import { cn } from '../utils/format.js'

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/inventory', label: 'Inventory & Variants', icon: Warehouse },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { to: '/admin/combos', label: 'Combo Packs', icon: Boxes },
  { to: '/admin/banners', label: 'Homepage Banners', icon: Image },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/journal', label: 'Journal', icon: FileText },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)

  const nav = (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} onClick={() => setMobile(false)} title={collapsed ? label : undefined} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-gold text-deep' : 'text-ivory/80 hover:bg-ivory/10 hover:text-ivory')}>
              <Icon className="h-[1.1rem] w-[1.1rem] shrink-0" aria-hidden="true" />
              <span className={cn(collapsed && 'lg:sr-only')}>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )

  return (
    <div className="min-h-screen bg-[#F4F1E8]">
      <meta name="robots" content="noindex, nofollow" />
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-deep focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      {/* sidebar */}
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex flex-col bg-deep transition-[width,transform] duration-300', collapsed ? 'lg:w-[76px]' : 'lg:w-64', mobile ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0')}>
        <div className="flex h-16 items-center justify-between gap-2 border-b border-ivory/10 px-4">
          <Link to="/admin" className="flex items-center gap-2 text-ivory">
            <LogoMark mono className="h-9 w-9 shrink-0" />
            <span className={cn('font-display text-lg leading-none', collapsed && 'lg:hidden')}>Maligai Admin</span>
          </Link>
          <button type="button" className="grid h-8 w-8 place-items-center rounded-lg text-ivory/70 hover:bg-ivory/10 lg:hidden" onClick={() => setMobile(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        {nav}
        <div className="space-y-1 border-t border-ivory/10 p-3">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ivory/80 hover:bg-ivory/10"><Store className="h-[1.1rem] w-[1.1rem] shrink-0" /><span className={cn(collapsed && 'lg:sr-only')}>View storefront</span></Link>
          <button type="button" onClick={() => setCollapsed((c) => !c)} className="hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ivory/80 hover:bg-ivory/10 lg:flex" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <ChevronsLeft className={cn('h-[1.1rem] w-[1.1rem] shrink-0 transition-transform', collapsed && 'rotate-180')} /><span className={cn(collapsed && 'lg:sr-only')}>Collapse</span>
          </button>
        </div>
      </aside>
      {mobile && <div className="fixed inset-0 z-30 bg-deep/40 lg:hidden" onClick={() => setMobile(false)} aria-hidden="true" />}

      <div className={cn('transition-[padding] duration-300', collapsed ? 'lg:pl-[76px]' : 'lg:pl-64')}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-ivory/90 px-4 backdrop-blur md:px-8">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-cream lg:hidden" onClick={() => setMobile(true)} aria-label="Open admin menu"><Menu className="h-5 w-5" /></button>
          <p className="hidden rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-deep sm:block">Frontend demo — not a secure admin system</p>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all demo data (products, orders, accounts, cart, wishlist) to the original seed? This cannot be undone.')) {
                  resetDemoData()
                  toast.success('Demo data reset')
                }
              }}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-sm font-medium text-deep hover:bg-cream"
            >
              <RotateCcw className="h-4 w-4" /> Reset demo data
            </button>
          </div>
        </header>
        <main id="admin-main" className="px-4 py-8 md:px-8">
          <Suspense fallback={<BrandLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  )
}
