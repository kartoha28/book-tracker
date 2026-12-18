<script setup lang="ts">
import Toast from 'primevue/toast'
import { RouterView } from 'vue-router'
import { AppHeader } from '@/widgets/app-header'
</script>

<template>
  <div class="app-layout">
    <Toast position="bottom-right" />

    <AppHeader />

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