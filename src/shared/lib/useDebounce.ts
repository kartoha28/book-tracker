import { onScopeDispose, ref, watch, type Ref } from 'vue'

export interface UseDebounceResult<T> {
  debouncedValue: Ref<T>
  isPending: Ref<boolean>
  cancel: () => void
  flush: () => void
}

export function useDebounce<T>(source: Ref<T>, delay = 400): UseDebounceResult<T> {
  const debouncedValue = ref(source.value) as Ref<T>
  const isPending = ref(false)

  let timerId: ReturnType<typeof setTimeout> | null = null

  function cancel(): void {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
    isPending.value = false
  }

  function flush(): void {
    cancel()
    debouncedValue.value = source.value
  }

  watch(source, (nextValue) => {
    cancel()
    isPending.value = true

    timerId = setTimeout(() => {
      debouncedValue.value = nextValue
      isPending.value = false
      timerId = null
    }, delay)
  })

  onScopeDispose(cancel)

  return {
    debouncedValue,
    isPending,
    cancel,
    flush,
  }
}
