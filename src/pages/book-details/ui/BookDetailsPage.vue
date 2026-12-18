<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ReadingReviewForm } from '@/features/reading-review-form'

const route = useRoute()
const bookId = computed(() => String(route.params.id))
</script>

<template>
  <section class="book-details-page">
    <h1 class="book-details-page__title">Деталі книги</h1>
    <p class="book-details-page__subtitle">ID книги: {{ bookId }}</p>
    <ReadingReviewForm :book-id="bookId" />
  </section>
</template>

<style scoped lang="scss">
.book-details-page {
  display: grid;
  gap: 1rem;

  &__title {
    margin: 0 0 0.5rem;
  }

  &__subtitle {
    margin: 0;
    color: var(--bt-text-muted);
  }
}
</style>
