/**
 * Demo authentication. Passwords are validated for length only and NEVER
 * stored. Replace with the FastAPI auth endpoints (JWT / httpOnly cookies).
 */
import { isDemo } from '../config/site.js'
import { api, mockLatency, ok, fail } from './apiClient.js'
import { useAuthStore } from '../stores/authStore.js'

// POST /auth/login
export async function login({ email, password }) {
  if (!isDemo) return ok(await api('/auth/login', { method: 'POST', body: { email, password } }))
  await mockLatency(500)
  if (!password || password.length < 6) return fail('INVALID', 'Password must be at least 6 characters (demo check).')
  const r = useAuthStore.getState().login(email)
  return r.ok ? ok(r.user) : fail('NOT_FOUND', r.message)
}

// POST /auth/register
export async function register({ name, email, phone, password }) {
  if (!isDemo) return ok(await api('/auth/register', { method: 'POST', body: { name, email, phone, password } }))
  await mockLatency(600)
  const r = useAuthStore.getState().register({ name, email, phone })
  return r.ok ? ok(r.user) : fail('EXISTS', r.message)
}

// POST /auth/forgot-password
export async function requestPasswordReset(email) {
  if (!isDemo) return ok(await api('/auth/forgot-password', { method: 'POST', body: { email } }))
  await mockLatency(600)
  // Same response whether or not the account exists (avoids account enumeration).
  return ok({ sent: true, email })
}

export async function logout() {
  if (!isDemo) await api('/auth/logout', { method: 'POST' })
  useAuthStore.getState().logout()
  return ok(true)
}
