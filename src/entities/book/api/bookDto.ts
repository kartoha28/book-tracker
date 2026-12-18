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
