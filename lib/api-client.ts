/* ─────────────────────────────────────────────────────────────────────────
   Cliente HTTP base — inyecta el JWT de Clerk en cada request
   ───────────────────────────────────────────────────────────────────────── */
import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'https://api.publiaudit.com'

/**
 * Crea una instancia de axios con el token de Clerk ya inyectado.
 * Llamar en cada request para garantizar que el token es fresco.
 *
 * @example
 *   const token = await getToken()        // Clerk hook
 *   const api   = createApiClient(token)
 *   const data  = await api.get('/api/dashboard/kpis')
 */
export function createApiClient(token: string): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE,
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${token}`,
    },
    timeout: 15_000,
  })

  client.interceptors.response.use(
    res => res,
    err => {
      const status = err.response?.status
      const url    = (err.config as InternalAxiosRequestConfig)?.url

      if (status === 401 && typeof window !== 'undefined') {
        window.location.href = '/sign-in'
        return new Promise(() => {})
      }

      if (process.env.NODE_ENV === 'development') {
        console.error(`[API ${status}] ${url}`, err.response?.data ?? err.message)
      }
      return Promise.reject(err)
    }
  )

  return client
}

/**
 * Fetcher para SWR — usa el token de Clerk pasado como closure.
 *
 * @example
 *   const token   = await getToken()
 *   const fetcher = makeSwrFetcher(token)
 *   useSWR('/api/dashboard/kpis', fetcher)
 */
export function makeSwrFetcher(token: string) {
  const api = createApiClient(token)
  return async <T>(url: string): Promise<T> => {
    const { data } = await api.get<T>(url)
    return data
  }
}
