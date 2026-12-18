import { openLibraryClient } from '@/shared/api'
import { API_CONFIG } from '@/shared/config'
import type { BooksSearchParams, BooksSearchResult } from '../model/types'
import type { OpenLibrarySearchResponseDto } from './bookDto'
import { mapSearchResponseDtoToResult } from './bookMapper'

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
    const limit = params.limit ?? API_CONFIG.DEFAULT_PAGE_SIZE
    const page = Math.max(1, params.page)
    const sort = params.sort && params.sort !== 'relevance' ? params.sort : undefined

    const dto = await openLibraryClient.get<OpenLibrarySearchResponseDto>('/search.json', {
      signal,
      params: {
        q: trimmedQuery || DEFAULT_CATALOG_QUERY,
        page,
        limit,
        sort,
        fields: SEARCH_FIELDS,
      },
    })

    return mapSearchResponseDtoToResult(dto, page, limit)
  },
}
