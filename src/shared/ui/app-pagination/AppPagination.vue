<script setup lang="ts">
import { computed } from 'vue'
import Paginator, { type PageState } from 'primevue/paginator'

const props = withDefaults(
  defineProps<{
    /** Номер поточної сторінки, починаючи з 1 */
    page: number
    totalRecords: number
    pageSize: number
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const first = computed(() => (Math.max(1, props.page) - 1) * props.pageSize)
const isVisible = computed(() => props.totalRecords > props.pageSize)

function handlePage(event: PageState): void {
  const nextPage = event.page + 1
  if (nextPage !== props.page) {
    emit('update:page', nextPage)
  }
}
</script>

<template>
  <nav
    v-if="isVisible"
    :class="['app-pagination', { 'app-pagination--disabled': disabled }]"
    aria-label="Пагінація"
  >
    <Paginator
      :first="first"
      :rows="pageSize"
      :total-records="totalRecords"
      :page-link-size="5"
      template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
      @page="handlePage"
    />
  </nav>
</template>

<style scoped lang="scss">
.app-pagination {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;

  &--disabled {
    pointer-events: none;
    opacity: 0.6;
  }

  :deep(.p-paginator) {
    background: transparent;
    flex-wrap: nowrap;
  }

  @media (max-width: $breakpoint-sm) {
    :deep(.p-paginator) {
      flex-wrap: nowrap;
      gap: 0;
      padding: 0.25rem 0;
    }

    :deep(.p-paginator-first),
    :deep(.p-paginator-last) {
      display: none;
    }

    :deep(.p-paginator-page),
    :deep(.p-paginator-prev),
    :deep(.p-paginator-next) {
      min-width: 2rem;
      height: 2rem;
      padding: 0;
    }
  }
}
</style>