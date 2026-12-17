/**
 * Products, categories, inventory and customers. Each function mirrors a future
 * REST endpoint (noted in comments) and returns { data, error }.
 */
import { isDemo } from '../config/site.js'
import { api, mockLatency, ok, fail } from './apiClient.js'
import { useProductStore } from '../stores/productStore.js'
import { useOrderStore } from '../stores/orderStore.js'
import { demoCustomers } from '../data/mockOrders.js'
import { searchProducts } from '../utils/search.js'

// GET /products?category=&q=
export async function listProducts({ category, q } = {}) {
  if (!isDemo) return ok(await api(`/products?${new URLSearchParams({ ...(category && { category }), ...(q && { q }) })}`))
  await mockLatency(150)
  let list = useProductStore.getState().products
  if (category) list = list.filter((p) => p.category === category)
  if (q) list = searchProducts(q, list)
  return ok(list)
}

// GET /products/:slug
export async function getProductBySlug(slug) {
  if (!isDemo) return ok(await api(`/products/${slug}`))
  await mockLatency(120)
  const p = useProductStore.getState().products.find((x) => x.slug === slug)
  return p ? ok(p) : fail(404, 'Product not found')
}

// GET /categories
export async function listCategories() {
  if (!isDemo) return ok(await api('/categories'))
  await mockLatency(100)
  return ok([...useProductStore.getState().categories].sort((a, b) => a.order - b.order))
}

// PATCH /inventory/:sku  { stock }
export async function updateInventory(productId, sku, stock) {
  if (!isDemo) return ok(await api(`/inventory/${sku}`, { method: 'PATCH', body: { stock } }))
  await mockLatency(200)
  useProductStore.getState().setVariantStock(productId, sku, stock)
  return ok({ sku, stock })
}

// POST /products | PUT /products/:id | DELETE /products/:id
export async function saveProduct(product) {
  if (!isDemo) return ok(await api(product.id ? `/products/${product.id}` : '/products', { method: product.id ? 'PUT' : 'POST', body: product }))
  await mockLatency(300)
  const store = useProductStore.getState()
  if (product.id && store.products.some((p) => p.id === product.id)) {
    store.updateProduct(product.id, product)
    return ok(product)
  }
  return ok(store.addProduct(product))
}
export async function deleteProduct(id) {
  if (!isDemo) return ok(await api(`/products/${id}`, { method: 'DELETE' }))
  await mockLatency(200)
  useProductStore.getState().deleteProduct(id)
  return ok({ id })
}

// GET /customers — derived from demo customers + orders
export async function listCustomers() {
  if (!isDemo) return ok(await api('/customers'))
  await mockLatency(150)
  const orders = useOrderStore.getState().orders
  const map = new Map(demoCustomers.map((c) => [c.email, { ...c, orders: 0, spent: 0 }]))
  for (const o of orders) {
    const key = o.customer.email
    if (!map.has(key)) map.set(key, { id: o.customer.id || key, name: o.customer.name, email: key, phone: o.customer.phone, city: o.address.city, createdAt: o.createdAt, orders: 0, spent: 0 })
    const c = map.get(key)
    if (o.status !== 'cancelled') { c.orders++; c.spent += o.totals.total }
  }
  return ok([...map.values()].sort((a, b) => b.spent - a.spent))
}
