<script setup lang="ts">
import { computed, watch } from 'vue'
import { useBuilder } from '@/composables/useBuilder'
import { useSpeech } from '@/composables/useSpeech'
import { useAudioMode } from '@/composables/useAudioMode'
import { initials } from '@/data/initials'
import { allFinals } from '@/data/finals'
import { medialDisplay, finalDisplay, pinyinToSpeech } from '@/utils/pinyinFilter'
import { getAudioPath, getToneNameAudioPath } from '@/services/pinyinAudio'
import { formatResultSyllable } from '@/utils/toneMark'
import {
  getSyllableInfo,
  getSyllableSpeechAudioPath,
  getSyllableSpeechText,
} from '@/utils/syllableChars'
import type { PinyinElement } from '@/types/pinyin'
import BuilderStepper from '@/components/builder/BuilderStepper.vue'
import MedialChips from '@/components/builder/MedialChips.vue'
import TonePicker from '@/components/builder/TonePicker.vue'
import PinyinCard from '@/components/common/PinyinCard.vue'
import CelebrationEffect from '@/components/common/CelebrationEffect.vue'
import AudioButton from '@/components/common/AudioButton.vue'

const { state, availableMedials, availableFinals, availableTones, resultSyllable,
        showMedialChips, dispatch } = useBuilder()
const { speak, playAudio, playAudioSequence } = useSpeech()
const { shouldAutoSpeak } = useAudioMode()

const showCelebration = computed(() => state.step === 'result' && resultSyllable.value !== null)

// Build PinyinElement objects for available finals, looking up emoji from allFinals
const finalElements = computed<PinyinElement[]>(() =>
  availableFinals.value.map(f => {
    const match = allFinals.find(el => el.text === f || (f === 'üe' && el.text === 'üe') || (f === 'ün' && el.text === 'ün'))
    return {
      id: `builder-final-${f}`,
      text: f, // 保持原始值，用于音频路径查找
      displayText: finalDisplay(f, state.selectedMedial), // 用于显示
      category: 'final' as const,
      subCategory: match?.subCategory,
      pronunciation: match?.pronunciation ?? finalDisplay(f, state.selectedMedial),
      emoji: match?.emoji,
      description: match?.description,
    }
  })
)

const selectionPreview = computed(() => {
  const parts: string[] = []
  if (state.selectedInitial) parts.push(state.selectedInitial)
  if (state.selectedMedial) parts.push(medialDisplay(state.selectedMedial))
  if (state.selectedFinal) parts.push(finalDisplay(state.selectedFinal, state.selectedMedial))
  return parts.join(' + ')
})

const displayResult = computed(() => {
  if (!resultSyllable.value) return ''
  return formatResultSyllable(resultSyllable.value)
})

const resultSpeakAnchor = computed(() => {
  const initEl = initials.find(i => i.text === state.selectedInitial)
  return initEl?.pronunciation ?? ''
})

const resultCharInfo = computed(() => {
  if (!resultSyllable.value) return null
  return getSyllableInfo(resultSyllable.value)
})

function handleInitialSelect(item: typeof initialItems.value[number]) {
  dispatch({ type: 'SELECT_INITIAL', initial: item.value })
  if (!shouldAutoSpeak()) return
  const initEl = initials.find(i => i.text === item.value)
  const audioPath = getAudioPath('initial', item.value)
  if (audioPath) {
    playAudio(audioPath, initEl?.pronunciation, { rate: 0.5 })
  } else if (initEl) {
    speak(initEl.pronunciation, { rate: 0.5 })
  }
}

function handleMedialSelect(medial: string | null) {
  dispatch({ type: 'SELECT_MEDIAL', medial })
  if (!shouldAutoSpeak() || !medial) return
  const displayText = medialDisplay(medial)
  const audioPath = getAudioPath('final', displayText)
  if (audioPath) {
    playAudio(audioPath, pinyinToSpeech(displayText), { rate: 0.5 })
  } else {
    speak(pinyinToSpeech(displayText), { rate: 0.5 })
  }
}

function handleFinalSelect(element: PinyinElement) {
  dispatch({ type: 'SELECT_FINAL', final: element.text })
  if (!shouldAutoSpeak()) return
  const audioPath = getAudioPath('final', element.text)
  if (audioPath) {
    playAudio(audioPath, pinyinToSpeech(finalDisplay(element.text, state.selectedMedial)), { rate: 0.5 })
  } else {
    speak(pinyinToSpeech(finalDisplay(element.text, state.selectedMedial)), { rate: 0.5 })
  }
}

function handleToneSelect(tone: number) {
  dispatch({ type: 'SELECT_TONE', tone })
}

watch(() => state.step, (newStep) => {
  if (newStep !== 'result' || !resultSyllable.value) return
  if (!shouldAutoSpeak()) return
  playResultSequence()
})

function handleBack() {
  dispatch({ type: 'GO_BACK' })
}

function handleReset() {
  dispatch({ type: 'RESET' })
}

function playResultSequence() {
  if (!resultSyllable.value) return

  // 收集本地音频路径
  const audioPaths: string[] = []

  if (state.selectedInitial) {
    const initPath = getAudioPath('initial', state.selectedInitial)
    if (initPath) audioPaths.push(initPath)
  }

  if (state.selectedMedial) {
    const displayText = medialDisplay(state.selectedMedial)
    const medialPath = getAudioPath('final', displayText)
    if (medialPath) audioPaths.push(medialPath)
  }

  if (state.selectedFinal) {
    const finalPath = getAudioPath('final', state.selectedFinal)
    if (finalPath) audioPaths.push(finalPath)
  }

  // 收集TTS文本
  const ttsTexts: string[] = []

  const toneNames: Record<number, string> = { 1: '一声', 2: '二声', 3: '三声', 4: '四声' }
  if (state.selectedTone !== null) {
    const tonePath = getToneNameAudioPath(state.selectedTone)
    if (tonePath) audioPaths.push(tonePath)
    ttsTexts.push(toneNames[state.selectedTone] ?? '')
  }

  const charInfo = getSyllableInfo(resultSyllable.value)
  if (charInfo) {
    const speechPath = getSyllableSpeechAudioPath(resultSyllable.value)
    if (speechPath) audioPaths.push(speechPath)
    ttsTexts.push(getSyllableSpeechText(resultSyllable.value))
  }

  playAudioSequence(audioPaths, ttsTexts, { rate: 0.5 })
}

function speakResult() {
  if (!resultSyllable.value) return
  playResultSequence()
}

const initialItems = computed(() =>
  initials.map(init => ({
    value: init.text,
    element: init,
  }))
)
</script>

<template>
  <div class="builder-page">
    <!-- Unified toolbar: back button + stepper + prompt -->
    <div class="builder-toolbar">
      <div class="back-btn-area">
        <button v-if="state.step !== 'initial'" class="back-btn" @click="handleBack">← 上一步</button>
      </div>
      <div class="stepper-wrap">
        <BuilderStepper :current-step="state.step" />
      </div>
      <p v-if="state.step === 'initial'" class="step-prompt">选择一个声母开始吧！</p>
      <p v-else-if="state.step === 'final'" class="step-prompt">
        选了声母 <strong>{{ state.selectedInitial }}</strong>，选一个韵母吧！
      </p>
      <p v-else-if="state.step === 'tone'" class="step-prompt">
        已选 <strong>{{ selectionPreview }}</strong>，选声调吧！
      </p>
    </div>

    <!-- Step: Initial -->
    <div v-if="state.step === 'initial'" class="step-content">
      <div class="initials-grid">
        <PinyinCard
          v-for="item in initialItems"
          :key="item.value"
          :element="item.element"
          variant="select"
          :selected="state.selectedInitial === item.value"
          @select="handleInitialSelect(item)"
        />
      </div>
    </div>

    <!-- Step: Final (medial chips integrated) -->
    <div v-else-if="state.step === 'final'" class="step-content">
      <MedialChips
        v-if="showMedialChips"
        :medials="availableMedials"
        :selected-medial="state.selectedMedial"
        @select="handleMedialSelect"
      />

      <div class="finals-grid">
        <PinyinCard
          v-for="el in finalElements"
          :key="el.id"
          :element="el"
          variant="select"
          :selected="state.selectedFinal === el.text"
          @select="handleFinalSelect(el)"
        />
      </div>
    </div>

    <!-- Step: Tone -->
    <div v-else-if="state.step === 'tone'" class="step-content">
      <TonePicker :selected-tone="state.selectedTone" :available-tones="availableTones" @select="handleToneSelect" />
    </div>

    <!-- Step: Result -->
    <div v-else-if="state.step === 'result'" class="step-content result-step">
      <CelebrationEffect v-if="showCelebration" />

      <PinyinCard
        v-if="resultCharInfo"
        variant="result"
        :element="{} as any"
        @play-result="speakResult"
        :resultData="{
          processText: selectionPreview,
          syllable: displayResult,
          character: resultCharInfo[0],
          words: resultCharInfo[1],
          phrase: resultCharInfo[2],
        }"
      >
        <template #result-actions>
          <AudioButton :text="resultSpeakAnchor" custom-action @click="speakResult" />
        </template>
      </PinyinCard>

      <div class="result-actions-bar">
        <button class="reset-btn" @click="handleReset">再拼一个</button>
      </div>
    </div>

    <!-- Current selection preview (hidden on initial/result) -->
    <div v-if="state.step === 'final' || state.step === 'tone'" class="selection-preview">
      <span class="preview-label">当前选择：</span>
      <span class="preview-value">{{ selectionPreview || '未选择完整' }}</span>
    </div>
  </div>
</template>

<style scoped>
.builder-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-4);
}

.step-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.builder-toolbar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: var(--space-1) 0;
}

.back-btn-area {
  justify-self: start;
}

.back-btn {
  white-space: nowrap;
}

.stepper-wrap {
  justify-self: center;
}

.step-prompt {
  justify-self: end;
}

.step-prompt {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.step-prompt strong {
  color: var(--color-brand-orange);
  font-weight: 700;
}

.back-btn {
  padding: var(--space-1) var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  font-family: inherit;
  flex-shrink: 0;
  white-space: nowrap;
}

.back-btn:hover {
  background: var(--color-divider);
  color: var(--color-text-primary);
}

.initials-grid,
.finals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: var(--space-2);
  width: 100%;
}

.selection-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  font-size: var(--font-size-base);
}

.preview-label { color: var(--color-text-secondary); }

.preview-value {
  font-weight: 700;
  color: var(--color-brand-orange);
  font-size: var(--font-size-lg);
}

.result-step { gap: var(--space-4); }

.result-layout {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  width: 100%;
}

.result-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.result-sidebar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
}

.result-process {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
}

.result-syllable-wrapper {
  min-height: 80px;
  display: flex;
  align-items: center;
}

.result-syllable {
  font-size: var(--font-size-pinyin-large);
  font-weight: 800;
  color: var(--color-brand-orange);
  line-height: 1;
}

.result-char-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-6);
  background: var(--color-brand-orange-bg);
  border-radius: var(--radius-lg);
}

.result-char {
  font-size: var(--font-size-3xl);
  font-weight: 800;
  color: var(--color-text-primary);
}

.result-words {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  font-weight: 500;
}

.result-actions {
  display: flex;
  gap: var(--space-4);
}

.reset-btn {
  padding: var(--space-3) var(--space-8);
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: #fff;
  background: var(--color-brand-orange);
  border-radius: var(--radius-full);
  transition: all var(--transition-normal);
  font-family: inherit;
  box-shadow: var(--shadow-card);
}

.reset-btn:hover {
  transform: scale(1.05);
  box-shadow: var(--shadow-elevated);
}

.pop-enter-active { transition: all 0.5s var(--ease-bounce); }
.pop-leave-active { transition: all 0.2s ease-in; }
.pop-enter-from { transform: scale(0); opacity: 0; }
.pop-leave-to { transform: scale(0.5); opacity: 0; }

/* PC Layout Optimization */
@media (min-width: 480px) {
  .initials-grid,
  .finals-grid { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); }
}

@media (min-width: 768px) {
  .initials-grid,
  .finals-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); }
  .result-syllable { font-size: 6rem; }
  .result-char { font-size: 4rem; }
}

@media (min-width: 1024px) {
  .builder-page {
    padding-top: var(--space-2);
    gap: var(--space-2);
  }

  .builder-toolbar {
    gap: var(--space-6);
  }

  .step-prompt {
    font-size: var(--font-size-base);
  }

  .initials-grid,
  .finals-grid { grid-template-columns: repeat(8, 1fr); }

  .result-layout {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: var(--space-8);
    max-width: 800px;
  }

  .result-display {
    flex: 1.5;
  }

  .result-sidebar {
    flex: 1;
  }

  .selection-preview {
    padding: var(--space-2) var(--space-4);
  }
}

@media (max-width: 767px) {
  .builder-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .back-btn-area {
    flex: 0 0 auto;
  }

  .stepper-wrap {
    flex: 1 1 auto;
    display: flex;
    justify-content: center;
  }

  .step-prompt {
    flex: 0 0 100%;
    text-align: center;
    white-space: normal;
    margin-top: var(--space-2);
  }
}
</style>
