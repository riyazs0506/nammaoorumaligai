/**
 * Orders + cart synchronisation. Demo orders are written to localStorage.
 */
import { isDemo } from '../config/site.js'
import { api, mockLatency, ok, fail } from './apiClient.js'
import { useOrderStore } from '../stores/orderStore.js'
import { useProductStore } from '../stores/productStore.js'
import { useCartStore } from '../stores/cartStore.js'
import { track, EVENTS } from '../utils/analytics.js'

const newOrderId = () => `NOM-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`

// POST /orders
export async function placeOrder({ lines, totals, customer, address, delivery, payment, couponCode }) {
  if (!isDemo) return ok(await api('/orders', { method: 'POST', body: { lines, customer, address, delivery, payment, couponCode } }))
  await mockLatency(500)
  if (!lines.length) return fail('EMPTY', 'Your cart is empty.')
  const now = new Date().toISOString()
  const order = {
    id: newOrderId(),
    createdAt: now,
    status: 'placed',
    history: [{ status: 'placed', at: now }],
    customer,
    address,
    items: lines.map(({ key, type, sku, comboId, productId, slug, name, nameTa, variant, price, qty, image, components }) => ({ key, type, sku, comboId, productId, slug, name, nameTa, variant, price, qty, image, components })),
    delivery,
    payment,
    couponCode: couponCode || null,
    totals,
  }
  useOrderStore.getState().addOrder(order)
  // reduce mock inventory (combo lines expand into their component SKUs)
  const stockLines = lines.flatMap((l) => (l.type === 'combo' ? l.components.map((c) => ({ sku: c.sku, qty: c.qty * l.qty })) : [{ sku: l.sku, qty: l.qty }]))
  useProductStore.getState().consumeStock(stockLines)
  useCartStore.getState().removeKeys(lines.map((l) => l.key))
  useCartStore.getState().setCoupon(null)
  track(EVENTS.PURCHASE, { transaction_id: order.id, value: totals.total, currency: 'INR', shipping: totals.shipping, demo: true })
  return ok(order)
}

// GET /orders/:id
export async function getOrder(id) {
  if (!isDemo) return ok(await api(`/orders/${id}`))
  await mockLatency(200)
  const o = useOrderStore.getState().orders.find((x) => x.id.toLowerCase() === String(id).trim().toLowerCase())
  return o ? ok(o) : fail(404, 'We could not find an order with that ID in this browser.')
}

// GET /me/orders
export async function listMyOrders(email) {
  if (!isDemo) return ok(await api('/me/orders'))
  await mockLatency(200)
  return ok(useOrderStore.getState().orders.filter((o) => o.customer.email === email))
}

// PATCH /orders/:id/status (admin)
export async function updateOrderStatus(id, status) {
  if (!isDemo) return ok(await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }))
  await mockLatency(200)
  useOrderStore.getState().updateStatus(id, status)
  return ok({ id, status })
}

// PUT /cart — future server-side cart sync for signed-in users
export async function syncCart(items) {
  if (!isDemo) return ok(await api('/cart', { method: 'PUT', body: { items } }))
  return ok({ items, synced: 'local-only (demo)' })
}

// POST /pincode/check — demo serviceability rules
export async function checkPincode(pin) {
  await mockLatency(300)
  if (!/^[1-9][0-9]{5}$/.test(pin)) return fail('INVALID', 'Enter a valid 6-digit PIN code.')
  const tn = /^6[0-4]/.test(pin)
  const erode = /^638/.test(pin)
  const days = erode ? 1 : tn ? 2 : 5
  const eta = new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  return ok({ serviceable: true, days, eta, cod: tn, message: `${erode ? 'Same-region delivery' : tn ? 'Tamil Nadu delivery' : 'Pan-India delivery'} by ${eta} (demo estimate)${tn ? ' · COD available' : ''}` })
}
