<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useKingdomGameEngine } from '@/composables/useKingdomGameEngine'
import { getGameById, ZONES } from '@/data/kingdom'
import { getGameProgress, updateGameProgress, unlockSticker, checkAndUnlockAchievements } from '@/utils/kingdomStorage'
import { getStickerForGame } from '@/data/kingdom'
import { getStarProgress } from '@/utils/scoring'
import { sfxManager } from '@/utils/sfxManager'
import CelebrationEffect from '@/components/common/CelebrationEffect.vue'
import CountdownOverlay from '@/components/game/CountdownOverlay.vue'
import StarRating from '@/components/game/StarRating.vue'
import RecognitionGame from '@/components/kingdom/RecognitionGame.vue'
import SpellingGame from '@/components/kingdom/SpellingGame.vue'
import TypingGame from '@/components/kingdom/TypingGame.vue'

const route = useRoute()
const router = useRouter()

const gameId = route.params.gameId as string
const gameConfig = computed(() => getGameById(gameId) ?? null)
const zone = computed(() => ZONES.find(z => z.id === gameConfig.value?.zoneId))
const earnedSticker = computed(() => getStickerForGame(gameId))

const engine = useKingdomGameEngine(gameConfig)

const gamePhase = computed(() => engine.state.phase)
const showCountdown = computed(() => gamePhase.value === 'countdown')
const showPlaying = computed(() => gamePhase.value === 'playing' || gamePhase.value === 'feedback')
const showResult = computed(() => gamePhase.value === 'result')

const resultSaved = ref(false)
const isNewRecord = ref(false)
const starProgress = computed(() => getStarProgress(engine.state.score))

function handleStart() {
  engine.startGame()
}

function handleCountdownDone() {
  engine.onCountdownEnd()
}

function handleGameFinished() {
  // Wait for nextRound to set phase to 'result'
}

function handleReplay() {
  resultSaved.value = false
  isNewRecord.value = false
  engine.startGame()
}

function handleBack() {
  engine.resetGame()
  if (zone.value) {
    router.push({ name: zone.value.id })
  } else {
    router.push({ name: 'kingdom' })
  }
}

// Also stop speech/audio and invalidate callbacks when leaving by browser back,
// logo click, or a route switch instead of the in-page Back button.
onBeforeUnmount(() => engine.resetGame())

// Save progress when result phase is reached
watch(() => engine.state.phase, (phase) => {
  if (phase === 'result' && !resultSaved.value) {
    resultSaved.value = true
    const previousBest = getGameProgress(gameId).highScore
    isNewRecord.value = engine.state.score > previousBest && engine.state.score > 0
    updateGameProgress(
      gameId,
      engine.state.score,
      engine.stars.value,
      engine.stickerGrade.value
    )
    // Unlock sticker if earned
    if (engine.stickerGrade.value && earnedSticker.value) {
      unlockSticker(earnedSticker.value.id)
    }
    // Check for newly earned achievements
    checkAndUnlockAchievements()
    if (engine.stars.value === 3) sfxManager.play('achievement')
  }
})

// Start game on mount
handleStart()
</script>

<template>
  <div class="game-play-page">
    <!-- Not found -->
    <div v-if="!gameConfig" class="not-found">
      <p>游戏未找到</p>
      <button class="back-btn" @click="handleBack">返回</button>
    </div>

    <template v-else>
      <!-- Countdown -->
      <CountdownOverlay
        v-if="showCountdown"
        @done="handleCountdownDone"
      />

      <!-- Recognition / Bubble Gameplay -->
      <RecognitionGame
        v-if="showPlaying && (gameConfig.mechanic === 'recognition' || gameConfig.mechanic === 'bubble')"
        :engine="engine"
        :config="gameConfig"
        @finished="handleGameFinished"
      />

      <!-- Spelling Gameplay -->
      <SpellingGame
        v-if="showPlaying && gameConfig.mechanic === 'spelling'"
        :engine="engine"
        :config="gameConfig"
        @finished="handleGameFinished"
      />

      <!-- Typing Gameplay -->
      <TypingGame
        v-if="showPlaying && gameConfig.mechanic === 'typing'"
        :engine="engine"
        :config="gameConfig"
        @finished="handleGameFinished"
      />

      <!-- Result -->
      <div v-if="showResult" class="result-overlay">
        <CelebrationEffect v-if="engine.stars.value === 3" />
        <div class="result-panel" role="dialog" aria-modal="true" aria-labelledby="result-congrats">
          <div class="panda-celebrate">🐼</div>
          <p id="result-congrats" class="congrats-text">
            <template v-if="engine.stars.value >= 3">太厉害了!</template>
            <template v-else-if="engine.stars.value >= 2">真棒!</template>
            <template v-else-if="engine.stars.value >= 1">不错哦!</template>
            <template v-else>再试一次吧!</template>
          </p>

          <StarRating :stars="engine.stars.value" size="lg" />
          <p class="star-progress-text">
            <template v-if="starProgress.pointsToNext === null">🌟 满星达成！</template>
            <template v-else>再得 {{ starProgress.pointsToNext }} 分，就能升到 {{ starProgress.stars + 1 }} 星</template>
          </p>

          <p v-if="isNewRecord" class="record-badge">🏅 新纪录！</p>
          <p v-if="engine.state.correctFirstTry === engine.state.rounds.length" class="perfect-badge">✨ 全部一次答对！</p>

          <div v-if="engine.stickerGrade.value && earnedSticker" class="sticker-award" :class="`grade-${engine.stickerGrade.value}`">
            <span class="sticker-emoji">{{ earnedSticker.emoji }}</span>
            <span class="sticker-name">获得贴纸: {{ earnedSticker.name }}!</span>
          </div>

          <div class="stats">
            <div class="stat">
              <span class="stat-value">{{ engine.state.score }}</span>
              <span class="stat-label">得分</span>
            </div>
            <div class="stat">
              <span class="stat-value">{{ engine.state.correctFirstTry }}/{{ engine.state.rounds.length }}</span>
              <span class="stat-label">首次正确</span>
            </div>
            <div class="stat">
              <span class="stat-value">x{{ engine.state.maxCombo }}</span>
              <span class="stat-label">最高连击</span>
            </div>
          </div>
          <p v-if="engine.state.score > 0" class="score-breakdown">
            基础 {{ engine.state.baseScore }} 分 + 连击 {{ engine.state.comboBonusScore }} 分
          </p>

          <div class="actions">
            <button class="btn btn-replay" @click="handleReplay">🔄 再玩一次</button>
            <button class="btn btn-back" @click="handleBack">📋 返回</button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.game-play-page {
  min-height: calc(100dvh - var(--header-height) - var(--mobile-nav-height) - var(--space-4));
  background: linear-gradient(180deg, #E8F8FF 0%, #FFF5E8 100%);
}

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  min-height: 60dvh;
  font-size: 1.2rem;
  color: var(--color-text-secondary, #888);
}

.back-btn {
  padding: 12px 24px;
  border-radius: 14px;
  border: none;
  background: var(--color-brand-orange, #FF8C42);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

/* Result overlay */
.result-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overflow-y: auto;
  padding: 12px;
  backdrop-filter: blur(2px);
}

.result-panel {
  background: var(--color-surface, #fff);
  border-radius: 24px 24px 0 0;
  padding: 32px 24px 40px;
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  animation: slide-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.panda-celebrate { font-size: 3.5rem; }

.congrats-text {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--color-brand-orange, #FF8C42);
  margin: 0;
}

.star-progress-text {
  margin: -4px 0 0;
  color: var(--color-text-secondary, #888);
  font-size: 0.8rem;
  text-align: center;
}

.record-badge,
.perfect-badge {
  margin: -2px 0 0;
  padding: 4px 12px;
  border-radius: var(--radius-full, 9999px);
  font-size: 0.82rem;
  font-weight: 800;
}

.record-badge {
  background: #fff2b9;
  color: #9a6500;
  animation: record-pop 0.5s var(--ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.perfect-badge {
  background: #e8f8ee;
  color: #267a50;
}

.score-breakdown {
  margin: -8px 0 0;
  color: var(--color-text-secondary, #888);
  font-size: 0.75rem;
}

.sticker-award {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 16px;
  background: var(--color-neutral-50, #f9f9f9);
  border: 2px solid;
}

.grade-gold { border-color: #F0C75E; box-shadow: 0 0 12px rgba(240, 199, 94, 0.3); }
.grade-silver { border-color: #C0C0C0; }
.grade-bronze { border-color: #CD7F32; }

.sticker-emoji { font-size: 2rem; }
.sticker-name { font-size: 1rem; font-weight: 600; color: var(--color-text-primary, #333); }

.stats {
  display: flex;
  gap: 24px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value { font-size: 1.2rem; font-weight: 700; color: var(--color-text-primary, #333); }
.stat-label { font-size: 0.75rem; color: var(--color-text-secondary, #888); }

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  width: 100%;
}

.btn {
  padding: 12px 20px;
  border-radius: 14px;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s;
}

.btn:hover { transform: scale(1.03); }

.btn-replay { background: var(--color-brand-orange-bg, #FFF3E6); color: var(--color-brand-orange, #FF8C42); }
.btn-back { background: var(--color-divider, #e8e8e8); color: var(--color-text-secondary, #888); }

@keyframes slide-up {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

@keyframes record-pop {
  0% { transform: scale(0.7) rotate(-4deg); opacity: 0; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@media (min-width: 768px) {
  .result-overlay { align-items: center; }
  .result-panel { border-radius: 24px; max-width: 420px; padding: 24px 20px; gap: 12px; }
  .game-play-page { min-height: calc(100dvh - var(--header-height) - var(--space-8)); }
}

@media (max-width: 767px) {
  .result-overlay { align-items: center; padding: 16px 12px; }
  .result-panel { border-radius: 24px; padding: 24px 20px; gap: 12px; }
}

@media (max-width: 360px) {
  .result-panel { padding: 16px; gap: 8px; }
  .panda-celebrate { font-size: 3rem; }
}

@media (max-height: 500px) {
  .result-overlay { padding: 6px 12px; }
  .result-panel {
    max-height: calc(100dvh - 12px);
    padding: 6px 16px;
    gap: 4px;
    border-radius: 18px;
  }
  .panda-celebrate { display: none; }
  .congrats-text { font-size: 1.25rem; }
  .result-panel :deep(.star-rating.size-lg .star) { font-size: 2.15rem; }
  .star-progress-text { margin: 0; line-height: 1.25; }
  .record-badge,
  .perfect-badge { margin: 0; padding: 2px 9px; font-size: 0.72rem; line-height: 1.2; }
  .sticker-award { padding: 4px 12px; border-radius: 12px; }
  .sticker-emoji { font-size: 1.3rem; }
  .sticker-name { font-size: 0.82rem; }
  .stats { gap: 20px; }
  .stat-value { font-size: 1.05rem; line-height: 1.2; }
  .stat-label { font-size: 0.68rem; }
  .score-breakdown { margin: 0; }
  .actions {
    position: sticky;
    bottom: -10px;
    z-index: 2;
    gap: 8px;
    padding-top: 4px;
    background: var(--color-surface, #fff);
  }
  .btn { padding: 6px 14px; font-size: 0.85rem; border-radius: 10px; }
}
</style>
