import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { ALL_GAMES } from '@/data/games'
import { syllableCombinations } from '@/data/syllableCombinations'
import {
  normalizeTypingText,
  useKingdomGameEngine,
} from '@/composables/useKingdomGameEngine'
import { getSyllableInfo, getToneEntry, getToneSpeech } from '@/utils/syllableChars'
import { calculateScoreAward } from '@/utils/scoring'

describe('generated game rounds', () => {
  for (const config of ALL_GAMES) {
    it(`${config.id} always generates 10 valid rounds`, () => {
      for (let run = 0; run < 8; run++) {
        const engine = useKingdomGameEngine(ref(config))
        engine.startGame()
        expect(engine.state.rounds, config.id).toHaveLength(10)

        for (const round of engine.state.rounds) {
          if (round.options.length > 0) {
            expect(round.options.some(option => option.id === round.target.id)).toBe(true)
            expect(new Set(round.options.map(option => option.id)).size).toBe(round.options.length)
          }
          if (round.targetSyllable) {
            const decomp = syllableCombinations.find(item => item.syllable === round.targetSyllable)
            expect(decomp, `${config.id}:${round.targetSyllable}`).toBeTruthy()
            if (config.toneRequired) {
              expect(round.targetTone).toBeTypeOf('number')
              const entry = getToneEntry(decomp!.toneVariants, round.targetTone!)
              expect(entry?.char, `${config.id}:${round.targetSyllable}`).toBeTruthy()
              expect(entry?.char).not.toBe(round.targetSyllable)
              expect(getToneSpeech(decomp!.toneVariants, round.targetTone!, round.targetSyllable)).not.toBe(round.targetSyllable)
            } else {
              expect(round.targetTone).toBeUndefined()
            }
          }
        }
      }
    })
  }
})

describe('typing ü', () => {
  it('normalizes the v spelling without confusing lu and lü', () => {
    expect(normalizeTypingText('nv')).toBe('nü')
    expect(normalizeTypingText('LV')).toBe('lü')
    expect(normalizeTypingText('lu')).toBe('lu')
  })
})

describe('typing pool integrity', () => {
  it('keeps every configured syllable unique, decomposable and usable as a visual prompt', () => {
    for (const config of ALL_GAMES) {
      if (!config.syllablePool) continue
      expect(new Set(config.syllablePool).size, config.id).toBe(config.syllablePool.length)
      for (const syllable of config.syllablePool) {
        const decomp = syllableCombinations.find(item => item.syllable === syllable)
        expect(decomp, `${config.id}:${syllable}`).toBeTruthy()
        expect(decomp!.toneVariants.some(variant => getSyllableInfo(variant)), `${config.id}:${syllable}`).toBe(true)
      }
    }
  })
})

describe('unified score accounting', () => {
  it('keeps total, base and combo points consistent across a perfect game', () => {
    const engine = useKingdomGameEngine(ref(ALL_GAMES[0]!))
    engine.startGame()
    engine.state.phase = 'playing'

    for (let index = 0; index < engine.state.rounds.length; index++) {
      const round = engine.currentRoundData.value!
      const before = engine.state.score
      expect(engine.selectAnswer(round.target.id)).toBe('correct')
      expect(engine.state.score - before).toBe(calculateScoreAward(1, engine.state.combo).total)
      expect(engine.state.lastScoreGain).toBe(engine.state.score - before)
      engine.nextRound()
      if (index < engine.state.rounds.length - 1) engine.state.phase = 'playing'
    }

    expect(engine.state.score).toBe(134)
    expect(engine.state.baseScore).toBe(100)
    expect(engine.state.comboBonusScore).toBe(34)
    expect(engine.stars.value).toBe(3)
  })

  it('resets the gain and combo after a wrong answer but keeps the awarded points', () => {
    const engine = useKingdomGameEngine(ref(ALL_GAMES[0]!))
    engine.startGame()
    engine.state.phase = 'playing'
    const round = engine.currentRoundData.value!
    const wrong = round.options.find(option => option.id !== round.target.id)!

    expect(engine.selectAnswer(wrong.id)).toBe('wrong')
    expect(engine.state.combo).toBe(0)
    expect(engine.state.score).toBe(0)
    expect(engine.state.lastScoreGain).toBe(0)
    expect(engine.selectAnswer(round.target.id)).toBe('correct')
    expect(engine.state.score).toBe(6)
    expect(engine.state.baseScore).toBe(6)
  })
})
