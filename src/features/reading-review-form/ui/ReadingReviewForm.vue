<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useToast } from 'primevue/usetoast'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { useReadingGoalStore } from '@/entities/reading-goal'

const props = defineProps<{
  bookId: string
}>()

const validationSchema = toTypedSchema(
  z.object({
    rating: z.number({ message: 'Оберіть оцінку.' }).int().min(1).max(5),
    yearlyGoal: z
      .number({ message: 'Вкажіть річну ціль.' })
      .int('Ціль має бути цілим числом.')
      .min(1, 'Мінімальна ціль — 1 книга.')
      .max(365, 'Максимальна ціль — 365 книг.'),
  }),
)

const goalStore = useReadingGoalStore()
const { yearlyGoal } = storeToRefs(goalStore)
const toast = useToast()
const savedRating = computed(() => goalStore.getRating(props.bookId))

const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema,
  initialValues: {
    rating: savedRating.value ?? 3,
    yearlyGoal: yearlyGoal.value,
  },
})

const [rating, ratingAttrs] = defineField('rating')
const [goal, goalAttrs] = defineField('yearlyGoal')

watch(
  () => props.bookId,
  (bookId) => {
    resetForm({
      values: {
        rating: goalStore.getRating(bookId) ?? 3,
        yearlyGoal: yearlyGoal.value,
      },
    })
  },
)

const submitForm = handleSubmit((values) => {
  try {
    goalStore.saveReview(props.bookId, values.rating, values.yearlyGoal)
    toast.add({
      severity: 'success',
      summary: 'Ціль та оцінку збережено',
      detail: 'Вашу оцінку книги й річну ціль читання оновлено.',
      life: 3000,
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Не вдалося зберегти дані',
      detail: error instanceof Error ? error.message : 'Сталася невідома помилка.',
      life: 5000,
    })
  }
})
</script>

<template>
  <form class="reading-review-form" novalidate @submit="submitForm">
    <h2 class="reading-review-form__title">Оцінка та ціль читання</h2>
    <p class="reading-review-form__hint">
      Ваша оцінка для цієї книги та особиста ціль на рік зберігаються у вашому браузері.
    </p>

    <div class="reading-review-form__field">
      <label class="reading-review-form__label" for="book-rating">Оцінка книги</label>
      <select
        id="book-rating"
        v-model.number="rating"
        v-bind="ratingAttrs"
        class="reading-review-form__input"
        :aria-invalid="Boolean(errors.rating)"
        :aria-describedby="errors.rating ? 'book-rating-error' : undefined"
      >
        <option :value="1">1 — Не сподобалась</option>
        <option :value="2">2 — Посередня</option>
        <option :value="3">3 — Нормальна</option>
        <option :value="4">4 — Хороша</option>
        <option :value="5">5 — Чудова</option>
      </select>
      <small v-if="errors.rating" id="book-rating-error" class="reading-review-form__error">
        {{ errors.rating }}
      </small>
    </div>

    <div class="reading-review-form__field">
      <label class="reading-review-form__label" for="yearly-reading-goal">
        Ціль читання на рік (книг)
      </label>
      <input
        id="yearly-reading-goal"
        v-model.number="goal"
        v-bind="goalAttrs"
        class="reading-review-form__input"
        type="number"
        min="1"
        max="365"
        step="1"
        :aria-invalid="Boolean(errors.yearlyGoal)"
        :aria-describedby="errors.yearlyGoal ? 'yearly-reading-goal-error' : undefined"
      />
      <small
        v-if="errors.yearlyGoal"
        id="yearly-reading-goal-error"
        class="reading-review-form__error"
      >
        {{ errors.yearlyGoal }}
      </small>
    </div>

    <button type="submit" class="reading-review-form__submit">
      Зберегти оцінку та ціль
    </button>
  </form>
</template>

<style scoped lang="scss">
.reading-review-form {
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid var(--bt-border);
  border-radius: $border-radius-md;
  background-color: var(--bt-surface);

  &__title {
    margin: 0;
    font-size: 1.15rem;
  }

  &__hint {
    margin: -0.5rem 0 0;
    color: var(--bt-text-muted);
    font-size: 0.9rem;
  }

  &__field {
    display: grid;
    gap: 0.35rem;
  }

  &__label {
    font-weight: 600;
  }

  &__input {
    width: 100%;
    min-height: 2.6rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--bt-border);
    border-radius: $border-radius-sm;
    background: var(--bt-bg);
    color: var(--bt-text);
    font: inherit;

    &[aria-invalid='true'] {
      border-color: #dc2626;
    }
  }

  &__error {
    color: #dc2626;
  }

  &__submit {
    min-height: 2.5rem;
    padding: 0.5rem 0.85rem;
    border: 0;
    border-radius: $border-radius-sm;
    background: var(--bt-accent);
    color: #fff;
    font: inherit;
    cursor: pointer;
  }
}
</style>
