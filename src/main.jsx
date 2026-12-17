import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { preloadRoute } from './routes/AppRoutes.jsx'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Prerendered pages carry data-prerendered="<path>". Hydrate only when the HTML
// was rendered for this exact URL; otherwise (SPA fallback shell) render fresh.
const prerendered = container.dataset.prerendered
const path = window.location.pathname.replace(/\/$/, '') || '/'

if (prerendered && prerendered === path && container.firstElementChild) {
  preloadRoute(path).then(() => hydrateRoot(container, app))
} else {
  container.textContent = ''
  createRoot(container).render(app)
}
