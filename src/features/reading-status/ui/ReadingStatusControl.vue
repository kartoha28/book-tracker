<script setup lang="ts">
import { computed } from 'vue'
import {
  isReadingStatus,
  READING_STATUSES,
  READING_STATUS_LABELS,
  useLibraryStore,
  type LibraryBook,
} from '@/entities/library'

const props = defineProps<{
  book: LibraryBook
}>()

const libraryStore = useLibraryStore()

const entry = computed(() => libraryStore.getEntry(props.book.id))

function handleStatusChange(event: Event): void {
  if (!(event.currentTarget instanceof HTMLSelectElement)) {
    return
  }

  const status = event.currentTarget.value
  if (isReadingStatus(status)) {
    libraryStore.setBookStatus(props.book.id, status)
  }
}
</script>

<template>
  <div class="reading-status-control">
    <button
      v-if="!entry"
      type="button"
      class="reading-status-control__add"
      @click="libraryStore.addBook(book)"
    >
      <i class="pi pi-plus" aria-hidden="true" />
      Додати до бібліотеки
    </button>

    <template v-else>
      <label class="reading-status-control__label" :for="`reading-status-${book.id}`">
        Статус читання
      </label>
      <select
        :id="`reading-status-${book.id}`"
        class="reading-status-control__select"
        :value="entry.status"
        @change="handleStatusChange"
      >
        <option v-for="status in READING_STATUSES" :key="status" :value="status">
          {{ READING_STATUS_LABELS[status] }}
        </option>
      </select>
      <button
        type="button"
        class="reading-status-control__remove"
        @click="libraryStore.removeBook(book.id)"
      >
        Видалити з бібліотеки
      </button>
    </template>
  </div>
</template>

<style scoped lang="scss">
.reading-status-control {
  display: flex;
  width: 100%;
  min-width: 0;
  flex-direction: column;
  align-items: stretch;
  gap: 0.5rem;

  &__add,
  &__remove {
    width: 100%;
    min-width: 0;
    border: 0;
    padding: 0.5rem 0.75rem;
    border-radius: $border-radius-sm;
    font: inherit;
    cursor: pointer;
    overflow-wrap: anywhere;
  }

  &__add {
    background-color: var(--bt-accent);
    color: #fff;
  }

  &__label {
    font-size: 0.875rem;
    color: var(--bt-text-muted);
    overflow-wrap: anywhere;
  }

  &__select {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: 2.25rem;
    padding: 0.35rem 2rem 0.35rem 0.6rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background-color: var(--bt-surface);
    color: var(--bt-text);
    font: inherit;
  }

  &__remove {
    display: inline-flex;
    flex: 1 1 100%;
    min-height: 2.75rem;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(220, 38, 38, 0.4);
    background-color: rgba(220, 38, 38, 0.08);
    color: #b91c1c;
    line-height: 1.25;
    text-align: center;
    white-space: normal;
    overflow-wrap: break-word;
    transition:
      background-color 0.15s ease,
      color 0.15s ease,
      border-color 0.15s ease;

    &:hover {
      border-color: #dc2626;
      background-color: #dc2626;
      color: #fff;
    }

    &:focus-visible {
      outline: 2px solid #dc2626;
      outline-offset: 2px;
    }
  }
}

.app-dark .reading-status-control__remove {
  border-color: rgba(248, 113, 113, 0.5);
  background-color: rgba(248, 113, 113, 0.12);
  color: #fca5a5;

  &:hover {
    border-color: #ef4444;
    background-color: #ef4444;
    color: #fff;
  }
}
</style>
