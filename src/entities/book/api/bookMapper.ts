import { readOpenLibraryText } from '@/shared/api'
import { getBookCoverUrl } from '@/shared/config'
import type { Book, BookDetails, BooksSearchResult } from '../model/types'
import type {
  OpenLibraryBookDocDto,
  OpenLibrarySearchResponseDto,
  OpenLibraryWorkDto,
} from './bookDto'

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

const MAX_SUBJECTS = 12

export function mapWorkDtoToBookDetails(dto: OpenLibraryWorkDto): BookDetails {
  const coverId = dto.covers?.find((id) => id > 0)

  return {
    id: extractWorkId(dto.key),
    title: dto.title.trim(),
    description: readOpenLibraryText(dto.description),
    coverUrl: getBookCoverUrl(coverId, 'L'),
    subjects: (dto.subjects ?? []).slice(0, MAX_SUBJECTS),
    firstPublishDate: dto.first_publish_date ?? null,
    authorIds: (dto.authors ?? [])
      .map((entry) => (entry.author ? extractAuthorId(entry.author.key) : ''))
      .filter(Boolean),
    links: (dto.links ?? []).filter((link) => Boolean(link.url)),
  }
}