<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import type { Note } from '@/entities/note'
import { useLibraryStore } from '@/entities/library'

const props = defineProps<{
  note?: Note | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  submit: [values: { bookId: string; bookTitle: string; content: string }]
  cancel: []
}>()

const libraryStore = useLibraryStore()
const { entries } = storeToRefs(libraryStore)

const bookOptions = computed(() => {
  const options = entries.value.map(({ id, title, authorNames }) => ({
    id,
    title,
    authorNames,
    isInLibrary: true,
  }))

  if (props.note && !options.some((book) => book.id === props.note?.bookId)) {
    options.unshift({
      id: props.note.bookId,
      title: props.note.bookTitle,
      authorNames: [],
      isInLibrary: false,
    })
  }

  return options
})

const validationSchema = toTypedSchema(
  z.object({
    bookId: z
      .string()
      .trim()
      .min(1, 'Оберіть книгу з бібліотеки.')
      .max(100, 'ID книги задовгий.')
      .refine(
        (id) => bookOptions.value.some((book) => book.id === id),
        'Оберіть книгу зі списку.',
      ),
    bookTitle: z
      .string()
      .trim()
      .min(1, 'Вкажіть назву книги.')
      .max(200, 'Назва книги має містити не більше 200 символів.'),
    content: z
      .string()
      .trim()
      .min(3, 'Нотатка має містити щонайменше 3 символи.')
      .max(2000, 'Нотатка має містити не більше 2000 символів.'),
  }),
)

const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema,
  initialValues: {
    bookId: props.note?.bookId ?? '',
    bookTitle: props.note?.bookTitle ?? '',
    content: props.note?.content ?? '',
  },
})

const [bookId, bookIdAttrs] = defineField('bookId')
const [bookTitle] = defineField('bookTitle')
const [content, contentAttrs] = defineField('content')

watch(bookId, (selectedId) => {
  const selectedBook = bookOptions.value.find((book) => book.id === selectedId)
  bookTitle.value = selectedBook?.title ?? ''
})

watch(
  () => props.note,
  (note) => {
    resetForm({
      values: {
        bookId: note?.bookId ?? '',
        bookTitle: note?.bookTitle ?? '',
        content: note?.content ?? '',
      },
    })
  },
)

const submitForm = handleSubmit((values) => {
  emit('submit', values)
})
</script>

<template>
  <form class="note-form" novalidate @submit="submitForm">
    <h2 class="note-form__title">{{ note ? 'Редагувати нотатку' : 'Нова нотатка' }}</h2>

    <p v-if="entries.length === 0 && !note" class="note-form__hint">
      Щоб створити нотатку, спочатку додай книгу до бібліотеки.
      <RouterLink :to="{ name: 'catalog' }">Перейти до каталогу</RouterLink>
    </p>

    <div class="note-form__field">
      <label class="note-form__label" for="note-book-id">Книга з бібліотеки</label>
      <select
        id="note-book-id"
        v-model="bookId"
        v-bind="bookIdAttrs"
        class="note-form__input"
        :disabled="Boolean(note) || submitting"
        :aria-invalid="Boolean(errors.bookId)"
        :aria-describedby="errors.bookId ? 'note-book-id-error' : undefined"
      >
        <option value="" disabled>Оберіть книгу</option>
        <option v-for="book in bookOptions" :key="book.id" :value="book.id">
          {{ book.title }}
          <template v-if="book.authorNames.length"> — {{ book.authorNames.join(', ') }}</template>
          <template v-else-if="!book.isInLibrary"> — більше не в бібліотеці</template>
        </option>
      </select>
      <small v-if="errors.bookId" id="note-book-id-error" class="note-form__error">
        {{ errors.bookId }}
      </small>
    </div>

    <div class="note-form__field">
      <label class="note-form__label" for="note-content">Нотатка</label>
      <textarea
        id="note-content"
        v-model="content"
        v-bind="contentAttrs"
        class="note-form__input note-form__textarea"
        rows="5"
        :aria-invalid="Boolean(errors.content)"
        :aria-describedby="errors.content ? 'note-content-error' : undefined"
      />
      <small v-if="errors.content" id="note-content-error" class="note-form__error">
        {{ errors.content }}
      </small>
    </div>

    <div class="note-form__actions">
      <button
        type="submit"
        class="note-form__submit"
        :disabled="submitting || bookOptions.length === 0"
      >
        <i v-if="submitting" class="pi pi-spin pi-spinner" aria-hidden="true" />
        {{ submitting ? 'Збереження…' : note ? 'Зберегти зміни' : 'Зберегти нотатку' }}
      </button>
      <button
        v-if="note"
        type="button"
        class="note-form__cancel"
        :disabled="submitting"
        @click="emit('cancel')"
      >
        Скасувати
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.note-form {
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid var(--bt-border);
  border-radius: $border-radius-md;
  background-color: var(--bt-surface);

  &__title {
    margin: 0;
    font-size: 1.15rem;
  }

  &__hint {
    margin: 0;
    color: var(--bt-text-muted);
    line-height: 1.5;

    a {
      color: var(--bt-accent);
      font-weight: 600;
    }
  }

  &__field {
    display: grid;
    gap: 0.35rem;
  }

  &__label {
    font-weight: 600;
  }

  &__input {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background: var(--bt-bg);
    color: var(--bt-text);
    font: inherit;

    &:focus {
      outline: 2px solid var(--bt-accent);
      outline-offset: 1px;
    }

    &[aria-invalid='true'] {
      border-color: #dc2626;
    }
  }

  &__textarea {
    resize: vertical;
  }

  &__error {
    color: #dc2626;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  &__submit,
  &__cancel {
    min-height: 2.5rem;
    padding: 0.5rem 0.85rem;
    border: 0;
    border-radius: $border-radius-sm;
    font: inherit;
    cursor: pointer;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.65;
    }
  }

  &__submit {
    background: var(--bt-accent);
    color: #fff;
  }

  &__cancel {
    background: var(--bt-bg);
    color: var(--bt-text);
  }
}
</style>
