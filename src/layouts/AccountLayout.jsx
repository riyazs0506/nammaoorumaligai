import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Heart, LogOut, MapPin, Package, User } from 'lucide-react'
import { toast } from 'sonner'
import Seo from '../components/seo/Seo.jsx'
import { BrandLoader, DemoNotice } from '../components/ui/Bits.jsx'
import { useCurrentUser } from '../stores/authStore.js'
import { useHydrated } from '../stores/hydration.js'
import { logout } from '../services/authService.js'
import { cn } from '../utils/format.js'

const LINKS = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/orders', label: 'My Orders', icon: Package },
  { to: '/account/addresses', label: 'Saved Addresses', icon: MapPin },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
]

/** Account area — requires a demo sign-in. */
export default function AccountLayout() {
  const user = useCurrentUser()
  const hydrated = useHydrated()
  const location = useLocation()
  const navigate = useNavigate()
  if (!hydrated) return <BrandLoader label="Loading your account" />
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />

  return (
    <div className="container-x py-10 md:py-16">
      <Seo title="My Account" noindex />
      <div className="mb-10 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="display-md mt-2">Vanakkam, {user.name.split(' ')[0]}</h1>
        </div>
        <DemoNotice className="md:max-w-md">Demo account — data is stored only in this browser. No real authentication or security.</DemoNotice>
      </div>
      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Account" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto scrollbar-none lg:flex-col">
            {LINKS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={({ isActive }) => cn('flex items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium transition', isActive ? 'bg-deep text-ivory' : 'text-deep hover:bg-ivory')}>
                  <Icon className="h-4 w-4" aria-hidden="true" />{label}
                </NavLink>
              </li>
            ))}
            <li>
              <button type="button" onClick={async () => { await logout(); toast('Signed out of the demo account'); navigate('/') }} className="flex w-full items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium text-terracotta-deep transition hover:bg-ivory">
                <LogOut className="h-4 w-4" aria-hidden="true" />Log out
              </button>
            </li>
          </ul>
        </nav>
        <section><Outlet /></section>
      </div>
    </div>
  )
}
