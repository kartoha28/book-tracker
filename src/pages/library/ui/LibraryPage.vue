<script setup lang="ts"></script>

<template>
  <section class="library-page">
    <h1 class="library-page__title">Моя бібліотека</h1>
    <p class="library-page__subtitle">
      Збережені книги та статуси читання (у розробці).
    </p>
  </section>
</template>

<style scoped lang="scss">
.library-page {
  &__title {
    margin: 0 0 0.5rem;
  }

  &__subtitle {
    margin: 0;
    color: var(--bt-text-muted);
  }
}
</style>
