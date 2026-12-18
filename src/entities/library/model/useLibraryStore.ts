import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { LibraryBook, LibraryEntry, ReadingStatus } from './types'

export const useLibraryStore = defineStore(
  'library',
  () => {
    const entries = ref<LibraryEntry[]>([])

    const count = computed(() => entries.value.length)

    const statusCounts = computed<Record<ReadingStatus, number>>(() =>
      entries.value.reduce(
        (counts, entry) => {
          counts[entry.status] += 1
          return counts
        },
        { want_to_read: 0, reading: 0, finished: 0 },
      ),
    )

    function getEntry(bookId: string): LibraryEntry | undefined {
      return entries.value.find((entry) => entry.id === bookId)
    }

    function getBookStatus(bookId: string): ReadingStatus | undefined {
      return getEntry(bookId)?.status
    }

    function isBookInLibrary(bookId: string): boolean {
      return getEntry(bookId) !== undefined
    }

    function addBook(book: LibraryBook): void {
      const existingEntry = getEntry(book.id)

      if (existingEntry) {
        existingEntry.title = book.title
        existingEntry.authorNames = [...book.authorNames]
        existingEntry.coverUrl = book.coverUrl
        return
      }

      entries.value.push({
        ...book,
        authorNames: [...book.authorNames],
        status: 'want_to_read',
        addedAt: new Date().toISOString(),
      })
    }

    function removeBook(bookId: string): void {
      entries.value = entries.value.filter((entry) => entry.id !== bookId)
    }

    function setBookStatus(bookId: string, status: ReadingStatus): void {
      const entry = getEntry(bookId)

      if (!entry) {
        throw new Error(`Cannot update reading status: book "${bookId}" is not in the library.`)
      }

      entry.status = status
    }

    return {
      entries,
      count,
      statusCounts,
      getEntry,
      getBookStatus,
      isBookInLibrary,
      addBook,
      removeBook,
      setBookStatus,
    }
  },
  { persist: true },
)
