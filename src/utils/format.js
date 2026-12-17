import { clsx } from 'clsx'

export const cn = (...a) => clsx(...a)

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
export const formatINR = (n) => inr.format(Math.round(Number(n) || 0))

export const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('en-IN', opts)

export const formatWeight = (grams, unit = 'g') => {
  if (unit === 'ml') return grams >= 1000 ? `${(grams / 1000).toFixed(grams % 1000 ? 1 : 0)} L` : `${grams} ml`
  return grams >= 1000 ? `${(grams / 1000).toFixed(grams % 1000 ? 1 : 0)} kg` : `${grams} g`
}

export const slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export const isBrowser = typeof window !== 'undefined'

export const prefersReducedMotion = () =>
  isBrowser && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
