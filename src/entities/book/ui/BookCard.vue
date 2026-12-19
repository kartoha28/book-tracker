<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Book } from '../model/types'

const props = defineProps<{
  book: Book
}>()

const emit = defineEmits<{
  select: [book: Book]
  hover: [book: Book]
}>()

const imageFailed = ref(false)
const imageLoaded = ref(false)

watch(
  () => props.book.coverUrl,
  () => {
    imageFailed.value = false
    imageLoaded.value = false
  },
)

const authorsText = computed(() =>
  props.book.authorNames.length > 0 ? props.book.authorNames.join(', ') : 'Невідомий автор',
)

const hasCover = computed(() => Boolean(props.book.coverUrl) && !imageFailed.value)

function handleSelect(): void {
  emit('select', props.book)
}

function handleHover(): void {
  emit('hover', props.book)
}

function handleImageLoad(event: Event): void {
  const img = event.target as HTMLImageElement | null
  if (img && (img.naturalWidth <= 1 || img.naturalHeight <= 1)) {
    imageFailed.value = true
    return
  }
  imageLoaded.value = true
}

function handleImageError(): void {
  imageFailed.value = true
}
</script>

<template>
  <article class="book-card" @mouseenter="handleHover">
    <div
      class="book-card__main"
      tabindex="0"
      role="button"
      :aria-label="`Відкрити деталі книги ${book.title}`"
      @click="handleSelect"
      @keydown.enter.prevent="handleSelect"
      @keydown.space.prevent="handleSelect"
    >
      <div class="book-card__cover-wrapper">
        <div
          v-if="!hasCover || !imageLoaded"
          class="book-card__cover-placeholder"
          aria-hidden="true"
        >
          <i class="pi pi-book book-card__cover-icon" />
          <span v-if="!hasCover" class="book-card__cover-fallback-text">Без обкладинки</span>
        </div>

        <img
          v-if="hasCover && book.coverUrl"
          :src="book.coverUrl"
          :alt="`Обкладинка книги ${book.title}`"
          :class="['book-card__cover', { 'book-card__cover--loaded': imageLoaded }]"
          loading="lazy"
          @load="handleImageLoad"
          @error="handleImageError"
        />

        <span v-if="book.ratingsAverage !== null" class="book-card__rating">
          <i class="pi pi-star-fill" />
          {{ book.ratingsAverage.toFixed(1) }}
        </span>
      </div>

      <div class="book-card__body">
        <h3 class="book-card__title" :title="book.title">
          {{ book.title }}
        </h3>
        <p class="book-card__authors" :title="authorsText">
          {{ authorsText }}
        </p>

        <div class="book-card__meta">
          <span v-if="book.firstPublishYear" class="book-card__meta-item">
            <i class="pi pi-calendar" />
            {{ book.firstPublishYear }}
          </span>
          <span v-if="book.editionCount > 0" class="book-card__meta-item">
            <i class="pi pi-copy" />
            {{ book.editionCount }} вид.
          </span>
        </div>
      </div>
    </div>

    <div v-if="$slots.actions" class="book-card__actions">
      <slot name="actions" :book="book" />
    </div>
  </article>
</template>

<style scoped lang="scss">
.book-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--bt-surface);
  border: 1px solid var(--bt-border);
  border-radius: $border-radius-md;
  overflow: hidden;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;

  &:hover,
  &:focus-within {
    transform: translateY(-3px);
    border-color: var(--bt-accent);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  }

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--bt-accent);
      outline-offset: -2px;
    }
  }

  &__cover-wrapper {
    position: relative;
    height: 240px;
    padding: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bt-bg);
    overflow: hidden;
  }

  &__cover {
    position: relative;
    z-index: 1;
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: 100%;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.16);
    display: block;
    opacity: 0;
    transition: opacity 0.2s ease;

    &--loaded {
      opacity: 1;
    }
  }

  &__cover-placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem;
    text-align: center;
    color: var(--bt-text-muted);
    background: linear-gradient(135deg, var(--bt-bg) 0%, var(--bt-border) 100%);
  }

  &__cover-icon {
    font-size: 2rem;
    opacity: 0.5;
  }

  &__cover-fallback-text {
    font-size: 0.8rem;
  }

  &__rating {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    background-color: rgba(15, 23, 42, 0.82);
    color: #fbbf24;
    font-size: 0.78rem;
    font-weight: 600;
  }

  &__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.85rem;
  }

  &__title {
    margin: 0;
    font-size: 0.98rem;
    font-weight: 600;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__authors {
    margin: 0;
    font-size: 0.85rem;
    color: var(--bt-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__meta {
    margin-top: auto;
    padding-top: 0.45rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    font-size: 0.78rem;
    color: var(--bt-text-muted);
  }

  &__meta-item {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  &__actions {
    padding: 0.65rem 0.85rem;
    border-top: 1px solid var(--bt-border);
  }

  @media (max-width: $breakpoint-sm) {
    &__main {
      flex-direction: row;
      align-items: stretch;
    }

    &__cover-wrapper {
      width: 96px;
      height: auto;
      min-height: 132px;
      padding: 0.4rem;
      flex-shrink: 0;
    }

    &__cover-icon {
      font-size: 1.5rem;
    }

    &__cover-fallback-text {
      font-size: 0.7rem;
    }

    &__rating {
      top: 0.35rem;
      right: 0.35rem;
      padding: 0.15rem 0.4rem;
      font-size: 0.72rem;
    }

    &__body {
      min-width: 0;
      padding: 0.75rem;
    }
  }
}
</style>
