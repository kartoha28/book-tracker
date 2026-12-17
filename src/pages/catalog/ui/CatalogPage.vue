<script setup lang="ts">
defineOptions({ name: 'CatalogPage' })
</script>

<template>
  <section class="catalog-page">
    <h1 class="catalog-page__title">Каталог книг</h1>
    <p class="catalog-page__subtitle">
      Пошук, сортування та пагінація книг з Open Library API (у розробці).
    </p>
  </section>
</template>

<style scoped lang="scss">
.catalog-page {
  &__title {
    margin: 0 0 0.5rem;
  }

  &__subtitle {
    margin: 0;
    color: var(--bt-text-muted);
  }
}
</style>
