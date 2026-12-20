import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw, type LocationQueryValue } from 'vue-router'
import { bookRepository, type Book, type BookSortOption } from '@/entities/book'
import { API_CONFIG } from '@/shared/config'

const VALID_SORT_OPTIONS: readonly BookSortOption[] = [
  'relevance',
  'new',
  'old',
  'rating',
  'title',
]

function extractFirstQueryParam(
  value: LocationQueryValue | LocationQueryValue[] | undefined,
): string {
  if (Array.isArray(value)) {
    return value[0] ?? ''
  }
  return value ?? ''
}

function parseSortOption(
  value: LocationQueryValue | LocationQueryValue[] | undefined,
): BookSortOption {
  const raw = extractFirstQueryParam(value)
  return (VALID_SORT_OPTIONS as readonly string[]).includes(raw)
    ? (raw as BookSortOption)
    : 'relevance'
}

function parsePageParam(value: LocationQueryValue | LocationQueryValue[] | undefined): number {
  const parsed = Number.parseInt(extractFirstQueryParam(value), 10)
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function useBooksQuery() {
  const route = useRoute()
  const router = useRouter()

  const books = ref<Book[]>([])
  const total = ref(0)
  const totalPages = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const pageSize = API_CONFIG.DEFAULT_PAGE_SIZE

  const query = computed(() => extractFirstQueryParam(route.query.q))
  const genre = computed(() => extractFirstQueryParam(route.query.genre))
  const sort = computed<BookSortOption>(() => parseSortOption(route.query.sort))
  const page = computed(() => parsePageParam(route.query.page))
  const isEmpty = computed(() => !loading.value && !error.value && books.value.length === 0)

  let activeController: AbortController | null = null

  async function fetchBooks(): Promise<void> {
    if (activeController) {
      activeController.abort()
    }

    const controller = new AbortController()
    activeController = controller

    loading.value = true
    error.value = null

    try {
      const result = await bookRepository.searchBooks(
        {
          query: query.value,
          genre: genre.value,
          sort: sort.value,
          page: page.value,
          limit: pageSize,
        },
        controller.signal,
      )

      if (controller.signal.aborted) {
        return
      }

      books.value = result.items
      total.value = result.total
      totalPages.value = result.totalPages
    } catch (err: unknown) {
      if (isAbortError(err)) {
        return
      }
      error.value =
        err instanceof Error
          ? err.message
          : 'Не вдалося завантажити список книг. Спробуйте ще раз.'
    } finally {
      if (activeController === controller) {
        loading.value = false
        activeController = null
      }
    }
  }

  function updateRouteQuery(next: {
    q?: string
    genre?: string
    sort?: BookSortOption
    page?: number
  }): Promise<unknown> {
    const nextQ = (next.q ?? query.value).trim()
    const nextGenre = (next.genre ?? genre.value).trim()
    const nextSort = next.sort ?? sort.value
    const nextPage = next.page ?? page.value

    const nextQuery: LocationQueryRaw = {}
    if (nextQ) {
      nextQuery.q = nextQ
    }
    if (nextGenre) {
      nextQuery.genre = nextGenre
    }
    if (nextSort !== 'relevance') {
      nextQuery.sort = nextSort
    }
    if (nextPage > 1) {
      nextQuery.page = String(nextPage)
    }

    return router.push({ name: 'catalog', query: nextQuery })
  }

  function setQuery(nextQuery: string): void {
    if (nextQuery.trim() === query.value.trim()) {
      return
    }
    void updateRouteQuery({ q: nextQuery, page: 1 })
  }

  function setGenre(nextGenre: string): void {
    if (nextGenre.trim() === genre.value.trim()) {
      return
    }
    void updateRouteQuery({ genre: nextGenre, page: 1 })
  }

  function setSort(nextSort: BookSortOption): void {
    if (nextSort === sort.value) {
      return
    }
    void updateRouteQuery({ sort: nextSort, page: 1 })
  }

  function setPage(nextPage: number): void {
    const safePage = Math.max(1, nextPage)
    if (safePage === page.value) {
      return
    }
    void updateRouteQuery({ page: safePage })
  }

  function retry(): void {
    void fetchBooks()
  }

  watch(
    [query, genre, sort, page],
    () => {
      if (route.name !== 'catalog') {
        return
      }
      void fetchBooks()
    },
    { immediate: true },
  )

  onScopeDispose(() => {
    activeController?.abort()
  })

  return {
    books,
    total,
    totalPages,
    page,
    pageSize,
    query,
    genre,
    sort,
    loading,
    error,
    isEmpty,
    setQuery,
    setGenre,
    setSort,
    setPage,
    retry,
  }
}
