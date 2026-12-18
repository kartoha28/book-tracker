import type { OpenLibraryTextDto } from '@/shared/api'

export interface OpenLibraryBookDocDto {
  key: string
  title: string
  author_name?: string[]
  author_key?: string[]
  first_publish_year?: number
  cover_i?: number
  edition_count?: number
  ratings_average?: number
}

export interface OpenLibrarySearchResponseDto {
  numFound: number
  start: number
  docs: OpenLibraryBookDocDto[]
}

export interface OpenLibraryWorkDto {
  key: string
  title: string
  description?: OpenLibraryTextDto
  covers?: number[]
  subjects?: string[]
  first_publish_date?: string
  authors?: Array<{ author?: { key: string } }>
  links?: Array<{ title: string; url: string }>
}