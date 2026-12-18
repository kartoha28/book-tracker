<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'text'

const props = withDefaults(
  defineProps<{
    label?: string
    icon?: string
    variant?: ButtonVariant
    type?: 'button' | 'submit' | 'reset'
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  {
    label: undefined,
    icon: undefined,
    variant: 'primary',
    type: 'button',
    loading: false,
    disabled: false,
    block: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const severity = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'secondary'
    case 'danger':
      return 'danger'
    default:
      return undefined
  }
})

function handleClick(event: MouseEvent): void {
  if (props.loading || props.disabled) {
    return
  }
  emit('click', event)
}
</script>

<template>
  <Button
    :class="['base-button', { 'base-button--block': block }]"
    :type="type"
    :label="label"
    :icon="icon"
    :severity="severity"
    :text="variant === 'text'"
    :loading="loading"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </Button>
</template>

<style scoped lang="scss">
.base-button {
  &--block {
    width: 100%;
  }
}
</style>