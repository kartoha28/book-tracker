import type { BookDetails } from '../model/types'
import { bookRepository } from './bookRepository'

const CACHE_TTL_MS = 5 * 60 * 1000
const MAX_CACHE_ENTRIES = 50

interface CacheEntry {
  promise: Promise<BookDetails>
  createdAt: number
}

const cache = new Map<string, CacheEntry>()

function isFresh(entry: CacheEntry): boolean {
  return Date.now() - entry.createdAt < CACHE_TTL_MS
}

function requestBookDetails(id: string): Promise<BookDetails> {
  const cached = cache.get(id)
  if (cached && isFresh(cached)) {
    return cached.promise
  }

  const entry: CacheEntry = {
    promise: bookRepository.getBookDetails(id),
    createdAt: Date.now(),
  }
  cache.set(id, entry)

  if (cache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value
    if (oldestKey !== undefined) {
      cache.delete(oldestKey)
    }
  }

  entry.promise.catch(() => {
    if (cache.get(id) === entry) {
      cache.delete(id)
    }
  })

  return entry.promise
}

export function prefetchBookDetails(id: string): void {
  requestBookDetails(id).catch(() => {
  })
}

export function getBookDetailsCached(id: string, signal?: AbortSignal): Promise<BookDetails> {
  const promise = requestBookDetails(id)
  if (!signal) {
    return promise
  }

  return new Promise<BookDetails>((resolve, reject) => {
    const abortError = () => new DOMException('Request aborted', 'AbortError')

    if (signal.aborted) {
      reject(abortError())
      return
    }

    const handleAbort = () => reject(abortError())
    signal.addEventListener('abort', handleAbort, { once: true })

    promise.then(resolve, reject).finally(() => {
      signal.removeEventListener('abort', handleAbort)
    })
  })
}