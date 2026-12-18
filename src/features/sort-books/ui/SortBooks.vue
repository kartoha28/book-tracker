<script setup lang="ts">
import Select from 'primevue/select'
import type { BookSortOption } from '@/entities/book'

interface SortOptionItem {
  value: BookSortOption
  label: string
}

const SORT_OPTIONS: readonly SortOptionItem[] = [
  { value: 'relevance', label: 'За релевантністю' },
  { value: 'new', label: 'Спочатку новіші' },
  { value: 'old', label: 'Спочатку старіші' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'title', label: 'За назвою (А–Я)' },
]

withDefaults(
  defineProps<{
    modelValue: BookSortOption
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: BookSortOption]
}>()

function handleChange(value: BookSortOption): void {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="sort-books">
    <Select
      :model-value="modelValue"
      :options="[...SORT_OPTIONS]"
      option-label="label"
      option-value="value"
      :disabled="disabled"
      aria-label="Сортування книг"
      class="sort-books__select"
      @update:model-value="handleChange"
    />
  </div>
</template>

<style scoped lang="scss">
.sort-books {
  min-width: 13rem;

  &__select {
    width: 100%;
  }

  @media (max-width: $breakpoint-sm) {
    width: 100%;
    min-width: 0;
  }
}
</style>
