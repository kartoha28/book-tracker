import { getBookCoverUrl } from '@/shared/config'
import type { Book, BooksSearchResult } from '../model/types'
import type { OpenLibraryBookDocDto, OpenLibrarySearchResponseDto } from './bookDto'

export function extractWorkId(key: string): string {
  return key.replace(/^\/works\//, '').trim()
}

export function extractAuthorId(key: string): string {
  return key.replace(/^\/authors\//, '').trim()
}

export function mapBookDocDtoToBook(dto: OpenLibraryBookDocDto): Book {
  const coverId = dto.cover_i ?? null

  return {
    id: extractWorkId(dto.key),
    title: dto.title.trim(),
    authorNames: dto.author_name ?? [],
    authorIds: (dto.author_key ?? []).map(extractAuthorId).filter(Boolean),
    firstPublishYear: dto.first_publish_year ?? null,
    coverId,
    coverUrl: getBookCoverUrl(coverId ?? undefined, 'M'),
    editionCount: dto.edition_count ?? 0,
    ratingsAverage:
      typeof dto.ratings_average === 'number'
        ? Math.round(dto.ratings_average * 10) / 10
        : null,
  }
}

export function mapSearchResponseDtoToResult(
  dto: OpenLibrarySearchResponseDto,
  page: number,
  limit: number,
): BooksSearchResult {
  const items = dto.docs.filter((doc) => Boolean(doc.key && doc.title)).map(mapBookDocDtoToBook)
  const total = dto.numFound ?? 0
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    items,
    total,
    page,
    limit,
    totalPages,
  }
}
