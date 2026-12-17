export const READING_STATUSES = ['want_to_read', 'reading', 'finished'] as const

export type ReadingStatus = (typeof READING_STATUSES)[number]

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  want_to_read: 'Хочу прочитати',
  reading: 'Читаю',
  finished: 'Прочитано',
}

export interface LibraryBook {
  id: string
  title: string
  authorNames: string[]
  coverUrl: string | null
}

export interface LibraryEntry extends LibraryBook {
  status: ReadingStatus
  addedAt: string
}

export function isReadingStatus(value: string): value is ReadingStatus {
  return (READING_STATUSES as readonly string[]).includes(value)
}
