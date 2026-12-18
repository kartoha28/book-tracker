import { computed, nextTick, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CreateNoteInput, Note, UpdateNoteInput } from './types'

function requireText(value: string, field: string): string {
  const trimmedValue = value.trim()

  if (!trimmedValue) {
    throw new Error(`${field} не може бути порожнім.`)
  }

  return trimmedValue
}

export const useNotesStore = defineStore(
  'notes',
  () => {
    const notes = ref<Note[]>([])
    const pendingNoteIds = ref<string[]>([])
    const isCreating = ref(false)

    const count = computed(() => notes.value.length)

    const sortedNotes = computed(() =>
      [...notes.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    )

    function getNote(noteId: string): Note | undefined {
      return notes.value.find((note) => note.id === noteId)
    }

    function getNotesForBook(bookId: string): Note[] {
      return sortedNotes.value.filter((note) => note.bookId === bookId)
    }

    function isPending(noteId: string): boolean {
      return pendingNoteIds.value.includes(noteId)
    }

    async function withPending<T>(noteId: string, operation: () => T): Promise<T> {
      if (isPending(noteId)) {
        throw new Error('Ця нотатка вже обробляється. Спробуйте ще раз за мить.')
      }

      pendingNoteIds.value.push(noteId)

      try {
        await nextTick()
        return operation()
      } finally {
        pendingNoteIds.value = pendingNoteIds.value.filter((id) => id !== noteId)
      }
    }

    async function createNote(input: CreateNoteInput): Promise<Note> {
      const bookId = requireText(input.bookId, 'ID книги')
      const bookTitle = requireText(input.bookTitle, 'Назва книги')
      const content = requireText(input.content, 'Текст нотатки')

      if (isCreating.value) {
        throw new Error('Створення нотатки вже виконується. Спробуйте ще раз за мить.')
      }

      const id = crypto.randomUUID()
      isCreating.value = true

      try {
        return await withPending(id, () => {
          const now = new Date().toISOString()
          const note: Note = {
            id,
            bookId,
            bookTitle,
            content,
            createdAt: now,
            updatedAt: now,
          }

          notes.value.push(note)
          return note
        })
      } finally {
        isCreating.value = false
      }
    }

    async function updateNote(noteId: string, input: UpdateNoteInput): Promise<Note> {
      const content = requireText(input.content, 'Текст нотатки')

      return withPending(noteId, () => {
        const note = getNote(noteId)

        if (!note) {
          throw new Error('Нотатку не знайдено. Можливо, її вже видалили.')
        }

        note.content = content
        note.updatedAt = new Date().toISOString()
        return note
      })
    }

    async function deleteNote(noteId: string): Promise<void> {
      return withPending(noteId, () => {
        const noteIndex = notes.value.findIndex((note) => note.id === noteId)

        if (noteIndex === -1) {
          throw new Error('Нотатку не знайдено. Можливо, її вже видалили.')
        }

        notes.value.splice(noteIndex, 1)
      })
    }

    return {
      notes,
      pendingNoteIds,
      isCreating,
      count,
      sortedNotes,
      getNote,
      getNotesForBook,
      isPending,
      createNote,
      updateNote,
      deleteNote,
    }
  },
  { persist: { pick: ['notes'] } },
)
