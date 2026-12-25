<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { SCORING, calculateStars, getStarProgress } from '@/utils/scoring'

const props = defineProps<{
  score: number
  combo: number
}>()

const stars = computed(() => calculateStars(props.score))
const progress = computed(() => getStarProgress(props.score))
const nextStarHint = computed(() => {
  if (progress.value.pointsToNext === null) return '已拿到满星'
  return `再得 ${progress.value.pointsToNext} 分升 ${progress.value.stars + 1} 星`
})
const ariaLabel = computed(() => {
  const comboText = props.combo >= 2 ? `，连击 ${props.combo}` : ''
  return `得分 ${props.score} 分，获得 ${stars.value} 颗星${comboText}。${nextStarHint.value}`
})

const bumping = ref(false)
let bumpTimer: ReturnType<typeof setTimeout> | null = null

watch(() => props.score, (next, previous) => {
  if (next <= previous) return
  bumping.value = true
  if (bumpTimer) clearTimeout(bumpTimer)
  bumpTimer = setTimeout(() => {
    bumping.value = false
    bumpTimer = null
  }, 360)
})

onBeforeUnmount(() => {
  if (bumpTimer) clearTimeout(bumpTimer)
})
</script>

<template>
  <div class="game-score-bar" role="group" :aria-label="ariaLabel">
    <span class="score-chip" :class="{ bump: bumping }">
      得分 <strong>{{ score }}</strong>
    </span>

    <span class="star-meter" aria-hidden="true">
      <span v-for="n in 3" :key="n" class="star" :class="{ filled: n <= stars }">★</span>
    </span>

    <span class="next-star" aria-hidden="true">{{ nextStarHint }}</span>

    <span v-if="combo >= 2" class="combo-chip" :class="{ hot: combo >= SCORING.comboThreshold3 }" aria-hidden="true">
      🔥 连击 ×{{ combo }}
    </span>
  </div>
</template>

<style scoped>
.game-score-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 10px;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  min-height: 30px;
  padding: 2px 4px;
}

.score-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 3px 10px;
  border-radius: var(--radius-full, 9999px);
  background: rgba(255, 255, 255, 0.78);
  color: var(--color-text-secondary, #7f8c8d);
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
}

.score-chip strong {
  color: var(--color-brand-orange, #ff8c42);
  font-size: 1.05rem;
  line-height: 1;
}

.score-chip.bump {
  animation: scorePop 0.36s var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.star-meter {
  display: inline-flex;
  gap: 1px;
  font-size: 1.2rem;
  line-height: 1;
}

.star {
  color: #d8d8d8;
  transition: color 0.25s ease, transform 0.25s var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.star.filled {
  color: #f0c75e;
  text-shadow: 0 0 8px rgba(240, 199, 94, 0.45);
  transform: scale(1.08);
}

.next-star {
  color: var(--color-text-secondary, #7f8c8d);
  font-size: 0.7rem;
  white-space: nowrap;
}

.combo-chip {
  padding: 3px 9px;
  border-radius: var(--radius-full, 9999px);
  background: #fff1e4;
  color: #c76822;
  font-size: 0.75rem;
  font-weight: 800;
  white-space: nowrap;
  animation: comboPop 0.3s var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.combo-chip.hot {
  background: linear-gradient(135deg, #ffd58b, #ffb56e);
  color: #9a470f;
  box-shadow: 0 2px 10px rgba(255, 140, 66, 0.25);
}

@keyframes scorePop {
  0% { transform: scale(1); }
  45% { transform: scale(1.2) rotate(-2deg); }
  100% { transform: scale(1); }
}

@keyframes comboPop {
  0% { transform: scale(0.8); }
  100% { transform: scale(1); }
}

@media (max-width: 380px) {
  .next-star { flex-basis: 100%; text-align: center; }
}

@media (prefers-reduced-motion: reduce) {
  .score-chip.bump,
  .combo-chip,
  .star.filled { animation: none; transform: none; }
}
</style>
