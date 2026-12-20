export type BookSortOption = 'relevance' | 'new' | 'old' | 'rating' | 'title'

export interface Book {
  /** Open Library Work ID without '/works/' prefix, e.g. 'OL45804W' */
  id: string
  title: string
  authorNames: string[]
  /** Open Library Author IDs without '/authors/' prefix, e.g. ['OL26320A'] */
  authorIds: string[]
  firstPublishYear: number | null
  coverId: number | null
  coverUrl: string | null
  editionCount: number
  ratingsAverage: number | null
}

export interface BooksSearchParams {
  query: string
  genre?: string
  page: number
  limit?: number
  sort?: BookSortOption
}

export interface BooksSearchResult {
  items: Book[]
  total: number
  page: number
  limit: number
  totalPages: number
}


export interface BookLink {
  title: string
  url: string
}

export interface BookDetails {
  id: string
  title: string
  description: string | null
  coverUrl: string | null
  subjects: string[]
  firstPublishDate: string | null
  authorIds: string[]
  links: BookLink[]
}