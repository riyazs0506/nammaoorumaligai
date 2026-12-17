/**
 * Seeded demo orders + demo customers so the admin dashboard has data on first
 * load. All names, emails and addresses are fictitious demo data.
 */
import { products } from './products.js'

export const ORDER_STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered']
export const STATUS_LABELS = {
  placed: 'Order Placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled',
}

export const demoCustomers = [
  { id: 'cus-1001', name: 'Kavya Ramesh', email: 'kavya.demo@example.com', phone: '98400 00001', city: 'Erode', createdAt: '2026-08-02T10:00:00.000Z' },
  { id: 'cus-1002', name: 'Arun Prakash', email: 'arun.demo@example.com', phone: '98400 00002', city: 'Coimbatore', createdAt: '2026-08-19T10:00:00.000Z' },
  { id: 'cus-1003', name: 'Meena Sundar', email: 'meena.demo@example.com', phone: '98400 00003', city: 'Chennai', createdAt: '2026-09-04T10:00:00.000Z' },
  { id: 'cus-1004', name: 'Vignesh K', email: 'vignesh.demo@example.com', phone: '98400 00004', city: 'Madurai', createdAt: '2026-09-21T10:00:00.000Z' },
  { id: 'cus-1005', name: 'Lakshmi Narayanan', email: 'lakshmi.demo@example.com', phone: '98400 00005', city: 'Salem', createdAt: '2026-10-08T10:00:00.000Z' },
  { id: 'cus-1006', name: 'Farhana Begum', email: 'farhana.demo@example.com', phone: '98400 00006', city: 'Tiruppur', createdAt: '2026-10-27T10:00:00.000Z' },
  { id: 'cus-1007', name: 'Suresh Babu', email: 'suresh.demo@example.com', phone: '98400 00007', city: 'Trichy', createdAt: '2026-11-12T10:00:00.000Z' },
  // the storefront's demo login (demo@nammaooru.test) so its order history isn't empty
  { id: 'cus-demo', name: 'Demo Customer', email: 'demo@nammaooru.test', phone: '9000000000', city: 'Erode', createdAt: '2026-11-01T10:00:00.000Z' },
]

function seeded(seed) {
  let a = seed
  return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296 }
}

/** Builds ~48 orders across the last 75 days (relative to a fixed demo date). */
export function buildMockOrders(now = new Date('2026-12-17T09:00:00.000Z')) {
  const rand = seeded(42)
  const orders = []
  for (let i = 0; i < 48; i++) {
    const cust = demoCustomers[Math.floor(rand() * demoCustomers.length)]
    const daysAgo = Math.floor(rand() * 75)
    const created = new Date(now.getTime() - daysAgo * 86400000 - Math.floor(rand() * 36000000))
    const lines = []
    const n = 1 + Math.floor(rand() * 4)
    for (let j = 0; j < n; j++) {
      const p = products[Math.floor(rand() * products.length)]
      const v = p.variants[Math.floor(rand() * p.variants.length)]
      if (lines.some((l) => l.sku === v.sku)) continue
      lines.push({ key: v.sku, type: 'product', productId: p.id, slug: p.slug, name: p.name, nameTa: p.nameTa, sku: v.sku, variant: v.label, price: v.price, qty: 1 + Math.floor(rand() * 2), image: p.images[0] })
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const shipping = subtotal >= 799 ? 0 : 60
    const status = daysAgo > 10 ? 'delivered' : ORDER_STATUSES[Math.min(4, Math.floor(rand() * 5))]
    const idx = ORDER_STATUSES.indexOf(status)
    orders.push({
      id: `NOM-${String(240100 + i)}`,
      createdAt: created.toISOString(),
      status: rand() > 0.96 ? 'cancelled' : status,
      history: ORDER_STATUSES.slice(0, idx + 1).map((s, k) => ({ status: s, at: new Date(created.getTime() + k * 20 * 3600000).toISOString() })),
      customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone },
      address: { name: cust.name, line1: `${12 + i} Demo Street`, line2: 'Demo Nagar', city: cust.city, state: 'Tamil Nadu', pincode: '638001', phone: cust.phone },
      items: lines,
      payment: { method: ['upi', 'card', 'netbanking', 'cod'][Math.floor(rand() * 4)], status: 'paid (demo)' },
      delivery: 'standard',
      totals: { subtotal, discount: 0, shipping, total: subtotal + shipping },
      seeded: true,
    })
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
