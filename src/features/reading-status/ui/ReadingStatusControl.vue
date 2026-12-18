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
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;

  &__add,
  &__remove {
    border: 0;
    padding: 0.5rem 0.75rem;
    border-radius: $border-radius-sm;
    font: inherit;
    cursor: pointer;
  }

  &__add {
    background-color: var(--bt-accent);
    color: #fff;
  }

  &__label {
    font-size: 0.875rem;
    color: var(--bt-text-muted);
  }

  &__select {
    min-height: 2.25rem;
    padding: 0.35rem 2rem 0.35rem 0.6rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background-color: var(--bt-surface);
    color: var(--bt-text);
    font: inherit;
  }

  &__remove {
    background-color: transparent;
    color: var(--bt-text-muted);

    &:hover {
      color: #dc2626;
    }
  }
}
</style>
