/**
 * Analytics events, GA4-ready. With VITE_GA4_ID unset (demo default) events are
 * kept in window.dataLayer only and logged in development — nothing is sent.
 */
import { SITE } from '../config/site.js'

export const EVENTS = {
  VIEW_ITEM: 'view_item',
  SEARCH: 'search',
  ADD_TO_CART: 'add_to_cart',
  REMOVE_FROM_CART: 'remove_from_cart',
  BEGIN_CHECKOUT: 'begin_checkout',
  PURCHASE: 'purchase',
  ADD_TO_WISHLIST: 'add_to_wishlist',
  REMOVE_FROM_WISHLIST: 'remove_from_wishlist',
  NEWSLETTER: 'newsletter_signup',
  ASSISTANT: 'assistant_query',
}

export function track(event, params = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...params, demo: SITE.mode === 'demo' })
  if (SITE.ga4Id && typeof window.gtag === 'function') window.gtag('event', event, params)
  if (import.meta.env?.DEV) console.debug('[analytics]', event, params)
}

/** Loads gtag.js only when a GA4 ID is configured. */
export function initAnalytics() {
  if (typeof window === 'undefined' || !SITE.ga4Id || window.gtag) return
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${SITE.ga4Id}`
  document.head.appendChild(s)
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', SITE.ga4Id, { anonymize_ip: true })
}
