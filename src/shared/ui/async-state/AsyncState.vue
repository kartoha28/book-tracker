<script setup lang="ts">
import { computed } from 'vue'
import ProgressSpinner from 'primevue/progressspinner'
import Button from 'primevue/button'

const props = withDefaults(
  defineProps<{
    loading: boolean
    error?: string | null
    empty?: boolean
    loadingText?: string
    emptyText?: string
    retryLabel?: string
  }>(),
  {
    error: null,
    empty: false,
    loadingText: 'Завантаження…',
    emptyText: 'Нічого не знайдено',
    retryLabel: 'Спробувати ще раз',
  },
)

const emit = defineEmits<{
  retry: []
}>()

type ViewState = 'loading' | 'error' | 'empty' | 'success'

const state = computed<ViewState>(() => {
  if (props.loading) return 'loading'
  if (props.error) return 'error'
  if (props.empty) return 'empty'
  return 'success'
})
</script>

<template>
  <div class="async-state" :aria-busy="state === 'loading'">
    <div v-if="state === 'loading'" class="async-state__status" role="status">
      <slot name="loading">
        <ProgressSpinner class="async-state__spinner" stroke-width="4" />
        <p class="async-state__text">{{ loadingText }}</p>
      </slot>
    </div>

    <div v-else-if="state === 'error'" class="async-state__status" role="alert">
      <slot name="error" :error="error">
        <i class="pi pi-exclamation-triangle async-state__icon async-state__icon--error" />
        <p class="async-state__text">{{ error }}</p>
        <Button :label="retryLabel" icon="pi pi-refresh" outlined @click="emit('retry')" />
      </slot>
    </div>

    <div v-else-if="state === 'empty'" class="async-state__status">
      <slot name="empty">
        <i class="pi pi-inbox async-state__icon" />
        <p class="async-state__text">{{ emptyText }}</p>
      </slot>
    </div>

    <slot v-else />
  </div>
</template>

<style scoped lang="scss">
.async-state {
  &__status {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 3rem 1rem;
    text-align: center;
  }

  &__spinner {
    width: 3rem;
    height: 3rem;
  }

  &__icon {
    font-size: 2.25rem;
    color: var(--bt-text-muted);

    &--error {
      color: #dc2626;
    }
  }

  &__text {
    margin: 0;
    color: var(--bt-text-muted);
    max-width: 32rem;
  }
}
</style>