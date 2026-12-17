<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found-page">
    <h1 class="not-found-page__code">404</h1>
    <p class="not-found-page__message">Сторінку не знайдено</p>
    <RouterLink to="/" class="not-found-page__link">Повернутися до каталогу</RouterLink>
  </section>
</template>

<style scoped lang="scss">
.not-found-page {
  text-align: center;
  padding: 4rem 1rem;

  &__code {
    font-size: 4rem;
    margin: 0;
  }

  &__message {
    color: var(--bt-text-muted);
    margin: 0.5rem 0 1.5rem;
  }

  &__link {
    color: var(--bt-accent);
    font-weight: 600;
  }
}
</style>
