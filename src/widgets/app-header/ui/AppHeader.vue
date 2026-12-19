<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useLibraryStore } from '@/entities/library'
import { useNotesStore } from '@/entities/note'

interface NavItem {
  to: string
  label: string
  icon: string
  exact?: boolean
  badge?: number
}

const route = useRoute()
const libraryStore = useLibraryStore()
const notesStore = useNotesStore()

const isMenuOpen = ref(false)
const isDarkMode = ref(document.documentElement.classList.contains('app-dark'))

const navItems = computed<NavItem[]>(() => [
  { to: '/', label: 'Каталог', icon: 'pi pi-search', exact: true },
  { to: '/library', label: 'Моя бібліотека', icon: 'pi pi-bookmark', badge: libraryStore.count },
  { to: '/notes', label: 'Нотатки', icon: 'pi pi-pencil', badge: notesStore.count },
])

function toggleMenu(): void {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu(): void {
  isMenuOpen.value = false
}

function toggleTheme(): void {
  const nextIsDarkMode = !isDarkMode.value
  localStorage.setItem('book-tracker-theme', nextIsDarkMode ? 'dark' : 'light')
  document.documentElement.classList.toggle('app-dark', nextIsDarkMode)
  isDarkMode.value = nextIsDarkMode
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    closeMenu()
  }
}

// Закриваємо мобільне меню після переходу на іншу сторінку
watch(() => route.fullPath, closeMenu)

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <header class="app-header">
    <div class="bt-container app-header__inner">
      <RouterLink to="/" class="app-header__brand">
        <i class="pi pi-book" aria-hidden="true" />
        <span>Book Tracker</span>
      </RouterLink>

      <button
        type="button"
        class="app-header__burger"
        :aria-expanded="isMenuOpen"
        aria-controls="app-header-nav"
        :aria-label="isMenuOpen ? 'Закрити меню' : 'Відкрити меню'"
        @click="toggleMenu"
      >
        <i :class="isMenuOpen ? 'pi pi-times' : 'pi pi-bars'" aria-hidden="true" />
      </button>

      <div :class="['app-header__menu', { 'app-header__menu--open': isMenuOpen }]">
        <nav id="app-header-nav" class="app-header__nav" aria-label="Головна навігація">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="app-header__link"
            :active-class="item.exact ? '' : 'app-header__link--active'"
            :exact-active-class="'app-header__link--active'"
          >
            <i :class="item.icon" aria-hidden="true" />
            <span>{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="app-header__badge"
              :aria-label="`${item.badge} записів`"
            >
              {{ item.badge }}
            </span>
          </RouterLink>
        </nav>

        <button
          type="button"
          class="app-header__theme"
          :aria-pressed="isDarkMode"
          :aria-label="isDarkMode ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'"
          @click="toggleTheme"
        >
          <i :class="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'" aria-hidden="true" />
          <span>{{ isDarkMode ? 'Світла тема' : 'Темна тема' }}</span>
        </button>

        <div v-if="$slots.actions" class="app-header__actions">
          <slot name="actions" />
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  height: $header-height;
  background-color: var(--bt-surface);
  border-bottom: 1px solid var(--bt-border);
  position: sticky;
  top: 0;
  z-index: 100;

  &__inner {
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

  &__menu {
    display: flex;
    align-items: center;
    gap: 1.5rem;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: 1.25rem;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--bt-text-muted);
    font-weight: 500;
    transition: color 0.15s ease;

    &:hover,
    &--active {
      color: var(--bt-accent);
    }
  }

  &__badge {
    min-width: 1.25rem;
    padding: 0 0.35rem;
    border-radius: 999px;
    background-color: var(--bt-accent);
    color: #fff;
    font-size: 0.72rem;
    font-weight: 700;
    line-height: 1.25rem;
    text-align: center;
  }

  &__actions {
    display: flex;
    align-items: center;
  }

  &__theme {
    display: inline-flex;
    min-height: 2.5rem;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background: var(--bt-bg);
    color: var(--bt-text);
    font: inherit;
    cursor: pointer;

    &:hover {
      border-color: var(--bt-accent);
      color: var(--bt-accent);
    }

    &:focus-visible {
      outline: 2px solid var(--bt-accent);
      outline-offset: 2px;
    }
  }

  &__burger {
    display: none;
    padding: 0.5rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background: transparent;
    color: var(--bt-text);
    cursor: pointer;
  }

  @media (max-width: $breakpoint-md) {
    &__burger {
      display: inline-flex;
    }

    &__menu {
      display: none;
      position: absolute;
      top: $header-height;
      left: 0;
      right: 0;
      flex-direction: column;
      align-items: stretch;
      gap: 0.75rem;
      padding: 1rem;
      background-color: var(--bt-surface);
      border-bottom: 1px solid var(--bt-border);
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);

      &--open {
        display: flex;
      }
    }

    &__nav {
      flex-direction: column;
      align-items: stretch;
      gap: 0.25rem;
    }

    &__theme {
      align-self: flex-start;
    }

    &__link {
      padding: 0.65rem 0.5rem;
      border-radius: $border-radius-sm;

      &--active {
        background-color: var(--bt-bg);
      }
    }
  }
}
</style>