import { reactive, computed, type Ref } from 'vue'
import type { PinyinElement } from '@/types/pinyin'
import type { GameConfig, KingdomGameState, KingdomGamePhase } from '@/types/kingdom'
import type { SyllableComponent } from '@/types/pinyin'
import { speechService } from '@/services/speechService'
import { play as playAudio, stop as stopAudio, getAudioPath } from '@/services/pinyinAudio'
import { shuffle, pickRandom, pickDistractors } from '@/utils/gameUtils'
import { calculateScoreAward, calculateStars, getStickerGrade } from '@/utils/scoring'
import { initials } from '@/data/initials'
import { singleFinals, compoundFinals } from '@/data/finals'
import { syllableCombinations } from '@/data/syllableCombinations'
import {
  getBestSpeech,
  getBestSpeechKey,
  getSyllableInfo,
  getSyllableSpeechAudioPath,
  getSyllableSpeechText,
  getToneSpeech,
  getToneSpeechKey,
} from '@/utils/syllableChars'
import { getAvailableMedials, medialDisplay } from '@/utils/pinyinFilter'

interface RoundData {
  target: PinyinElement
  options: PinyinElement[]
  answeredCorrectly: boolean
  clicksThisRound: number
  // Spelling/typing
  targetSyllable?: string
  targetTone?: number        // 0-3 for tone-required mode
  initialOptions?: PinyinElement[]
  medialOptions?: PinyinElement[]    // 介母选项 (only set when syllable has a medial)
  finalOptions?: PinyinElement[]
}

function createInitialState(): KingdomGameState {
  return {
    phase: 'idle',
    zoneId: 'forest',
    gameId: '',
    currentRound: 0,
    rounds: [],
    score: 0,
    baseScore: 0,
    comboBonusScore: 0,
    lastScoreGain: 0,
    combo: 0,
    maxCombo: 0,
    correctFirstTry: 0,
    totalClicks: 0,
    sessionStartTime: 0,
  }
}

function findSyllableDecomp(syllable: string): SyllableComponent | undefined {
  return syllableCombinations.find(s => s.syllable === syllable)
}

export function normalizeTypingText(text: string): string {
  // 允许用键盘上的 v 代表 ü（nü/lü 也常写作 nv/lv）。
  return text.trim().toLowerCase().replace(/v/g, 'ü')
}

function generateRecognitionRounds(config: GameConfig): RoundData[] {
  const rounds: RoundData[] = []
  const usedTargets = new Set<string>()

  for (let i = 0; i < config.roundsPerGame; i++) {
    let available = config.pool.filter(p => !usedTargets.has(p.id))
    // When pool is exhausted, allow repeats to ensure we always generate roundsPerGame rounds
    // (star thresholds are calibrated for the full round count)
    if (available.length === 0) {
      available = config.pool
    }

    const target = pickRandom(available, 1)[0]!
    usedTargets.add(target.id)

    const distractors = pickDistractors(
      config.pool,
      target,
      config.optionCount - 1,
      config.avoidConfusionGroups
    )
    const options = shuffle([target, ...distractors])

    rounds.push({
      target,
      options,
      answeredCorrectly: false,
      clicksThisRound: 0,
    })
  }
  return rounds
}

function generateSyllableRounds(config: GameConfig): RoundData[] {
  const rounds: RoundData[] = []
  const used = new Set<string>()
  const allFinals = config.finalPool || [...singleFinals, ...compoundFinals]

  const hasFixedPool = config.syllablePool && config.syllablePool.length > 0

  while (rounds.length < config.roundsPerGame) {
    let syllable: string
    let decomp: SyllableComponent | undefined

    if (hasFixedPool) {
      let available = config.syllablePool!.filter(s => !used.has(s))
      // When pool is exhausted, allow repeats so we always generate roundsPerGame rounds
      if (available.length === 0) {
        available = config.syllablePool!
      }
      syllable = pickRandom(available, 1)[0]!
      decomp = findSyllableDecomp(syllable)
      if (!decomp) continue
      used.add(syllable)
    } else {
      // Dynamic generation: randomly combine initial + final
      let attempts = 0
      do {
        const randInit = pickRandom(config.pool, 1)[0]!
        const randFinal = pickRandom(allFinals, 1)[0]!
        syllable = randInit.text + randFinal.text
        attempts++
        if (attempts > 50) break
      } while (used.has(syllable) || !findSyllableDecomp(syllable))
      if (attempts > 50) {
        // Allow repeats when dynamic generation is exhausted
        used.clear()
        continue
      }
      decomp = findSyllableDecomp(syllable)
      if (!decomp) continue
      used.add(syllable)
    }

    const targetInitial = initials.find(ini => ini.text === decomp!.initial)
    // A fixed syllablePool is the curated content for that level. finalPool is
    // for dynamic generation/distractors, and must not silently make those
    // explicitly listed target syllables impossible to show.
    const targetFinal = [...singleFinals, ...compoundFinals].find(f => f.text === decomp!.final)
    if (!targetInitial || !targetFinal) continue
    const validToneIndices = [0, 1, 2, 3].filter(
      index => getSyllableInfo(decomp!.toneVariants[index] ?? '') !== null
    )
    // 没有例字/发音数据的音节不能成为看字拼音的题目（如 seng、nou）。
    if (validToneIndices.length === 0) continue

    // Initial options from pool + ensure target is included
    const initOptsFromPool = config.pool.filter(p => p.id !== targetInitial.id)
    const initialOpts = shuffle([targetInitial, ...pickRandom(initOptsFromPool, Math.min(config.optionCount - 1, initOptsFromPool.length))])

    // Medial options — only generated when the target syllable has a medial (三拼音节)
    let medialOpts: PinyinElement[] | undefined
    if (decomp!.medial !== null) {
      const validMedials = getAvailableMedials(decomp!.initial)
      medialOpts = validMedials.map(m => ({
        id: `medial-${m ?? 'none'}`,
        text: medialDisplay(m),
        category: 'final' as const,
        pronunciation: m === null ? '无介母' : m === 'i' ? '衣' : m === 'u' ? '乌' : '鱼',
        canBeMedial: true,
      }))
    }

    // Final options: target + random distractors
    const finalDistractors = allFinals.filter(f => f.id !== targetFinal.id)
    const finalOpts = shuffle([targetFinal, ...pickRandom(finalDistractors, Math.min(config.optionCount - 1, finalDistractors.length))])

    rounds.push({
      target: targetInitial,
      options: [],
      answeredCorrectly: false,
      clicksThisRound: 0,
      targetSyllable: syllable,
      targetTone: config.toneRequired ? pickRandom(validToneIndices, 1)[0]! : undefined,
      initialOptions: initialOpts,
      medialOptions: medialOpts,
      finalOptions: finalOpts,
    })
  }
  return rounds
}

// generateTypingRounds uses the same syllable-based logic as spelling
const generateTypingRounds = generateSyllableRounds

export function useKingdomGameEngine(gameConfig: Ref<GameConfig | null>) {
  const state = reactive<KingdomGameState>(createInitialState())

  const currentRoundData = computed<RoundData | null>(() =>
    state.rounds[state.currentRound] ?? null
  )

  const stars = computed(() => calculateStars(state.score))
  const stickerGrade = computed(() => getStickerGrade(stars.value))
  const isLastRound = computed(() => state.currentRound >= (state.rounds.length - 1))

  function startGame(): void {
    const config = gameConfig.value
    if (!config) return

    let rounds: RoundData[] = []
    switch (config.mechanic) {
      case 'recognition':
      case 'bubble':
        rounds = generateRecognitionRounds(config)
        break
      case 'spelling':
        rounds = generateSyllableRounds(config)
        break
      case 'typing':
        rounds = generateTypingRounds(config)
        break
    }

    Object.assign(state, {
      ...createInitialState(),
      phase: 'countdown' as KingdomGamePhase,
      zoneId: config.zoneId,
      gameId: config.id,
      rounds,
      sessionStartTime: Date.now(),
    })
  }

  function onCountdownEnd(): void {
    state.phase = 'playing'
    speakTarget()
  }

  function speakTarget(): void {
    const round = currentRoundData.value
    if (!round) return

    const config = gameConfig.value
    if (!config) return

    speechService.stop()
    stopAudio()

    if ((config.mechanic === 'spelling' || config.mechanic === 'typing') && round.targetSyllable) {
      // Play the Chinese character + example words, not the spelling. The
      // bundled clip is primary so Android/HarmonyOS devices without a zh-CN
      // speech engine still hear the prompt and replay button.
      const syllable = round.targetSyllable
      const decomp = findSyllableDecomp(syllable)
      const speechKey = decomp
        ? round.targetTone === undefined
          ? getBestSpeechKey(decomp.toneVariants)
          : getToneSpeechKey(decomp.toneVariants, round.targetTone)
        : null
      const fallbackText = decomp
        ? round.targetTone === undefined
          ? getBestSpeech(decomp.toneVariants, syllable)
          : getToneSpeech(decomp.toneVariants, round.targetTone, syllable)
        : syllable
      const audioPath = speechKey ? getSyllableSpeechAudioPath(speechKey) : null
      if (audioPath) {
        playAudio(audioPath).then((result) => {
          if (result === 'failed') {
            speechService.speak(
              speechKey ? getSyllableSpeechText(speechKey) : fallbackText,
              { rate: 0.7, pitch: 1.1 }
            )
          }
        })
      } else {
        speechService.speak(speechKey ? getSyllableSpeechText(speechKey) : fallbackText, { rate: 0.7, pitch: 1.1 })
      }
    } else {
      // For recognition/bubble/typing, play local audio or TTS
      const audioPath = getAudioPath(round.target.category, round.target.text)
      if (audioPath) {
        playAudio(audioPath).then((result) => {
          if (result === 'failed') {
            speechService.speak(round.target.pronunciation, { rate: 0.7, pitch: 1.1 })
          }
        })
      } else {
        speechService.speak(round.target.pronunciation, { rate: 0.7, pitch: 1.1 })
      }
    }
  }

  function selectAnswer(elementId: string): 'correct' | 'wrong' {
    const round = currentRoundData.value
    if (!round || state.phase !== 'playing') return 'wrong'

    round.clicksThisRound++
    state.totalClicks++

    if (elementId === round.target.id) {
      return applyCorrectAnswer()
    }

    state.lastScoreGain = 0
    state.combo = 0
    return 'wrong'
  }

  function checkSpelling(initialId: string, medialId: string | null, finalId: string, tone?: number): 'correct' | 'wrong' {
    const round = currentRoundData.value
    if (!round || state.phase !== 'playing' || !round.targetSyllable) return 'wrong'

    round.clicksThisRound++
    state.totalClicks++

    const decomp = findSyllableDecomp(round.targetSyllable)
    if (!decomp) return 'wrong'

    const correctInitial = round.initialOptions?.find(i => i.id === initialId)
    const correctFinal = round.finalOptions?.find(f => f.id === finalId)

    // Check initial and final match
    if (correctInitial?.text !== decomp.initial || correctFinal?.text !== decomp.final) {
      state.lastScoreGain = 0
      state.combo = 0
      return 'wrong'
    }

    // Check medial match — map UI medial ID back to internal value:
    // medial-none → null, medial-i → 'i', medial-u → 'u', medial-v → 'ü'/'v'
    if (decomp.medial !== null) {
      const expectedMedialId = decomp.medial === 'v' ? 'medial-v' : `medial-${decomp.medial}`
      if (medialId !== expectedMedialId) {
        state.lastScoreGain = 0
        state.combo = 0
        return 'wrong'
      }
    }

    // If tone is required, check it too
    if (round.targetTone !== undefined && tone !== round.targetTone) {
      state.lastScoreGain = 0
      state.combo = 0
      return 'wrong'
    }

    return applyCorrectAnswer()
  }

  function checkTyping(initialId: string, medialId: string | null, finalId: string, tone?: number): 'correct' | 'wrong' {
    return checkSpelling(initialId, medialId, finalId, tone)
  }

  function checkTypingText(pinyinText: string, tone?: number): 'correct' | 'wrong' {
    const round = currentRoundData.value
    if (!round || state.phase !== 'playing' || !round.targetSyllable) return 'wrong'

    round.clicksThisRound++
    state.totalClicks++

    const normalized = normalizeTypingText(pinyinText)
    const target = round.targetSyllable.toLowerCase()

    if (normalized !== target) {
      state.lastScoreGain = 0
      state.combo = 0
      return 'wrong'
    }

    if (round.targetTone !== undefined && tone !== round.targetTone) {
      state.lastScoreGain = 0
      state.combo = 0
      return 'wrong'
    }

    return applyCorrectAnswer()
  }

  function applyCorrectAnswer(): 'correct' {
    const round = currentRoundData.value!
    if (round.clicksThisRound === 1) {
      state.correctFirstTry++
    }

    round.answeredCorrectly = true
    state.combo++
    if (state.combo > state.maxCombo) {
      state.maxCombo = state.combo
    }

    const award = calculateScoreAward(round.clicksThisRound, state.combo)
    state.score += award.total
    state.baseScore += award.base
    state.comboBonusScore += award.comboBonus
    state.lastScoreGain = award.total
    state.phase = 'feedback'
    return 'correct'
  }

  function nextRound(): boolean {
    if (isLastRound.value) {
      state.phase = 'result'
      return false
    }
    state.currentRound++
    state.phase = 'playing'
    return true
  }

  function replayAudio(): void {
    speakTarget()
  }

  function resetGame(): void {
    speechService.stop()
    stopAudio()
    Object.assign(state, createInitialState())
  }

  return {
    state,
    currentRoundData,
    stars,
    stickerGrade,
    isLastRound,
    startGame,
    onCountdownEnd,
    selectAnswer,
    checkSpelling,
    checkTyping,
    checkTypingText,
    nextRound,
    replayAudio,
    resetGame,
  }
}
