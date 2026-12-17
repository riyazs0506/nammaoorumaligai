/**
 * Thin HTTP client for the future FastAPI backend. In demo mode (default) the
 * services never call it — they resolve against the local stores instead.
 *
 * Expected envelope from the backend: { data, error: null } | { data: null, error: { code, message } }
 */
import { SITE, isDemo } from '../config/site.js'
import { sleep } from '../utils/format.js'

export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

export async function api(path, { method = 'GET', body, token } = {}) {
  if (isDemo) throw new ApiError('DEMO_MODE', 'API calls are disabled in demo mode')
  const res = await fetch(`${SITE.apiBaseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || json.error) throw new ApiError(json.error?.code || res.status, json.error?.message || res.statusText)
  return json.data
}

/** Simulated network latency for mock services. */
export const mockLatency = (ms = 350) => sleep(ms + Math.random() * 200)
export const ok = (data) => ({ data, error: null })
export const fail = (code, message) => ({ data: null, error: { code, message } })
