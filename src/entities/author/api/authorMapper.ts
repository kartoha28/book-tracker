import { readOpenLibraryText } from '@/shared/api'
import { API_CONFIG } from '@/shared/config'
import type { Author } from '../model/types'
import type { OpenLibraryAuthorDto } from './authorDto'

export function extractAuthorId(key: string): string {
  return key.replace(/^\/authors\//, '').trim()
}

function getAuthorPhotoUrl(photoId: number | undefined): string | null {
  return photoId ? `${API_CONFIG.COVERS_BASE_URL}/a/id/${photoId}-M.jpg` : null
}

export function mapAuthorDtoToAuthor(dto: OpenLibraryAuthorDto): Author {
  return {
    id: extractAuthorId(dto.key),
    name: (dto.name ?? dto.personal_name ?? 'Невідомий автор').trim(),
    birthDate: dto.birth_date ?? null,
    deathDate: dto.death_date ?? null,
    bio: readOpenLibraryText(dto.bio),
    photoUrl: getAuthorPhotoUrl(dto.photos?.find((id) => id > 0)),
    wikipediaUrl: dto.wikipedia ?? null,
  }
}