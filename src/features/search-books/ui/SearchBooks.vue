<script setup lang="ts">
import { ref, watch } from 'vue'
import { useDebounce } from '@/shared/lib'
import { BaseInput } from '@/shared/ui'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    delay?: number
  }>(),
  {
    placeholder: 'Пошук книг або авторів…',
    delay: 400,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const localQuery = ref(props.modelValue)
const { debouncedValue, cancel, flush } = useDebounce(localQuery, props.delay)

watch(debouncedValue, (nextValue) => {
  const normalized = nextValue.trim()
  if (normalized !== props.modelValue.trim()) {
    emit('update:modelValue', normalized)
  }
})

// Sync input when URL changes via browser Back/Forward buttons
watch(
  () => props.modelValue,
  (externalValue) => {
    if (externalValue !== localQuery.value) {
      cancel()
      localQuery.value = externalValue
      debouncedValue.value = externalValue
    }
  },
)

function handleClear(): void {
  cancel()
  localQuery.value = ''
  debouncedValue.value = ''
  if (props.modelValue !== '') {
    emit('update:modelValue', '')
  }
}

function handleSubmit(): void {
  flush()
}
</script>

<template>
  <form class="search-books" role="search" @submit.prevent="handleSubmit">
    <BaseInput
      v-model="localQuery"
      type="text"
      :placeholder="placeholder"
      clearable
      @clear="handleClear"
    />
  </form>
</template>

<style scoped lang="scss">
.search-books {
  width: 100%;
  flex: 1 1 auto;
  min-width: 0;

  @media (max-width: $breakpoint-sm) {
    flex: none;
  }
}
</style>
