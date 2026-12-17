import { lazy } from 'react'
import { matchRoutes, useRoutes } from 'react-router-dom'
import StoreLayout from '../layouts/StoreLayout.jsx'

/**
 * Code-split route component. `preload()` fetches the chunk and, once loaded,
 * the component renders synchronously (no Suspense). Prerendering and the
 * first client render both preload the matched route, so the server HTML is
 * complete and hydration matches it exactly. Other routes stay lazy.
 */
function page(loader) {
  let mod = null
  const Lazy = lazy(loader)
  function RoutePage(props) {
    const Loaded = mod?.default
    return Loaded ? <Loaded {...props} /> : <Lazy {...props} />
  }
  RoutePage.preload = () => (mod ? Promise.resolve(mod) : loader().then((m) => (mod = m)))
  return RoutePage
}

// ── storefront ──
const Home = page(() => import('../pages/storefront/Home.jsx'))
const Shop = page(() => import('../pages/storefront/Shop.jsx'))
const Category = page(() => import('../pages/storefront/Category.jsx'))
const Product = page(() => import('../pages/storefront/Product.jsx'))
const Search = page(() => import('../pages/storefront/Search.jsx'))
const Wishlist = page(() => import('../pages/storefront/Wishlist.jsx'))
const Cart = page(() => import('../pages/storefront/Cart.jsx'))
const Checkout = page(() => import('../pages/storefront/Checkout.jsx'))
const OrderSuccess = page(() => import('../pages/storefront/OrderSuccess.jsx'))
const TrackOrder = page(() => import('../pages/storefront/TrackOrder.jsx'))
const ComboPacks = page(() => import('../pages/storefront/ComboPacks.jsx'))
const BuildBox = page(() => import('../pages/storefront/BuildBox.jsx'))
const Recipes = page(() => import('../pages/storefront/Recipes.jsx'))
const RecipeDetail = page(() => import('../pages/storefront/RecipeDetail.jsx'))
const Journal = page(() => import('../pages/storefront/Journal.jsx'))
const Article = page(() => import('../pages/storefront/Article.jsx'))
const About = page(() => import('../pages/storefront/About.jsx'))
const Contact = page(() => import('../pages/storefront/Contact.jsx'))
const Faq = page(() => import('../pages/storefront/Faq.jsx'))
const NotFound = page(() => import('../pages/storefront/NotFound.jsx'))
const Policy = page(() => import('../pages/policies/Policy.jsx'))
// ── account ──
const AccountLayout = page(() => import('../layouts/AccountLayout.jsx'))
const Login = page(() => import('../pages/account/Login.jsx'))
const Register = page(() => import('../pages/account/Register.jsx'))
const ForgotPassword = page(() => import('../pages/account/ForgotPassword.jsx'))
const Profile = page(() => import('../pages/account/Profile.jsx'))
const MyOrders = page(() => import('../pages/account/Orders.jsx'))
const MyOrderDetail = page(() => import('../pages/account/OrderDetail.jsx'))
const Addresses = page(() => import('../pages/account/Addresses.jsx'))
// ── admin ──
const AdminLayout = page(() => import('../layouts/AdminLayout.jsx'))
const Dashboard = page(() => import('../pages/admin/Dashboard.jsx'))
const AdminProducts = page(() => import('../pages/admin/Products.jsx'))
const ProductEditor = page(() => import('../pages/admin/ProductEditor.jsx'))
const AdminCategories = page(() => import('../pages/admin/Categories.jsx'))
const Inventory = page(() => import('../pages/admin/Inventory.jsx'))
const AdminOrders = page(() => import('../pages/admin/Orders.jsx'))
const AdminOrderDetail = page(() => import('../pages/admin/OrderDetail.jsx'))
const Customers = page(() => import('../pages/admin/Customers.jsx'))
const Coupons = page(() => import('../pages/admin/Coupons.jsx'))
const AdminCombos = page(() => import('../pages/admin/Combos.jsx'))
const Banners = page(() => import('../pages/admin/Banners.jsx'))
const Reviews = page(() => import('../pages/admin/Reviews.jsx'))
const AdminJournal = page(() => import('../pages/admin/Journal.jsx'))
const Reports = page(() => import('../pages/admin/Reports.jsx'))
const Settings = page(() => import('../pages/admin/Settings.jsx'))

const r = (path, C, props) => ({ path, element: <C {...props} />, preload: C.preload })

export const routes = [
  {
    path: '/',
    element: <StoreLayout />,
    children: [
      { index: true, element: <Home />, preload: Home.preload },
      r('shop', Shop),
      r('categories/:slug', Category),
      r('products/:slug', Product),
      r('search', Search),
      r('wishlist', Wishlist),
      r('cart', Cart),
      r('checkout', Checkout),
      r('order-success/:orderId', OrderSuccess),
      r('track-order', TrackOrder),
      r('combo-packs', ComboPacks),
      r('build-your-box', BuildBox),
      r('recipes', Recipes),
      r('recipes/:slug', RecipeDetail),
      r('journal', Journal),
      r('journal/:slug', Article),
      r('about-us', About),
      r('contact', Contact),
      r('faq', Faq),
      r('shipping-policy', Policy, { kind: 'shipping' }),
      r('return-policy', Policy, { kind: 'returns' }),
      r('privacy-policy', Policy, { kind: 'privacy' }),
      r('terms-and-conditions', Policy, { kind: 'terms' }),
      r('login', Login),
      r('register', Register),
      r('forgot-password', ForgotPassword),
      {
        path: 'account',
        element: <AccountLayout />,
        preload: AccountLayout.preload,
        children: [
          { index: true, element: <Profile />, preload: Profile.preload },
          r('orders', MyOrders),
          r('orders/:orderId', MyOrderDetail),
          r('addresses', Addresses),
        ],
      },
      r('*', NotFound),
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    preload: AdminLayout.preload,
    children: [
      { index: true, element: <Dashboard />, preload: Dashboard.preload },
      r('products', AdminProducts),
      r('products/add', ProductEditor),
      r('products/edit/:id', ProductEditor),
      r('categories', AdminCategories),
      r('inventory', Inventory),
      r('orders', AdminOrders),
      r('orders/:id', AdminOrderDetail),
      r('customers', Customers),
      r('coupons', Coupons),
      r('combos', AdminCombos),
      r('banners', Banners),
      r('reviews', Reviews),
      r('journal', AdminJournal),
      r('reports', Reports),
      r('settings', Settings),
    ],
  },
]

/** Load every lazy chunk the given URL needs (used before hydration). */
export function preloadRoute(pathname) {
  const matches = matchRoutes(routes, pathname) || []
  return Promise.all(matches.map((m) => m.route.preload?.()))
}

export default function AppRoutes() {
  return useRoutes(routes)
}
