import type { OpenLibraryTextDto } from '@/shared/api'

export interface OpenLibraryAuthorDto {
  key: string
  name?: string
  personal_name?: string
  birth_date?: string
  death_date?: string
  bio?: OpenLibraryTextDto
  photos?: number[]
  wikipedia?: string
}