<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Book } from '@/entities/book'
import { SearchBooks } from '@/features/search-books'
import { BookList } from '@/widgets/book-list'
import { useBooksQuery } from '../model/useBooksQuery'

defineOptions({ name: 'CatalogPage' })

const router = useRouter()

const { books, total, query, loading, error, isEmpty, setQuery, retry } = useBooksQuery()

const summaryText = computed(() => {
  if (loading.value) {
    return 'Шукаємо книги в Open Library…'
  }
  if (error.value) {
    return 'Сталася помилка під час завантаження каталогу'
  }
  if (query.value.trim()) {
    return `За запитом «${query.value.trim()}» знайдено ${total.value.toLocaleString('uk-UA')} книг`
  }
  return `У каталозі знайдено ${total.value.toLocaleString('uk-UA')} книг`
})

const emptyText = computed(() =>
  query.value.trim()
    ? `За запитом «${query.value.trim()}» нічого не знайдено. Спробуйте змінити ключові слова.`
    : 'Книг наразі не знайдено.',
)

function handleSelectBook(book: Book): void {
  void router.push({ name: 'book-details', params: { id: book.id } })
}
</script>

<template>
  <section class="catalog-page">
    <header class="catalog-page__header">
      <div class="catalog-page__heading">
        <h1 class="catalog-page__title">Каталог книг</h1>
        <p class="catalog-page__summary">{{ summaryText }}</p>
      </div>

      <div class="catalog-page__toolbar">
        <SearchBooks :model-value="query" @update:model-value="setQuery" />
      </div>
    </header>

    <BookList
      :books="books"
      :loading="loading"
      :error="error"
      :empty="isEmpty"
      :empty-text="emptyText"
      @select="handleSelectBook"
      @retry="retry"
    />
  </section>
</template>

<style scoped lang="scss">
.catalog-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  &__title {
    margin: 0;
    font-size: 1.75rem;
    line-height: 1.2;
  }

  &__summary {
    margin: 0;
    color: var(--bt-text-muted);
    font-size: 0.92rem;
  }

  &__toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    flex: 1 1 20rem;
    justify-content: flex-end;

    @media (max-width: $breakpoint-md) {
      flex-basis: 100%;
      justify-content: stretch;
    }
  }
}
</style>
