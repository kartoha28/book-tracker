import { storeToRefs } from 'pinia'
import { useToast } from 'primevue/usetoast'
import { useNotesStore } from '@/entities/note'
import type { CreateNoteInput, Note, UpdateNoteInput } from '@/entities/note'

export type NotesCrudResult<T> =
  | { success: true; value: T }
  | { success: false; error: string }

export function useNotesCrud() {
  const notesStore = useNotesStore()
  const { sortedNotes, count, isCreating } = storeToRefs(notesStore)
  const toast = useToast()

  async function runMutation<T>(
    operation: () => Promise<T>,
    successSummary: string,
    successDetail: string,
    errorSummary: string,
  ): Promise<NotesCrudResult<T>> {
    try {
      const value = await operation()
      toast.add({
        severity: 'success',
        summary: successSummary,
        detail: successDetail,
        life: 3000,
      })
      return { success: true, value }
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : 'Сталася невідома помилка. Спробуйте ще раз.'

      toast.add({
        severity: 'error',
        summary: errorSummary,
        detail,
        life: 5000,
      })
      return { success: false, error: detail }
    }
  }

  function createNote(input: CreateNoteInput): Promise<NotesCrudResult<Note>> {
    return runMutation(
      () => notesStore.createNote(input),
      'Нотатку збережено',
      'Нотатку додано до ваших читацьких записів.',
      'Не вдалося створити нотатку',
    )
  }

  function updateNote(noteId: string, input: UpdateNoteInput): Promise<NotesCrudResult<Note>> {
    return runMutation(
      () => notesStore.updateNote(noteId, input),
      'Нотатку оновлено',
      'Зміни збережено.',
      'Не вдалося оновити нотатку',
    )
  }

  function deleteNote(noteId: string): Promise<NotesCrudResult<void>> {
    return runMutation(
      () => notesStore.deleteNote(noteId),
      'Нотатку видалено',
      'Нотатку прибрано з ваших читацьких записів.',
      'Не вдалося видалити нотатку',
    )
  }

  return {
    notes: sortedNotes,
    count,
    isCreating,
    isPending: notesStore.isPending,
    createNote,
    updateNote,
    deleteNote,
  }
}
