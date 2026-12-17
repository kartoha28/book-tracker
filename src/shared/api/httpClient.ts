import { API_CONFIG } from '@/shared/config'

export class ApiError extends Error {
  readonly status: number
  readonly statusText: string

  constructor(status: number, statusText: string, message?: string) {
    super(message ?? `HTTP error ${status}: ${statusText}`)
    this.name = 'ApiError'
    this.status = status
    this.statusText = statusText
  }
}

export interface RequestOptions {
  params?: Record<string, string | number | boolean | undefined | null>
  signal?: AbortSignal
  headers?: HeadersInit
}

function buildUrl(
  baseUrl: string,
  endpoint: string,
  params?: RequestOptions['params'],
): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = new URL(`${normalizedBase}${normalizedEndpoint}`)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url.toString()
}

export function createHttpClient(baseUrl: string) {
  return {
    async get<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
      const url = buildUrl(baseUrl, endpoint, options.params)

      const response = await fetch(url, {
        method: 'GET',
        signal: options.signal,
        headers: {
          Accept: 'application/json',
          ...options.headers,
        },
      })

      if (!response.ok) {
        throw new ApiError(response.status, response.statusText)
      }

      return (await response.json()) as T
    },
  }
}

export const openLibraryClient = createHttpClient(API_CONFIG.OPEN_LIBRARY_BASE_URL)
