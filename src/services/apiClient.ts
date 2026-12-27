export function getApiBaseUrl(): string {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }
  if (typeof window !== 'undefined' && window.location.hostname === '10.0.2.2') {
    return 'http://10.0.2.2:8081/api'
  }
  return 'http://localhost:8081/api'
}

let refreshPromise: Promise<boolean> | null = null

async function attemptCookieRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      return res.ok
    } catch {
      return false
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export class ApiClientError extends Error {
  status: number
  fieldErrors?: Record<string, string>

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean; retryOn401?: boolean } = {}
): Promise<T> {
  const { skipAuth = false, retryOn401 = true, headers: customHeaders, body, ...rest } = options
  const headers = new Headers(customHeaders)

  if (!(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    credentials: 'include',
    headers,
    body,
  })

  if (res.status === 401 && !skipAuth && retryOn401) {
    const refreshed = await attemptCookieRefresh()
    if (refreshed) {
      return apiRequest<T>(path, { ...options, retryOn401: false })
    }
  }

  const text = await res.text()
  let parsed: any = null
  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = { message: text }
    }
  }

  if (!res.ok) {
    if (res.status >= 500 && !path.includes('/public/client-errors')) {
      reportClientBug(
        typeof window !== 'undefined' ? window.location.pathname : path,
        `API_${res.status}`,
        `${rest.method || 'GET'} ${path}: ${parsed?.message || `HTTP ${res.status}`}`
      )
    }
    throw new ApiClientError(
      parsed?.message || `Request failed (Status ${res.status})`,
      res.status,
      parsed?.fieldErrors
    )
  }

  return parsed as T
}

export function reportClientBug(route: string, errorType: string, message: string, stack?: string) {
  try {
    void fetch(`${getApiBaseUrl()}/public/client-errors`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ route, errorType, message, stack }),
    }).catch(() => {})
  } catch {
    // Ignore beacon errors
  }
}

export async function downloadApiFile(relativePath: string, fallbackName: string) {
  const res = await fetch(`${getApiBaseUrl()}${relativePath}`, { credentials: 'include' })
  if (!res.ok) {
    throw new Error('Could not download requested file.')
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const disp = res.headers.get('Content-Disposition')
  const match = disp?.match(/filename="([^"]+)"/)
  a.download = match?.[1] || fallbackName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
