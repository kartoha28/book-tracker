<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { BaseButton } from '@/shared/ui'

const route = useRoute()
const router = useRouter()

function goBack(): void {
  if (window.history.state?.back) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <section class="not-found-page">
    <i class="pi pi-compass not-found-page__icon" aria-hidden="true" />
    <h1 class="not-found-page__code">404</h1>
    <p class="not-found-page__message">Сторінку не знайдено</p>
    <p class="not-found-page__path">
      Адреси <code>{{ route.fullPath }}</code> не існує. Можливо, посилання застаріло або в ньому
      помилка.
    </p>

    <div class="not-found-page__actions">
      <BaseButton label="До каталогу" icon="pi pi-home" @click="router.push('/')" />
      <BaseButton label="Назад" icon="pi pi-arrow-left" variant="secondary" @click="goBack" />
    </div>
  </section>
</template>

<style scoped lang="scss">
.not-found-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 4rem 1rem;
  text-align: center;

  &__icon {
    font-size: 3rem;
    color: var(--bt-accent);
  }

  &__code {
    margin: 0;
    font-size: clamp(4rem, 15vw, 7rem);
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  &__message {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
  }

  &__path {
    max-width: 28rem;
    margin: 0 0 1rem;
    color: var(--bt-text-muted);
    word-break: break-word;

    code {
      padding: 0.1rem 0.35rem;
      border-radius: $border-radius-sm;
      background-color: var(--bt-surface);
      border: 1px solid var(--bt-border);
      font-size: 0.85em;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
  }
}
</style>