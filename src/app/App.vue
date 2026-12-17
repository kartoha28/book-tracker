<script setup lang="ts">
import Toast from 'primevue/toast'
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-layout">
    <Toast position="bottom-right" />

    <header class="app-layout__header">
      <div class="bt-container app-layout__header-inner">
        <RouterLink to="/" class="app-layout__brand">
          <i class="pi pi-book" />
          <span>Book Tracker</span>
        </RouterLink>

        <nav class="app-layout__nav" aria-label="Головна навігація">
          <RouterLink to="/" class="app-layout__link" exact-active-class="app-layout__link--active">
            Каталог
          </RouterLink>
          <RouterLink
            to="/library"
            class="app-layout__link"
            active-class="app-layout__link--active"
          >
            Моя бібліотека
          </RouterLink>
          <RouterLink to="/notes" class="app-layout__link" active-class="app-layout__link--active">
            Нотатки
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="app-layout__main bt-container">
      <RouterView v-slot="{ Component }">
        <KeepAlive include="CatalogPage">
          <component :is="Component" />
        </KeepAlive>
      </RouterView>
    </main>

    <footer class="app-layout__footer">
      <div class="bt-container">
        <span>Team 3 — Book Tracker · Open Library API</span>
      </div>
    </footer>
  </div>
</template>

<style scoped lang="scss">
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  &__header {
    height: $header-height;
    background-color: var(--bt-surface);
    border-bottom: 1px solid var(--bt-border);
    position: sticky;
    top: 0;
    z-index: 100;
  }

  &__header-inner {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 700;
    font-size: 1.125rem;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  &__link {
    color: var(--bt-text-muted);
    font-weight: 500;
    transition: color 0.15s ease;

    &:hover,
    &--active {
      color: var(--bt-accent);
    }
  }

  &__main {
    flex: 1;
    padding-top: 1.5rem;
    padding-bottom: 2rem;
  }

  &__footer {
    padding: 1rem 0;
    border-top: 1px solid var(--bt-border);
    color: var(--bt-text-muted);
    font-size: 0.875rem;
    text-align: center;
  }
}
</style>
