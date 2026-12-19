import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { authorRepository, type Author } from '@/entities/author'
import { bookRepository, type BookDetails } from '@/entities/book'
import { ApiError } from '@/shared/api'

const MAX_AUTHORS = 3

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 404) {
    return 'Книгу не знайдено. Можливо, посилання застаріло або містить помилку.'
  }
  if (error instanceof ApiError) {
    return `Open Library відповіла помилкою (${error.status}). Спробуйте ще раз трохи згодом.`
  }
  return "Не вдалося завантажити дані книги. Перевірте з'єднання з інтернетом і спробуйте ще раз."
}

export function useBookDetails(bookId: Ref<string>) {
  const book = ref<BookDetails | null>(null)
  const authors = ref<Author[]>([])
  const isLoading = ref(false)
  const isAuthorsLoading = ref(false)
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function loadAuthors(authorIds: string[], signal: AbortSignal): Promise<void> {
    if (authorIds.length === 0) {
      return
    }

    isAuthorsLoading.value = true
    try {
      authors.value = await authorRepository.getAuthors(authorIds.slice(0, MAX_AUTHORS), signal)
    } finally {
      if (!signal.aborted) {
        isAuthorsLoading.value = false
      }
    }
  }

  async function load(): Promise<void> {
    controller?.abort()
    const currentController = new AbortController()
    controller = currentController

    book.value = null
    authors.value = []
    error.value = null
    isLoading.value = true
    isAuthorsLoading.value = false

    try {
      const details = await bookRepository.getBookDetails(bookId.value, currentController.signal)
      book.value = details
      isLoading.value = false

      await loadAuthors(details.authorIds, currentController.signal)
    } catch (caughtError) {
      if (isAbortError(caughtError)) {
        return
      }
      error.value = toErrorMessage(caughtError)
    } finally {
      if (controller === currentController) {
        isLoading.value = false
      }
    }
  }

  watch(bookId, load, { immediate: true })

  onBeforeUnmount(() => {
    controller?.abort()
  })

  return {
    book,
    authors,
    isLoading,
    isAuthorsLoading,
    error,
    retry: load,
  }
}