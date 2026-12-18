<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    padded?: boolean
  }>(),
  {
    title: undefined,
    padded: true,
  },
)
</script>

<template>
  <section :class="['base-card', { 'base-card--padded': padded }]">
    <header v-if="$slots.header || title" class="base-card__header">
      <slot name="header">
        <h2 class="base-card__title">{{ title }}</h2>
      </slot>
    </header>

    <div class="base-card__body">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="base-card__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style scoped lang="scss">
.base-card {
  display: flex;
  flex-direction: column;
  background-color: var(--bt-surface);
  border: 1px solid var(--bt-border);
  border-radius: $border-radius-md;
  overflow: hidden;

  &__header,
  &__footer {
    padding: 0.85rem 1rem;
  }

  &__header {
    border-bottom: 1px solid var(--bt-border);
  }

  &__footer {
    border-top: 1px solid var(--bt-border);
  }

  &__title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
  }

  &--padded &__body {
    padding: 1rem;
  }
}
</style>