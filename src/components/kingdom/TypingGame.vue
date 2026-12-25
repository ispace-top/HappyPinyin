<script setup lang="ts">
import { computed, watch, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import type { GameConfig } from '@/types/kingdom'
import type { useKingdomGameEngine } from '@/composables/useKingdomGameEngine'
import GameFeedbackToast from '@/components/game/GameFeedbackToast.vue'
import ProgressBar from '@/components/game/ProgressBar.vue'
import GameScoreBar from '@/components/game/GameScoreBar.vue'
import FallingCard from '@/components/kingdom/FallingCard.vue'
import AppleBlastScene from '@/components/kingdom/AppleBlastScene.vue'
import FrogRiverScene from '@/components/kingdom/FrogRiverScene.vue'
import PinyinKeyboard from '@/components/kingdom/PinyinKeyboard.vue'
import { speechService } from '@/services/speechService'
import { sfxManager } from '@/utils/sfxManager'
import { getBestChar, getBestEntry, getToneEntry } from '@/utils/syllableChars'
import { syllableCombinations } from '@/data/syllableCombinations'
import { buildAppleChoices } from '@/utils/typingArcade'

const props = defineProps<{
  engine: ReturnType<typeof useKingdomGameEngine>
  config: GameConfig
}>()

const emit = defineEmits<{
  finished: []
}>()

const state = props.engine.state
const currentRoundData = props.engine.currentRoundData

const speechSupported = speechService.isSupported()

const progressColor = '#F0C75E'
const typedText = ref('')
const feedbackState = ref<'idle' | 'correct' | 'wrong'>('idle')
const feedbackActive = ref(false)
const selectedTone = ref<number | null>(null)
const roundTransitioning = ref(false)
let alive = true

const TONE_MARKS = ['ˉ', 'ˊ', 'ˇ', 'ˋ']
const TONE_LABELS = ['一声', '二声', '三声', '四声']

const toneRequired = computed(() => props.config.toneRequired ?? false)
const typingMode = computed(() => props.config.typingMode ?? 'classic')

const targetChar = computed(() => {
  const round = currentRoundData.value
  if (!round?.targetSyllable) return ''
  const decomp = syllableCombinations.find(s => s.syllable === round.targetSyllable)
  if (!decomp) return round.targetSyllable
  if (round.targetTone !== undefined) {
    return getToneEntry(decomp.toneVariants, round.targetTone)?.char ?? round.targetSyllable
  }
  return getBestChar(decomp.toneVariants, round.targetSyllable)
})

const targetWords = computed(() => {
  const round = currentRoundData.value
  if (!round?.targetSyllable) return ''
  const decomp = syllableCombinations.find(s => s.syllable === round.targetSyllable)
  if (!decomp) return ''
  const entry = round.targetTone !== undefined
    ? getToneEntry(decomp.toneVariants, round.targetTone)
    : getBestEntry(decomp.toneVariants)
  if (!entry) return ''
  return entry.word1 ? `${entry.word1} · ${entry.word2}` : ''
})

const appleChoices = computed(() => {
  const round = currentRoundData.value
  if (typingMode.value !== 'apple' || !round?.targetSyllable || !targetChar.value) return []
  return buildAppleChoices(
    round.targetSyllable,
    targetChar.value,
    props.config.syllablePool ?? [],
  )
})

function vibrateShort() {
  try { navigator.vibrate?.(100) } catch { /* not supported */ }
}

function handleFire() {
  if (feedbackActive.value || roundTransitioning.value || typedText.value.length === 0) return

  feedbackActive.value = true
  const submittedText = typedText.value
  const tone = toneRequired.value ? selectedTone.value ?? undefined : undefined

  const result = props.engine.checkTypingText(submittedText, tone)

  if (result === 'correct') {
    feedbackState.value = 'correct'
    sfxManager.play('pop-correct')
    setTimeout(() => {
      if (!alive) return
      feedbackActive.value = false
      typedText.value = ''
      selectedTone.value = null
      roundTransitioning.value = true
      setTimeout(() => {
        if (!alive) return
        roundTransitioning.value = false
        const hasMore = props.engine.nextRound()
        // Keep the blast/cheer on screen through the short hand-off, then
        // clear it in the same tick as the round advances.
        feedbackState.value = 'idle'
        if (!hasMore) {
          emit('finished')
        } else {
          nextTick(() => props.engine.replayAudio())
        }
      }, 300)
    }, 1200)
  } else {
    feedbackState.value = 'wrong'
    sfxManager.play('pop-wrong')
    vibrateShort()
    setTimeout(() => {
      if (!alive) return
      feedbackActive.value = false
      feedbackState.value = 'idle'
    }, 800)
  }
}

function handleReplay() {
  props.engine.replayAudio()
}

function handleToneClick(index: number, event: MouseEvent) {
  selectedTone.value = index
  if (event.detail > 0) (event.currentTarget as HTMLElement | null)?.blur()
}

function handleWindowKeydown(event: KeyboardEvent) {
  const target = event.target
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement ||
      (target instanceof HTMLElement && target.isContentEditable)) {
    return
  }
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return

  if (event.key === 'Backspace') {
    event.preventDefault()
    if (feedbackActive.value || roundTransitioning.value) return
    typedText.value = typedText.value.slice(0, -1)
    return
  }

  if (event.key === 'Enter') {
    // A focused button keeps its normal Enter action; everywhere else Enter submits the answer.
    if (event.target instanceof HTMLButtonElement) return
    event.preventDefault()
    handleFire()
    return
  }

  if (feedbackActive.value || roundTransitioning.value) return
  if (event.key.length === 1 && /^[a-zü]$/i.test(event.key) && typedText.value.length < 12) {
    event.preventDefault()
    typedText.value += event.key.toLowerCase()
    if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
  }
}

onMounted(() => window.addEventListener('keydown', handleWindowKeydown))
onBeforeUnmount(() => {
  alive = false
  window.removeEventListener('keydown', handleWindowKeydown)
})

watch(() => state.currentRound, () => {
  nextTick(() => {
    typedText.value = ''
    selectedTone.value = null
    feedbackState.value = 'idle'
    feedbackActive.value = false
  })
})
</script>

<template>
  <div class="typing-game" :class="[`mode-${typingMode}`, `feedback-${feedbackState}`]">
    <span v-if="feedbackState === 'correct'" class="typing-impact" aria-hidden="true" />
    <GameFeedbackToast
      :kind="feedbackState === 'idle' ? null : feedbackState"
      :score="state.score"
      :points="state.lastScoreGain"
      :combo="state.combo"
    />
    <!-- Top section: fills space above keyboard -->
    <div class="top-section">
      <div v-if="!speechSupported" class="tts-warning">
        ⚠️ 你的浏览器不支持语音功能
      </div>

      <div class="hud">
        <div class="panda-area">
          <span class="panda-emoji">🐼</span>
        </div>
        <div class="round-info">
          <span class="round-text">第 {{ state.currentRound + 1 }} / {{ state.rounds.length }} 题</span>
          <div class="round-dots">
            <span v-for="r in state.rounds.length" :key="r" class="dot" :class="{ done: r <= state.currentRound, active: r === state.currentRound + 1 }" />
          </div>
        </div>
      </div>

      <ProgressBar :current="state.currentRound" :total="state.rounds.length" :color="progressColor" />
      <GameScoreBar :score="state.score" :combo="state.combo" />

      <div class="content-area" :class="`content-${typingMode}`">
        <FallingCard
          v-if="typingMode === 'classic' && currentRoundData?.targetSyllable"
          :character="targetChar"
          :words="targetWords"
          :feedback-state="feedbackState"
          :points="state.lastScoreGain"
          @replay="handleReplay"
        />
        <AppleBlastScene
          v-else-if="typingMode === 'apple'"
          :choices="appleChoices"
          :character="targetChar"
          :words="targetWords"
          :feedback-state="feedbackState"
          :points="state.lastScoreGain"
          @replay="handleReplay"
        />
        <FrogRiverScene
          v-else-if="typingMode === 'frog'"
          :total="state.rounds.length"
          :current-round="state.currentRound"
          :character="targetChar"
          :words="targetWords"
          :feedback-state="feedbackState"
          :points="state.lastScoreGain"
          @replay="handleReplay"
        />

        <div v-if="toneRequired" class="tone-row">
          <div class="tone-buttons">
            <button
              v-for="(mark, idx) in TONE_MARKS" :key="idx"
              class="tone-btn"
              :class="{ selected: selectedTone === idx }"
              :disabled="feedbackActive"
              @click="handleToneClick(idx, $event)"
            >
              <span class="tone-mark">{{ mark }}</span>
              <span class="tone-name">{{ TONE_LABELS[idx] }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="submit-bar">
        <div class="typing-preview">{{ typedText || '输入拼音' }}</div>
        <button
          class="fire-btn"
          :disabled="feedbackActive || roundTransitioning || typedText.length === 0"
          @click="handleFire"
        >🚀 发射!</button>
      </div>
      <p class="keyboard-hint">⌨️ 电脑键盘可直接输入字母 · Backspace 删除 · Enter 发射</p>
    </div>

    <!-- Keyboard pinned to bottom -->
    <PinyinKeyboard
      v-model="typedText"
      :disabled="feedbackActive || roundTransitioning"
    />
  </div>
</template>

<style scoped>
.typing-game {
  position: fixed;
  top: var(--header-height, 56px);
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  grid-template-rows: 1fr auto;
  overflow: hidden;
  background: linear-gradient(180deg, #FFF8F0 0%, #FFF0E0 50%, #F0F4FF 100%);
}

.typing-impact {
  position: absolute;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  background:
    radial-gradient(circle at 50% 47%, rgba(255, 255, 246, 0.72) 0%, rgba(255, 240, 182, 0.35) 22%, transparent 62%);
  mix-blend-mode: screen;
  animation: typing-impact 0.58s ease-out forwards;
}

@keyframes typing-impact {
  0% { opacity: 0; }
  16% { opacity: 1; }
  100% { opacity: 0; }
}

@media (max-width: 767px) {
  .typing-game {
    /* Keep the on-screen keyboard above the app's fixed bottom navigation. */
    bottom: var(--mobile-nav-height, 64px);
  }
}

.top-section {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  min-height: 0;
}

.top-section > * {
  flex-shrink: 0;
}

.tts-warning {
  background: #FFF3CD;
  color: #856404;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 0.75rem;
  text-align: center;
  margin: 4px 8px 0;
  flex-shrink: 0;
}

/* Top HUD: compact single-line */
.hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 12px;
  flex-shrink: 0;
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
}

.panda-area {
  display: flex;
  align-items: center;
  gap: 6px;
}

.panda-emoji { font-size: 1.2rem; flex-shrink: 0; }

.round-dots { display: flex; gap: 3px; }

.round-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.round-text {
  font-size: 0.72rem;
  color: var(--color-text-secondary, #7F8C8D);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-divider, #e8e8e8);
  transition: background 0.2s;
}

.dot.done { background: var(--color-brand-orange, #FF8C42); }
.dot.active { background: var(--color-brand-orange, #FF8C42); transform: scale(1.4); }

/* Content area */
.content-area {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 2px 16px;
  overflow: visible;
  min-height: 170px;
}

.content-area.content-apple,
.content-area.content-frog {
  min-height: 190px;
  padding: 2px 10px;
}

@media (max-height: 600px) {
  /* Give the question, tone buttons and submit key room on short screens. */
  .hud { display: none; }
  .top-section > .progress-bar { display: none; }
  .content-area { gap: 4px; }
}

@media (max-height: 500px) {
  /* Touch phones in landscape: reclaim the tab bar and keyboard height so
     the current question and submit button can stay on screen together. */
  .typing-game { bottom: 0; z-index: 150; }
  .top-section > .game-score-bar { display: none; }
  .content-area,
  .content-area.content-apple,
  .content-area.content-frog { min-height: 0; padding: 0 10px; }
  .top-section { gap: 2px; }
  .submit-bar { padding: 2px 10px; }
  .typing-preview { height: 30px; font-size: 1rem; }
  .fire-btn { height: 30px; min-width: 72px; padding: 0 10px; font-size: 0.82rem; }
  .keyboard-hint { display: none; }
}

/* Tone selector */
.tone-row { display: flex; align-items: center; justify-content: center; }
.tone-buttons { display: flex; gap: 6px; }

.tone-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 3px 10px;
  border-radius: 8px;
  border: 2px solid var(--color-divider, #e0e0e0);
  background: linear-gradient(145deg, #FFFFFF, #F5F7FA);
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
}

.tone-btn:active:not(:disabled) { transform: scale(0.93); }
.tone-btn:disabled { opacity: 0.5; cursor: default; }

.tone-btn.selected {
  border-color: #F0C75E;
  background: #FFF9E6;
  box-shadow: 0 2px 8px rgba(240, 199, 94, 0.2);
}

.tone-mark { font-size: 1.1rem; font-weight: 800; color: #2C3E50; line-height: 1; }
.tone-name { font-size: 0.55rem; color: var(--color-text-secondary, #999); }

/* Submit bar */
.submit-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  flex-shrink: 0;
}

.keyboard-hint {
  display: none;
  margin-top: -2px;
  color: var(--color-text-secondary, #7F8C8D);
  font-size: 0.7rem;
  text-align: center;
  flex-shrink: 0;
}

.typing-preview {
  flex: 1;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.8);
  border: 2px solid rgba(108, 155, 210, 0.15);
  font-size: 1.1rem;
  font-weight: 700;
  color: #2C3E50;
  letter-spacing: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 10px;
}

.fire-btn {
  min-width: 80px;
  height: 36px;
  padding: 0 16px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #FF8C42, #FFB380);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.15s;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.3);
  font-family: inherit;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}

.fire-btn:active:not(:disabled) { transform: scale(0.93); }

.fire-btn:disabled {
  opacity: 0.4;
  background: linear-gradient(135deg, #ccc, #ddd);
  box-shadow: none;
  cursor: default;
}

@media (min-width: 420px) {
  .fire-btn { min-width: 100px; }
  .typing-preview { font-size: 1.2rem; height: 40px; }
  .fire-btn { height: 40px; }
}

@media (min-width: 768px) {
  .keyboard-hint { display: block; }
}

@media (min-width: 768px) {
  .fire-btn { min-width: 120px; font-size: 1.05rem; height: 44px; }
  .typing-preview { height: 44px; font-size: 1.4rem; }
}

/* Keep the height-specific compact controls after the width presets. */
@media (max-height: 500px) {
  .keyboard-hint { display: none; }
  .typing-preview { height: 30px; font-size: 1rem; }
  .fire-btn { height: 30px; min-width: 72px; padding: 0 10px; font-size: 0.82rem; }
}
</style>
