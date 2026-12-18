import { openLibraryClient } from '@/shared/api'
import type { Author } from '../model/types'
import type { OpenLibraryAuthorDto } from './authorDto'
import { mapAuthorDtoToAuthor } from './authorMapper'

export const authorRepository = {
  async getAuthor(id: string, signal?: AbortSignal): Promise<Author> {
    const dto = await openLibraryClient.get<OpenLibraryAuthorDto>(
      `/authors/${encodeURIComponent(id)}.json`,
      { signal },
    )

    return mapAuthorDtoToAuthor(dto)
  },

  async getAuthors(ids: string[], signal?: AbortSignal): Promise<Author[]> {
    const results = await Promise.allSettled(ids.map((id) => this.getAuthor(id, signal)))

    if (signal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError')
    }

    return results
      .filter((result): result is PromiseFulfilledResult<Author> => result.status === 'fulfilled')
      .map((result) => result.value)
  },
}