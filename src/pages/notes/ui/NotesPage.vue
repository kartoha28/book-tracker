<script setup lang="ts"></script>

<template>
  <section class="notes-page">
    <h1 class="notes-page__title">Читацькі нотатки</h1>
    <p class="notes-page__subtitle">
      Особисті нотатки та рецензії до книг (у розробці).
    </p>
  </section>
</template>

<style scoped lang="scss">
.notes-page {
  &__title {
    margin: 0 0 0.5rem;
  }

  &__subtitle {
    margin: 0;
    color: var(--bt-text-muted);
  }
}
</style>
