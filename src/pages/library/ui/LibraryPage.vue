<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import {
  READING_STATUSES,
  READING_STATUS_LABELS,
  useLibraryStore,
  type ReadingStatus,
} from '@/entities/library'
import { ReadingStatusControl } from '@/features/reading-status'

type LibraryFilter = ReadingStatus | 'all'

const libraryStore = useLibraryStore()
const { entries, count, statusCounts } = storeToRefs(libraryStore)
const statusFilter = ref<LibraryFilter>('all')
const failedCovers = ref(new Set<string>())

const filteredEntries = computed(() =>
  statusFilter.value === 'all'
    ? entries.value
    : entries.value.filter((entry) => entry.status === statusFilter.value),
)

const hasNoBooks = computed(() => entries.value.length === 0)
const hasNoFilteredBooks = computed(
  () => entries.value.length > 0 && filteredEntries.value.length === 0,
)

function handleCoverError(bookId: string): void {
  failedCovers.value.add(bookId)
}
</script>

<template>
  <section class="library-page">
    <header class="library-page__header">
      <div class="library-page__heading">
        <h1 class="library-page__title">Моя бібліотека</h1>
        <p class="library-page__subtitle">
          Збережено книг: <strong>{{ count }}</strong>
        </p>
      </div>

      <div class="library-page__filter">
        <label class="library-page__filter-label" for="library-status-filter">
          Фільтр за статусом
        </label>
        <select
          id="library-status-filter"
          v-model="statusFilter"
          class="library-page__filter-select"
        >
          <option value="all">Усі статуси ({{ count }})</option>
          <option v-for="status in READING_STATUSES" :key="status" :value="status">
            {{ READING_STATUS_LABELS[status] }} ({{ statusCounts[status] }})
          </option>
        </select>
      </div>
    </header>

    <div v-if="hasNoBooks" class="library-page__empty">
      <i class="pi pi-book library-page__empty-icon" aria-hidden="true" />
      <h2 class="library-page__empty-title">Бібліотека поки порожня</h2>
      <p class="library-page__empty-text">
        Додавай книги з каталогу — вони з’являться тут.
      </p>
      <RouterLink :to="{ name: 'catalog' }" class="library-page__catalog-link">
        <i class="pi pi-search" aria-hidden="true" />
        Перейти до каталогу
      </RouterLink>
    </div>

    <p v-else-if="hasNoFilteredBooks" class="library-page__empty">
      У цій категорії поки немає книг. Спробуй вибрати інший статус.
    </p>

    <ul v-else class="library-page__list" aria-label="Книги у вашій бібліотеці">
      <li v-for="entry in filteredEntries" :key="entry.id" class="library-page__item">
        <article class="library-page__book">
          <div class="library-page__cover">
            <img
              v-if="entry.coverUrl && !failedCovers.has(entry.id)"
              :src="entry.coverUrl"
              :alt="`Обкладинка книги ${entry.title}`"
              loading="lazy"
              @error="handleCoverError(entry.id)"
            />
            <div v-else class="library-page__cover-placeholder" aria-hidden="true">
              <i class="pi pi-book" />
              <span>Без обкладинки</span>
            </div>
          </div>

          <div class="library-page__book-info">
            <h2 class="library-page__book-title" :title="entry.title">
              {{ entry.title }}
            </h2>
            <p class="library-page__authors">
              {{
                entry.authorNames.length > 0
                  ? entry.authorNames.join(', ')
                  : 'Невідомий автор'
              }}
            </p>
            <p class="library-page__added">
              Додано {{ new Date(entry.addedAt).toLocaleDateString('uk-UA') }}
            </p>
          </div>

          <ReadingStatusControl :book="entry" />
        </article>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.library-page {
  display: grid;
  gap: 1.5rem;
  min-width: 0;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
  }

  &__heading {
    min-width: 0;
  }

  &__title {
    margin: 0;
    font-size: 1.75rem;
    line-height: 1.2;
  }

  &__subtitle {
    margin: 0.4rem 0 0;
    color: var(--bt-text-muted);
  }

  &__filter {
    display: grid;
    gap: 0.35rem;
    min-width: min(100%, 15rem);
  }

  &__filter-label {
    font-size: 0.875rem;
    font-weight: 600;
  }

  &__filter-select {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.5rem 2rem 0.5rem 0.65rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background: var(--bt-surface);
    color: var(--bt-text);
    font: inherit;
  }

  &__list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    min-width: 0;
  }

  &__book {
    display: grid;
    grid-template-columns: 5.5rem minmax(0, 1fr);
    align-content: start;
    gap: 0.85rem;
    height: 100%;
    padding: 1rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-md;
    background: var(--bt-surface);
  }

  &__cover {
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: $border-radius-sm;
    background: var(--bt-bg);

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__cover-placeholder {
    display: flex;
    height: 100%;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding: 0.4rem;
    color: var(--bt-text-muted);
    font-size: 0.7rem;
    text-align: center;

    .pi {
      font-size: 1.4rem;
    }
  }

  &__book-info {
    min-width: 0;
  }

  &__book-title {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    overflow-wrap: anywhere;
    font-size: 1rem;
    line-height: 1.35;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }

  &__authors,
  &__added {
    margin: 0.4rem 0 0;
    color: var(--bt-text-muted);
    font-size: 0.82rem;
    overflow-wrap: anywhere;
  }

  &__book > :deep(.reading-status-control) {
    grid-column: 1 / -1;
    align-content: start;
  }

  &__empty {
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 2.5rem 1rem;
    border: 1px dashed var(--bt-border);
    border-radius: $border-radius-md;
    color: var(--bt-text-muted);
    text-align: center;
  }

  &__empty-icon {
    color: var(--bt-accent);
    font-size: 2rem;
  }

  &__empty-title {
    margin: 0;
    color: var(--bt-text);
    font-size: 1.1rem;
  }

  &__empty-text {
    margin: 0;
  }

  &__catalog-link {
    display: inline-flex;
    min-height: 2.75rem;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
    padding: 0.65rem 1rem;
    border-radius: $border-radius-sm;
    background: var(--bt-accent);
    color: #fff;
    font-weight: 600;
    text-align: center;
    transition: filter 0.15s ease;

    &:hover {
      filter: brightness(0.92);
    }

    &:focus-visible {
      outline: 2px solid var(--bt-text);
      outline-offset: 3px;
    }
  }

  @media (max-width: $breakpoint-sm) {
    gap: 1rem;

    &__header {
      align-items: stretch;
    }

    &__filter {
      width: 100%;
    }

    &__list {
      grid-template-columns: 1fr;
      gap: 0.75rem;
    }

    &__book {
      grid-template-columns: 4.5rem minmax(0, 1fr);
      gap: 0.75rem;
      padding: 0.85rem;
    }
  }
}
</style>
