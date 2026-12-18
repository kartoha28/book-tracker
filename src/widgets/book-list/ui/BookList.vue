<script setup lang="ts">
import { BookCard, type Book } from '@/entities/book'
import { ReadingStatusControl } from '@/features/reading-status'
import { AsyncState } from '@/shared/ui'

withDefaults(
  defineProps<{
    books: Book[]
    loading: boolean
    error: string | null
    empty: boolean
    emptyText?: string
  }>(),
  {
    emptyText: 'Книг за вашим запитом не знайдено',
  },
)

const emit = defineEmits<{
  select: [book: Book]
  hover: [book: Book]
  retry: []
}>()
</script>

<template>
  <AsyncState
    :loading="loading"
    :error="error"
    :empty="empty"
    loading-text="Завантаження каталогу книг…"
    :empty-text="emptyText"
    @retry="emit('retry')"
  >
    <div class="book-list" role="list">
      <div v-for="book in books" :key="book.id" class="book-list__item" role="listitem">
        <BookCard
          :book="book"
          @select="emit('select', $event)"
          @hover="emit('hover', $event)"
        >
          <template #actions="{ book: item }">
            <ReadingStatusControl :book="item" />
          </template>
        </BookCard>
      </div>
    </div>
  </AsyncState>
</template>

<style scoped lang="scss">
.book-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.25rem;

  &__item {
    display: flex;

    > * {
      width: 100%;
    }
  }

  @media (max-width: $breakpoint-sm) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
}
</style>
