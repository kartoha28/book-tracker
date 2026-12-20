import { openLibraryClient } from '@/shared/api'
import { API_CONFIG } from '@/shared/config'
import type { BookDetails, BooksSearchParams, BooksSearchResult } from '../model/types'
import type { OpenLibrarySearchResponseDto, OpenLibraryWorkDto } from './bookDto'
import { mapSearchResponseDtoToResult, mapWorkDtoToBookDetails } from './bookMapper'

const SEARCH_FIELDS = [
  'key',
  'title',
  'author_name',
  'author_key',
  'first_publish_year',
  'cover_i',
  'edition_count',
  'ratings_average',
].join(',')

const DEFAULT_CATALOG_QUERY = 'subject:fiction'

export const bookRepository = {
  async searchBooks(
    params: BooksSearchParams,
    signal?: AbortSignal,
  ): Promise<BooksSearchResult> {
    const trimmedQuery = params.query.trim()
    const trimmedGenre = params.genre?.trim() ?? ''
    const limit = params.limit ?? API_CONFIG.DEFAULT_PAGE_SIZE
    const page = Math.max(1, params.page)
    const sort = params.sort && params.sort !== 'relevance' ? params.sort : undefined

    const queryParts: string[] = []
    if (trimmedQuery) {
      queryParts.push(trimmedQuery)
    }
    if (trimmedGenre) {
      queryParts.push(`subject:${trimmedGenre}`)
    }

    const dto = await openLibraryClient.get<OpenLibrarySearchResponseDto>('/search.json', {
      signal,
      params: {
        q: queryParts.length > 0 ? queryParts.join(' ') : DEFAULT_CATALOG_QUERY,
        page,
        limit,
        sort,
        fields: SEARCH_FIELDS,
      },
    })

    return mapSearchResponseDtoToResult(dto, page, limit)
  },

  async getBookDetails(id: string, signal?: AbortSignal): Promise<BookDetails> {
    const dto = await openLibraryClient.get<OpenLibraryWorkDto>(
      `/works/${encodeURIComponent(id)}.json`,
      { signal },
    )

    return mapWorkDtoToBookDetails(dto)
  },
}