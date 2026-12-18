<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Author } from '../model/types'

const props = withDefaults(
  defineProps<{
    author: Author
    bioLimit?: number
  }>(),
  {
    bioLimit: 320,
  },
)

const emit = defineEmits<{
  toggleBio: [expanded: boolean]
}>()

const isBioExpanded = ref(false)
const photoFailed = ref(false)

const lifeYears = computed(() => {
  const { birthDate, deathDate } = props.author
  if (!birthDate && !deathDate) return null
  return `${birthDate ?? '?'} — ${deathDate ?? 'наш час'}`
})

const isBioLong = computed(() => (props.author.bio?.length ?? 0) > props.bioLimit)

const visibleBio = computed(() => {
  const bio = props.author.bio
  if (!bio) return null
  if (!isBioLong.value || isBioExpanded.value) return bio
  return `${bio.slice(0, props.bioLimit).trimEnd()}…`
})

function toggleBio(): void {
  isBioExpanded.value = !isBioExpanded.value
  emit('toggleBio', isBioExpanded.value)
}
</script>

<template>
  <article class="author-card">
    <div class="author-card__photo-wrapper">
      <img
        v-if="author.photoUrl && !photoFailed"
        :src="author.photoUrl"
        :alt="`Фото автора ${author.name}`"
        class="author-card__photo"
        loading="lazy"
        @error="photoFailed = true"
      />
      <i v-else class="pi pi-user author-card__photo-placeholder" aria-hidden="true" />
    </div>

    <div class="author-card__body">
      <h3 class="author-card__name">{{ author.name }}</h3>
      <p v-if="lifeYears" class="author-card__years">{{ lifeYears }}</p>

      <p v-if="visibleBio" class="author-card__bio">{{ visibleBio }}</p>
      <p v-else class="author-card__bio author-card__bio--empty">Біографія відсутня.</p>

      <div class="author-card__actions">
        <button
          v-if="isBioLong"
          type="button"
          class="author-card__toggle"
          :aria-expanded="isBioExpanded"
          @click="toggleBio"
        >
          {{ isBioExpanded ? 'Згорнути' : 'Читати далі' }}
        </button>
        <a
          v-if="author.wikipediaUrl"
          :href="author.wikipediaUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="author-card__link"
        >
          Wikipedia <i class="pi pi-external-link" aria-hidden="true" />
        </a>
        <slot name="actions" :author="author" />
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.author-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background-color: var(--bt-surface);
  border: 1px solid var(--bt-border);
  border-radius: $border-radius-md;

  &__photo-wrapper {
    flex-shrink: 0;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bt-bg);
  }

  &__photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__photo-placeholder {
    font-size: 2rem;
    color: var(--bt-text-muted);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
  }

  &__name {
    margin: 0;
    font-size: 1.05rem;
  }

  &__years {
    margin: 0;
    font-size: 0.85rem;
    color: var(--bt-text-muted);
  }

  &__bio {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
    white-space: pre-line;

    &--empty {
      color: var(--bt-text-muted);
      font-style: italic;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    margin-top: 0.25rem;
  }

  &__toggle,
  &__link {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--bt-accent);
    cursor: pointer;
  }

  @media (max-width: $breakpoint-sm) {
    flex-direction: column;
    align-items: center;
    text-align: center;

    &__actions {
      justify-content: center;
    }
  }
}
</style>