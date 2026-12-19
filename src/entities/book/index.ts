export { bookRepository } from './api/bookRepository'
export { getBookDetailsCached, prefetchBookDetails } from './api/bookDetailsCache'
export { default as BookCard } from './ui/BookCard.vue'
export type {
  Book,
  BookDetails,
  BookLink,
  BookSortOption,
  BooksSearchParams,
  BooksSearchResult,
} from './model/types'