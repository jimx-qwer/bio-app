import { supabase } from '../auth/supabaseClient'

const API_BASE = import.meta.env.VITE_API_URL || ''

interface ApiOptions {
  method?: string
  body?: unknown
  headers?: Record<string, string>
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<{ data: T | null; error: string | null; status: number }> {
  const { method = 'GET', body, headers = {} } = options

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const token = session?.access_token

  if (!token) {
    return { data: null, error: 'Sesión no válida. Inicia sesión nuevamente.', status: 401 }
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    if (res.status === 401) {
      return { data: null, error: 'Tu sesión ha expirado. Inicia sesión nuevamente.', status: 401 }
    }

    const json = await res.json().catch(() => null)

    if (!res.ok) {
      const msg = json?.error || 'Error al procesar la solicitud.'
      return { data: null, error: msg, status: res.status }
    }

    return { data: json as T, error: null, status: res.status }
  } catch {
    return { data: null, error: 'No se pudo conectar con el servidor.', status: 0 }
  }
}
