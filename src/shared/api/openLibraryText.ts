export type OpenLibraryTextDto = string | { type?: string; value: string }

export function readOpenLibraryText(text: OpenLibraryTextDto | undefined | null): string | null {
  if (!text) {
    return null
  }

  const raw = typeof text === 'string' ? text : text.value
  const cleaned = (raw.split(/\r?\n-{3,}/)[0] ?? '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[\d+\]/g, '$1')
    .replace(/^\s*\[\d+\]:.*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return cleaned.length > 0 ? cleaned : null
}