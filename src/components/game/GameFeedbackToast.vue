<script setup lang="ts">
import { computed } from 'vue'
import { SCORING, calculateStars } from '@/utils/scoring'

const props = withDefaults(defineProps<{
  kind: 'correct' | 'wrong' | null
  score: number
  points?: number
  combo?: number
}>(), {
  points: 0,
  combo: 0,
})

const starUp = computed(() =>
  props.kind === 'correct' &&
  props.points > 0 &&
  calculateStars(props.score) > calculateStars(Math.max(0, props.score - props.points))
)
</script>

<template>
  <Transition name="feedback-toast">
    <div
      v-if="kind"
      class="game-feedback-toast"
      :class="kind"
      role="status"
      aria-live="polite"
    >
      <template v-if="kind === 'correct'">
        <span>🎉 答对啦！</span>
        <strong v-if="points > 0">+{{ points }} 分</strong>
        <span v-if="starUp" class="star-callout">⭐ 升星啦！</span>
        <span v-else-if="combo >= SCORING.comboThreshold3" class="combo-callout">连击 ×{{ combo }}</span>
      </template>
      <template v-else>
        <span>💡 没关系，听一听再试试</span>
      </template>
    </div>
  </Transition>
</template>

<style scoped>
.game-feedback-toast {
  position: fixed;
  top: calc(var(--header-height, 56px) + 8px);
  left: 50%;
  z-index: 300;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 24px);
  padding: 9px 18px;
  border: 2px solid transparent;
  border-radius: var(--radius-full, 9999px);
  box-shadow: 0 8px 24px rgba(44, 62, 80, 0.16);
  font-size: 0.95rem;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
  transform: translateX(-50%);
}

.game-feedback-toast.correct {
  background: #f0fbf4;
  border-color: #9ed9b7;
  color: #267a50;
}

.game-feedback-toast.wrong {
  background: #fff8ea;
  border-color: #ffd38c;
  color: #96601b;
  font-size: 0.85rem;
}

.game-feedback-toast strong {
  color: var(--color-brand-orange, #ff8c42);
  font-size: 1.08rem;
}

.star-callout {
  padding: 2px 8px;
  border-radius: var(--radius-full, 9999px);
  background: #fff2b9;
  color: #9a6500;
  font-size: 0.8rem;
}

.combo-callout {
  color: #c76822;
  font-size: 0.8rem;
}

.feedback-toast-enter-active,
.feedback-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.22s var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.feedback-toast-enter-from,
.feedback-toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px) scale(0.94);
}

@media (max-width: 420px) {
  .game-feedback-toast {
    padding: 8px 13px;
    font-size: 0.85rem;
    gap: 5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .feedback-toast-enter-active,
  .feedback-toast-leave-active { transition-duration: 0.01ms; }
}
</style>
