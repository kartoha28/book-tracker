<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Tag from 'primevue/tag'
import { AuthorCard } from '@/entities/author'
import { ReadingStatusControl } from '@/features/reading-status'
import { ReadingReviewForm } from '@/features/reading-review-form'
import type { LibraryBook } from '@/entities/library'
import { AsyncState, BaseButton, BaseCard } from '@/shared/ui'
import { useBookDetails } from '../model/useBookDetails'

const route = useRoute()
const router = useRouter()

const bookId = computed(() => {
  const id = route.params.id
  return Array.isArray(id) ? (id[0] ?? '') : (id ?? '')
})

const { book, authors, isLoading, isAuthorsLoading, error, retry } = useBookDetails(bookId)

const coverFailed = ref(false)

const authorNames = computed(() => authors.value.map((author) => author.name).join(', '))
const libraryBook = computed<LibraryBook | null>(() => {
  if (!book.value) {
    return null
  }

  return {
    id: book.value.id,
    title: book.value.title,
    authorNames: authors.value.map((author) => author.name),
    coverUrl: book.value.coverUrl,
  }
})

const authorsTitle = computed(() => (authors.value.length > 1 ? 'Про авторів' : 'Про автора'))

// Назва книги у вкладці браузера; скидаємо помилку обкладинки при переході на іншу книгу
watch(book, (current) => {
  coverFailed.value = false
  if (current) {
    document.title = `${current.title} — Book Tracker`
  }
})

function goBack(): void {
  // Якщо сторінку відкрили за прямим посиланням, повертатися нікуди — ведемо в каталог
  if (window.history.state?.back) {
    router.back()
  } else {
    void router.push({ name: 'catalog' })
  }
}
</script>

<template>
  <section class="book-details-page">
    <BaseButton
      class="book-details-page__back"
      label="Назад"
      icon="pi pi-arrow-left"
      variant="text"
      @click="goBack"
    />

    <AsyncState
      :loading="isLoading"
      :error="error"
      loading-text="Завантаження інформації про книгу…"
      @retry="retry"
    >
      <template v-if="book">
        <article class="book-details-page__hero">
          <div class="book-details-page__cover-wrapper">
            <img
              v-if="book.coverUrl && !coverFailed"
              :src="book.coverUrl"
              :alt="`Обкладинка книги ${book.title}`"
              class="book-details-page__cover"
              @error="coverFailed = true"
            />
            <div v-else class="book-details-page__cover-placeholder" aria-hidden="true">
              <i class="pi pi-book" />
              <span>Без обкладинки</span>
            </div>
          </div>

          <div class="book-details-page__info">
            <h1 class="book-details-page__title">{{ book.title }}</h1>

            <p class="book-details-page__authors">
              <template v-if="isAuthorsLoading">Завантаження авторів…</template>
              <template v-else-if="authorNames">{{ authorNames }}</template>
              <template v-else>Автор невідомий</template>
            </p>

            <dl class="book-details-page__meta">
              <div v-if="book.firstPublishDate" class="book-details-page__meta-item">
                <dt>Перша публікація</dt>
                <dd>{{ book.firstPublishDate }}</dd>
              </div>
              <div class="book-details-page__meta-item">
                <dt>Open Library ID</dt>
                <dd>{{ book.id }}</dd>
              </div>
            </dl>

            <ul v-if="book.subjects.length" class="book-details-page__subjects" aria-label="Теми">
              <li v-for="subject in book.subjects" :key="subject">
                <Tag :value="subject" severity="secondary" />
              </li>
            </ul>

            <div v-if="book.links.length" class="book-details-page__links">
              <a
                v-for="link in book.links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="book-details-page__link"
              >
                {{ link.title || link.url }}
                <i class="pi pi-external-link" aria-hidden="true" />
              </a>
            </div>

            <ReadingStatusControl
              v-if="libraryBook"
              :book="libraryBook"
              class="book-details-page__reading-status"
            />
          </div>
        </article>

        <BaseCard title="Опис" class="book-details-page__section">
          <p v-if="book.description" class="book-details-page__description">
            {{ book.description }}
          </p>
          <p v-else class="book-details-page__muted">Опис для цієї книги відсутній.</p>
        </BaseCard>

        <ReadingReviewForm :book-id="bookId" class="book-details-page__section" />

        <section class="book-details-page__section" aria-labelledby="book-authors-title">
          <h2 id="book-authors-title" class="book-details-page__section-title">
            {{ authorsTitle }}
          </h2>

          <p v-if="isAuthorsLoading" class="book-details-page__muted">
            Завантаження інформації про автора…
          </p>
          <div v-else-if="authors.length" class="book-details-page__authors-list">
            <AuthorCard v-for="author in authors" :key="author.id" :author="author" />
          </div>
          <p v-else class="book-details-page__muted">Інформація про автора відсутня.</p>
        </section>
      </template>
    </AsyncState>
  </section>
</template>

<style scoped lang="scss">
.book-details-page {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__back {
    align-self: flex-start;
  }

  &__hero {
    display: grid;
    grid-template-columns: 260px 1fr;
    gap: 2rem;
    align-items: start;
  }

  &__cover-wrapper {
    aspect-ratio: 2 / 3;
    border-radius: $border-radius-md;
    overflow: hidden;
    background-color: var(--bt-surface);
    border: 1px solid var(--bt-border);
  }

  &__cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  &__cover-placeholder {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    color: var(--bt-text-muted);

    .pi {
      font-size: 3rem;
      opacity: 0.6;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
  }

  &__title {
    margin: 0;
    font-size: clamp(1.5rem, 4vw, 2.25rem);
    line-height: 1.2;
  }

  &__authors {
    margin: 0;
    font-size: 1.1rem;
    color: var(--bt-text-muted);
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin: 0;
  }

  &__meta-item {
    dt {
      font-size: 0.8rem;
      color: var(--bt-text-muted);
    }

    dd {
      margin: 0;
      font-weight: 600;
    }
  }

  &__subjects {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__links {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--bt-accent);
    font-weight: 600;
  }

  &__section {
    margin-top: 1rem;
  }

  &__section-title {
    margin: 0 0 0.75rem;
    font-size: 1.25rem;
  }

  &__description {
    margin: 0;
    white-space: pre-line;
  }

  &__muted {
    margin: 0;
    color: var(--bt-text-muted);
    font-style: italic;
  }

  &__authors-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  @media (max-width: $breakpoint-md) {
    &__hero {
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }

    &__cover-wrapper {
      width: min(220px, 60%);
      margin: 0 auto;
    }

    &__info {
      text-align: center;
      align-items: center;
    }

    &__meta,
    &__subjects,
    &__links {
      justify-content: center;
    }
  }
}
</style>