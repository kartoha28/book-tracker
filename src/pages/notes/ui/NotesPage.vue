<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNotesCrud } from '@/features/notes-crud'
import { NoteForm } from '@/features/note-form'
import type { Note } from '@/entities/note'

const { notes, count, isCreating, isPending, createNote, updateNote, deleteNote } = useNotesCrud()
const editingNote = ref<Note | null>(null)

const isSubmitting = computed(() =>
  editingNote.value ? isPending(editingNote.value.id) : isCreating.value,
)

async function handleSubmit(values: { bookId: string; bookTitle: string; content: string }) {
  if (editingNote.value) {
    const result = await updateNote(editingNote.value.id, { content: values.content })
    if (result.success) {
      editingNote.value = null
    }
    return
  }

  await createNote(values)
}

async function handleDelete(noteId: string): Promise<void> {
  await deleteNote(noteId)
}

function getNoteCountLabel(value: number): string {
  const lastTwoDigits = value % 100
  const lastDigit = value % 10

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return 'нотаток'
  }
  if (lastDigit === 1) {
    return 'нотатка'
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return 'нотатки'
  }
  return 'нотаток'
}
</script>

<template>
  <section class="notes-page">
    <header class="notes-page__header">
      <div>
        <h1 class="notes-page__title">Читацькі нотатки</h1>
        <p class="notes-page__subtitle">Створюй і редагуй особисті нотатки до книг.</p>
      </div>
      <span class="notes-page__count">{{ count }} {{ getNoteCountLabel(count) }}</span>
    </header>

    <NoteForm
      :note="editingNote"
      :submitting="isSubmitting"
      @submit="handleSubmit"
      @cancel="editingNote = null"
    />

    <section class="notes-page__list" aria-labelledby="notes-list-title">
      <h2 id="notes-list-title" class="notes-page__list-title">Збережені нотатки</h2>
      <p v-if="notes.length === 0" class="notes-page__empty">
        Нотаток ще немає. Створи першу за допомогою форми вище.
      </p>

      <article v-for="note in notes" :key="note.id" class="notes-page__note">
        <div class="notes-page__note-header">
          <div>
            <h3 class="notes-page__book-title">{{ note.bookTitle }}</h3>
            <p class="notes-page__book-id">ID: {{ note.bookId }}</p>
          </div>
          <time class="notes-page__date" :datetime="note.updatedAt">
            {{ new Date(note.updatedAt).toLocaleDateString('uk-UA') }}
          </time>
        </div>
        <p class="notes-page__content">{{ note.content }}</p>
        <div class="notes-page__actions">
          <button
            type="button"
            class="notes-page__action"
            :disabled="isPending(note.id)"
            @click="editingNote = note"
          >
            Редагувати
          </button>
          <button
            type="button"
            class="notes-page__action notes-page__action--danger"
            :disabled="isPending(note.id)"
            @click="handleDelete(note.id)"
          >
            <i v-if="isPending(note.id)" class="pi pi-spin pi-spinner" aria-hidden="true" />
            {{ isPending(note.id) ? 'Видалення…' : 'Видалити' }}
          </button>
        </div>
      </article>
    </section>
  </section>
</template>

<style scoped lang="scss">
.notes-page {
  display: grid;
  gap: 1.5rem;

  &__header,
  &__note-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  &__title {
    margin: 0;
  }

  &__subtitle {
    margin: 0.35rem 0 0;
    color: var(--bt-text-muted);
  }

  &__count,
  &__date,
  &__book-id {
    color: var(--bt-text-muted);
    font-size: 0.875rem;
  }

  &__list {
    display: grid;
    gap: 0.85rem;
  }

  &__list-title {
    margin: 0;
    font-size: 1.2rem;
  }

  &__empty {
    margin: 0;
    color: var(--bt-text-muted);
  }

  &__note {
    padding: 1rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-md;
    background: var(--bt-surface);
  }

  &__book-title {
    margin: 0;
    font-size: 1rem;
  }

  &__book-id {
    margin: 0.15rem 0 0;
  }

  &__content {
    margin: 0.85rem 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  &__action {
    border: 0;
    padding: 0.4rem 0.65rem;
    border-radius: $border-radius-sm;
    background: var(--bt-bg);
    color: var(--bt-text);
    font: inherit;
    cursor: pointer;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.6;
    }

    &--danger {
      color: #dc2626;
    }
  }

  @media (max-width: $breakpoint-sm) {
    &__header,
    &__note-header {
      flex-direction: column;
      gap: 0.4rem;
    }
  }
}
</style>
