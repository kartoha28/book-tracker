<script setup lang="ts">
import { computed, useId } from 'vue'
import InputText from 'primevue/inputtext'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    error?: string | null
    type?: 'text' | 'search' | 'email' | 'number'
    clearable?: boolean
    disabled?: boolean
  }>(),
  {
    label: undefined,
    placeholder: undefined,
    error: null,
    type: 'text',
    clearable: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  clear: []
  blur: [event: FocusEvent]
}>()

const inputId = useId()
const errorId = `${inputId}-error`

const showClear = computed(() => props.clearable && !props.disabled && model.value.length > 0)

function handleClear(): void {
  model.value = ''
  emit('clear')
}
</script>

<template>
  <div :class="['base-input', { 'base-input--invalid': Boolean(error) }]">
    <label v-if="label" :for="inputId" class="base-input__label">{{ label }}</label>

    <div class="base-input__control">
      <InputText
        :id="inputId"
        v-model="model"
        class="base-input__field"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :invalid="Boolean(error)"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
        @blur="emit('blur', $event)"
      />
      <button
        v-if="showClear"
        type="button"
        class="base-input__clear"
        aria-label="Очистити поле"
        @click="handleClear"
      >
        <i class="pi pi-times" aria-hidden="true" />
      </button>
    </div>

    <small v-if="error" :id="errorId" class="base-input__error" role="alert">{{ error }}</small>
  </div>
</template>

<style scoped lang="scss">
.base-input {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  &__label {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--bt-text-muted);
  }

  &__control {
    position: relative;
    display: flex;
    align-items: center;
  }

  &__field {
    width: 100%;
    padding-right: 2.25rem;
  }

  &__clear {
    position: absolute;
    right: 0.5rem;
    display: inline-flex;
    padding: 0.25rem;
    border: 0;
    background: transparent;
    color: var(--bt-text-muted);
    cursor: pointer;

    &:hover {
      color: var(--bt-text);
    }
  }

  &__error {
    color: #dc2626;
    font-size: 0.8rem;
  }
}
</style>