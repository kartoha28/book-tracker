<script setup lang="ts">
import { watch } from 'vue'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import type { Note } from '@/entities/note'

const props = defineProps<{
  note?: Note | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  submit: [values: { bookId: string; bookTitle: string; content: string }]
  cancel: []
}>()

const validationSchema = toTypedSchema(
  z.object({
    bookId: z.string().trim().min(1, 'Вкажіть ID книги.').max(100, 'ID книги задовгий.'),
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
const [bookTitle, bookTitleAttrs] = defineField('bookTitle')
const [content, contentAttrs] = defineField('content')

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

    <div class="note-form__field">
      <label class="note-form__label" for="note-book-id">ID книги</label>
      <input
        id="note-book-id"
        v-model="bookId"
        v-bind="bookIdAttrs"
        class="note-form__input"
        :disabled="Boolean(note) || submitting"
        autocomplete="off"
        :aria-invalid="Boolean(errors.bookId)"
        :aria-describedby="errors.bookId ? 'note-book-id-error' : undefined"
      />
      <small v-if="errors.bookId" id="note-book-id-error" class="note-form__error">
        {{ errors.bookId }}
      </small>
    </div>

    <div class="note-form__field">
      <label class="note-form__label" for="note-book-title">Назва книги</label>
      <input
        id="note-book-title"
        v-model="bookTitle"
        v-bind="bookTitleAttrs"
        class="note-form__input"
        :disabled="Boolean(note) || submitting"
        :aria-invalid="Boolean(errors.bookTitle)"
        :aria-describedby="errors.bookTitle ? 'note-book-title-error' : undefined"
      />
      <small v-if="errors.bookTitle" id="note-book-title-error" class="note-form__error">
        {{ errors.bookTitle }}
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
      <button type="submit" class="note-form__submit" :disabled="submitting">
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

  &__field {
    display: grid;
    gap: 0.35rem;
  }

  &__label {
    font-weight: 600;
  }

  &__input {
    width: 100%;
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
