<script setup lang="ts">
import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, ref } from 'vue'
import { useRouter } from 'vue-router'
import { prefetchBookDetails, type Book } from '@/entities/book'
import { SearchBooks } from '@/features/search-books'
import { SortBooks } from '@/features/sort-books'
import { AppPagination } from '@/shared/ui'
import { BookList } from '@/widgets/book-list'
import { useBooksQuery } from '../model/useBooksQuery'

defineOptions({ name: 'CatalogPage' })

const router = useRouter()

const {
  books,
  total,
  page,
  pageSize,
  query,
  sort,
  loading,
  error,
  isEmpty,
  setQuery,
  setSort,
  setPage,
  retry,
} = useBooksQuery()

const savedScrollY = ref(0)

onDeactivated(() => {
  savedScrollY.value = window.scrollY
})

onActivated(() => {
  if (savedScrollY.value > 0) {
    void nextTick(() => {
      window.scrollTo({ top: savedScrollY.value, behavior: 'instant' })
    })
  }
})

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

const showPagination = computed(() => !error.value && books.value.length > 0)

function handleSelectBook(book: Book): void {
  void router.push({ name: 'book-details', params: { id: book.id } })
}

/** Затримка, щоб не вантажити кожну книгу, над якою мишка просто пролітає */
const PREFETCH_DELAY_MS = 200
let prefetchTimer: ReturnType<typeof setTimeout> | null = null

function cancelPrefetch(): void {
  if (prefetchTimer !== null) {
    clearTimeout(prefetchTimer)
    prefetchTimer = null
  }
}

function handleHoverBook(book: Book): void {
  cancelPrefetch()
  prefetchTimer = setTimeout(() => {
    prefetchTimer = null
    prefetchBookDetails(book.id)
  }, PREFETCH_DELAY_MS)
}

onDeactivated(cancelPrefetch)
onBeforeUnmount(cancelPrefetch)

interface QuickTopic {
  label: string
  query: string
}

const QUICK_TOPICS: readonly QuickTopic[] = [
  { label: 'Усі', query: '' },
  { label: 'Фентезі', query: 'subject:fantasy' },
  { label: 'Наукова фантастика', query: 'subject:science_fiction' },
  { label: 'Класика', query: 'subject:classics' },
  { label: 'Детективи', query: 'subject:mystery' },
  { label: 'Історія', query: 'subject:history' },
  { label: 'Психологія', query: 'subject:psychology' },
]

function isTopicActive(topicQuery: string): boolean {
  return query.value.trim().toLowerCase() === topicQuery.toLowerCase()
}

function handleTopicSelect(topicQuery: string): void {
  if (isTopicActive(topicQuery)) {
    return
  }
  setQuery(topicQuery)
}

function handlePageChange(nextPage: number): void {
  setPage(nextPage)
  window.scrollTo({ top: 0, behavior: 'smooth' })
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
        <SortBooks :model-value="sort" :disabled="loading" @update:model-value="setSort" />
      </div>

      <div class="catalog-page__topics" role="group" aria-label="Швидкі добірки за темами">
        <button
          v-for="topic in QUICK_TOPICS"
          :key="topic.label"
          type="button"
          :class="[
            'catalog-page__topic-chip',
            { 'catalog-page__topic-chip--active': isTopicActive(topic.query) },
          ]"
          :disabled="loading"
          @click="handleTopicSelect(topic.query)"
        >
          {{ topic.label }}
        </button>
      </div>
    </header>

    <BookList
      :books="books"
      :loading="loading"
      :error="error"
      :empty="isEmpty"
      :empty-text="emptyText"
      @select="handleSelectBook"
      @hover="handleHoverBook"
      @retry="retry"
    />

    <AppPagination
      v-if="showPagination"
      :page="page"
      :total-records="total"
      :page-size="pageSize"
      :disabled="loading"
      @update:page="handlePageChange"
    />
  </section>
</template>

<style scoped lang="scss">
.catalog-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;

  &__header {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  &__heading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.35rem 1rem;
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
    align-items: center;
    gap: 0.75rem;
    width: 100%;

    @media (max-width: $breakpoint-sm) {
      flex-direction: column;
      align-items: stretch;
    }
  }

  &__topics {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  &__topic-chip {
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--bt-border);
    border-radius: 999px;
    background-color: var(--bt-surface);
    color: var(--bt-text-muted);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      color 0.15s ease,
      background-color 0.15s ease;

    &:hover:not(:disabled) {
      border-color: var(--bt-accent);
      color: var(--bt-accent);
    }

    &--active {
      border-color: var(--bt-accent);
      background-color: var(--bt-accent);
      color: #fff;

      &:hover:not(:disabled) {
        color: #fff;
        background-color: var(--bt-accent-hover);
      }
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}
</style>
