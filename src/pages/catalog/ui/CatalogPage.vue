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
  genre,
  sort,
  loading,
  error,
  isEmpty,
  setQuery,
  setGenre,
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

interface GenreOption {
  label: string
  value: string
}

const GENRE_OPTIONS: readonly GenreOption[] = [
  { label: 'Усі', value: '' },
  { label: 'Художня', value: 'fiction' },
  { label: 'Фентезі', value: 'fantasy' },
  { label: 'Фантастика', value: 'science_fiction' },
  { label: 'Класика', value: 'classics' },
  { label: 'Детективи', value: 'mystery' },
  { label: 'Трилери', value: 'thriller' },
  { label: 'Романтика', value: 'romance' },
  { label: 'Історія', value: 'history' },
  { label: 'Біографії', value: 'biography' },
  { label: 'Психологія', value: 'psychology' },
  { label: 'Програмування', value: 'programming' },
]

const activeGenreLabel = computed(() => {
  const current = genre.value.trim().toLowerCase()
  if (!current) {
    return null
  }
  return GENRE_OPTIONS.find((item) => item.value === current)?.label ?? current
})

const summaryText = computed(() => {
  if (loading.value) {
    return 'Шукаємо книги в Open Library…'
  }
  if (error.value) {
    return 'Сталася помилка під час завантаження каталогу'
  }
  const countText = total.value.toLocaleString('uk-UA')
  const trimmedQuery = query.value.trim()
  if (trimmedQuery && activeGenreLabel.value) {
    return `За запитом «${trimmedQuery}» у жанрі «${activeGenreLabel.value}» знайдено ${countText} книг`
  }
  if (trimmedQuery) {
    return `За запитом «${trimmedQuery}» знайдено ${countText} книг`
  }
  if (activeGenreLabel.value) {
    return `У жанрі «${activeGenreLabel.value}» знайдено ${countText} книг`
  }
  return `У каталозі знайдено ${countText} книг`
})

const emptyText = computed(() => {
  const trimmedQuery = query.value.trim()
  if (trimmedQuery && activeGenreLabel.value) {
    return `За запитом «${trimmedQuery}» у жанрі «${activeGenreLabel.value}» нічого не знайдено.`
  }
  if (trimmedQuery) {
    return `За запитом «${trimmedQuery}» нічого не знайдено. Спробуйте змінити ключові слова.`
  }
  if (activeGenreLabel.value) {
    return `У жанрі «${activeGenreLabel.value}» книг не знайдено.`
  }
  return 'Книг наразі не знайдено.'
})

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

function isGenreActive(genreValue: string): boolean {
  return genre.value.trim().toLowerCase() === genreValue.toLowerCase()
}

function handleGenreSelect(genreValue: string): void {
  if (isGenreActive(genreValue)) {
    return
  }
  setGenre(genreValue)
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

      <div class="catalog-page__genres" role="group" aria-label="Фільтр за жанрами">
        <button
          v-for="item in GENRE_OPTIONS"
          :key="item.label"
          type="button"
          :class="[
            'catalog-page__genre-chip',
            { 'catalog-page__genre-chip--active': isGenreActive(item.value) },
          ]"
          :disabled="loading"
          @click="handleGenreSelect(item.value)"
        >
          {{ item.label }}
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

  &__genres {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    overflow-x: auto;
    padding-bottom: 0.25rem;
    scrollbar-width: thin;

    &::-webkit-scrollbar {
      height: 5px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: var(--bt-border);
      border-radius: 999px;
    }
  }

  &__genre-chip {
    flex-shrink: 0;
    padding: 0.32rem 0.75rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background-color: var(--bt-surface);
    color: var(--bt-text-muted);
    font: inherit;
    font-size: 0.83rem;
    font-weight: 500;
    white-space: nowrap;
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
