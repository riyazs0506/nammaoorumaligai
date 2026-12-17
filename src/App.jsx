import { useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'sonner'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/noto-sans-tamil'
import './styles/globals.css'
import AppRoutes from './routes/AppRoutes.jsx'
import { rehydrateStores } from './stores/hydration.js'
import { initAnalytics } from './utils/analytics.js'

/** Shared app tree for the browser (BrowserRouter) and prerendering (StaticRouter). */
export default function App({ helmetContext }) {
  useEffect(() => {
    rehydrateStores()
    initAnalytics()
  }, [])
  return (
    <HelmetProvider context={helmetContext}>
      <AppRoutes />
      <Toaster
        position="top-center"
        offset={88}
        toastOptions={{
          style: { background: '#243D2B', color: '#FFFCF5', border: 'none', borderRadius: '999px', fontFamily: 'inherit', boxShadow: '0 18px 40px -18px rgba(36,61,43,.6)' },
          actionButtonStyle: { background: '#D8A638', color: '#243D2B', borderRadius: '999px' },
        }}
      />
    </HelmetProvider>
  )
}
