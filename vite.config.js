import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { existsSync } from 'node:fs'
import path from 'node:path'

/**
 * `vite preview` mirrors production hosting: a prerendered route serves
 * dist/<route>/index.html; anything else (cart, checkout, account, admin…)
 * gets the empty SPA shell instead of the prerendered homepage.
 */
function prerenderedPreview() {
  return {
    name: 'prerendered-preview',
    configurePreviewServer(server) {
      const dist = path.resolve(server.config.root, server.config.build.outDir)
      server.middlewares.use((req, _res, next) => {
        const [pathname, query = ''] = req.url.split('?')
        if (req.method !== 'GET' || pathname === '/' || path.extname(pathname)) return next()
        const clean = pathname.replace(/\/+$/, '')
        const page = path.join(dist, clean, 'index.html')
        const target = existsSync(page) ? `${clean}/index.html` : existsSync(path.join(dist, 'app-shell.html')) ? '/app-shell.html' : null
        if (target) req.url = target + (query ? `?${query}` : '')
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderedPreview()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // stable vendor chunks: cached across deploys, fetched in parallel
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (/node_modules\/(react-router|react-router-dom)\//.test(id)) return 'router'
          if (/node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//.test(id)) return 'motion'
        },
      },
    },
  },
  ssr: {
    // bundle these into the prerender build so their CSS/ESM resolves cleanly
    noExternal: ['react-helmet-async', 'sonner', 'lucide-react', 'motion', 'zustand'],
  },
})
