<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="book-details-page">
    <h1 class="book-details-page__title">Деталі книги</h1>
    <p class="book-details-page__subtitle">ID книги: {{ route.params.id }}</p>
  </section>
</template>

<style scoped lang="scss">
.book-details-page {
  &__title {
    margin: 0 0 0.5rem;
  }

  &__subtitle {
    margin: 0;
    color: var(--bt-text-muted);
  }
}
</style>
