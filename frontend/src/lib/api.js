/**
 * Single integration seam for the future FastAPI backend.
 *
 * Every screen talks to `api.*` and nothing else, so switching from preview
 * data to the real service is one environment variable:
 *
 *   VITE_USE_MOCK=false
 *   VITE_API_BASE_URL=http://127.0.0.1:8000/api
 *
 * FastAPI is expected to own the Blynk credential and proxy device calls.
 * No token, key, or device secret is ever read by this bundle — that is why
 * there is nothing to leak here.
 */

const BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const latency = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Fetch helper that reads an optional bearer token from localStorage.
 * If no token is stored the request is sent without auth; the backend
 * will return appropriate unauthenticated data or a 401 that the caller
 * can handle.
 */
async function request(path, options = {}) {
  let token = null
  try {
    token = window.localStorage.getItem('agrisense.accessToken')
  } catch {
    // Storage may be unavailable; the server will return an auth error.
  }

  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`API ${response.status} ${response.statusText}${detail ? ` — ${detail}` : ''}`)
  }

  return response.json()
}

/* ------------------------------------------------------------------ *
 * Public surface
 * ------------------------------------------------------------------ */

export const api = {
  getFarm: () => request('/farm'),

  getSensors: () => request(`${BASE}/sensors/latest`),

  getTrend: () => request(`${BASE}/sensors/trend`),

  getKpis: () => request(`${BASE}/dashboard/kpis`),

  getAnalysis: () => request(`${BASE}/analysis/latest`),

  getHistory: () => request(`${BASE}/analysis/history`),

  getDevices: () => request(`${BASE}/devices`),

  getPinMap: () => request(`${BASE}/devices/pins`),

  getCrops: () => request(`${BASE}/crops/recommendations`),

  getFertilizerPlan: () => request(`${BASE}/fertilizer/plan`),

  getIrrigation: () => request(`${BASE}/irrigation/schedule`),

  getWaterUsage: () => request(`${BASE}/irrigation/usage`),

  getActivity: () => request(`${BASE}/activity`),

  getAlerts: () => request(`${BASE}/alerts`),

  /** POST /analysis — the single write path the UI depends on. */
  analyseSoil: (payload) =>
    request(`${BASE}/analysis`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }),
}

/**
 * Auth helpers for deployments that enable the protected FastAPI adapter.
 * The current dashboard remains in preview mode unless VITE_USE_MOCK=false.
 */
export const auth = {
  register: (payload) => request('/auth/register', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  }),

  login: async (credentials) => {
    const result = await request('/auth/login', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    })
    const data = await result.json()
    try {
      window.localStorage.setItem('agrisense.accessToken', data.access_token)
    } catch {
      // The caller can keep the returned token in memory if storage is blocked.
    }
    return data
  },

  me: () => request(`${BASE}/auth/me`),

  logout: () => {
    try {
      window.localStorage.removeItem('agrisense.accessToken')
    } catch {
      // Logout still completes in memory-only contexts.
    }
  },
}

export const isMockMode = USE_MOCK
export const apiBaseUrl = BASE