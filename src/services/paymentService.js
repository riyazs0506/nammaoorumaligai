/**
 * SIMULATED payments. No card numbers, UPI PINs or bank credentials are ever
 * collected. Future: create a Razorpay order on the backend and open Razorpay
 * Checkout here; verify the signature server-side.
 */
import { isDemo } from '../config/site.js'
import { api, mockLatency, ok, fail } from './apiClient.js'
import { uid } from '../utils/format.js'

export const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', note: 'Demo: simulated UPI approval — no UPI ID or PIN collected.' },
  { id: 'card', label: 'Credit / Debit card', note: 'Demo: simulated card payment — no card details collected.' },
  { id: 'netbanking', label: 'Net banking', note: 'Demo: simulated bank redirect — no bank login.' },
  { id: 'cod', label: 'Cash on delivery', note: 'Pay when your order arrives (demo). A small COD fee applies.' },
]

// POST /payments/intent → { paymentId, provider, amount }
export async function createPayment({ amount, method }) {
  if (!isDemo) return ok(await api('/payments/intent', { method: 'POST', body: { amount, method } }))
  await mockLatency(400)
  return ok({ paymentId: uid('pay'), provider: 'demo', amount, method })
}

// POST /payments/:id/confirm
export async function confirmPayment({ paymentId, method, simulateFailure = false }) {
  if (!isDemo) return ok(await api(`/payments/${paymentId}/confirm`, { method: 'POST' }))
  await mockLatency(1200)
  if (simulateFailure) return fail('DECLINED', 'The demo payment was declined. No money was involved — please try again.')
  return ok({ paymentId, status: method === 'cod' ? 'pending (cash on delivery)' : 'paid (demo)', method })
}
