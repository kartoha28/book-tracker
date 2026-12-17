export const API_CONFIG = {
  OPEN_LIBRARY_BASE_URL: 'https://openlibrary.org',
  COVERS_BASE_URL: 'https://covers.openlibrary.org',
  DEFAULT_PAGE_SIZE: 20,
} as const

export function getBookCoverUrl(
  coverId: number | undefined,
  size: 'S' | 'M' | 'L' = 'M',
): string | null {
  if (!coverId) {
    return null
  }
  return `${API_CONFIG.COVERS_BASE_URL}/b/id/${coverId}-${size}.jpg`
}
