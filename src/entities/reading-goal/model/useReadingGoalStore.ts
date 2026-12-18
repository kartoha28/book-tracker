import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useReadingGoalStore = defineStore(
  'reading-goal',
  () => {
    const yearlyGoal = ref(12)
    const ratings = ref<Array<{ bookId: string; rating: number }>>([])

    const ratedBooksCount = computed(() => ratings.value.length)

    function getRating(bookId: string): number | undefined {
      return ratings.value.find((entry) => entry.bookId === bookId)?.rating
    }

    function saveReview(bookId: string, rating: number, nextYearlyGoal: number): void {
      const normalizedBookId = bookId.trim()

      if (!normalizedBookId) {
        throw new Error('Не вдалося визначити книгу для оцінювання.')
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error('Оцінка має бути цілим числом від 1 до 5.')
      }
      if (!Number.isInteger(nextYearlyGoal) || nextYearlyGoal < 1 || nextYearlyGoal > 365) {
        throw new Error('Річна ціль має бути цілим числом від 1 до 365.')
      }

      const existingRating = ratings.value.find((entry) => entry.bookId === normalizedBookId)
      if (existingRating) {
        existingRating.rating = rating
      } else {
        ratings.value.push({ bookId: normalizedBookId, rating })
      }
      yearlyGoal.value = nextYearlyGoal
    }

    return {
      yearlyGoal,
      ratings,
      ratedBooksCount,
      getRating,
      saveReview,
    }
  },
  { persist: true },
)
