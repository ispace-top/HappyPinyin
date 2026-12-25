import { describe, expect, it } from 'vitest'
import { initials } from '@/data/initials'
import { allFinals } from '@/data/finals'
import { syllableCombinations } from '@/data/syllableCombinations'
import { useBuilder } from '@/composables/useBuilder'
import { getAvailableTones, pinyinToSpeech } from '@/utils/pinyinFilter'
import { getBestSpeech, getSyllableInfo, getToneEntry } from '@/utils/syllableChars'
import { wholeSyllables as allWholeSyllables } from '@/data/wholeSyllables'

describe('pinyin data', () => {
  it('uses the corrected reading for yin in descriptions', () => {
    expect(pinyinToSpeech('好声音的yin')).toBe('好声音的音')
  })

  it('converts every element mnemonic into Chinese text', () => {
    for (const element of [...initials, ...allFinals, ...allWholeSyllables]) {
      if (!element.description) continue
      expect(pinyinToSpeech(element.description), element.id).not.toMatch(/[a-zü]/i)
    }
  })

  it('does not expose rejected mismatched tone examples', () => {
    for (const syllable of ['bū', 'dē', 'nāo', 'xuán', 'nāi', 'lǖ', 'rē']) {
      expect(getSyllableInfo(syllable), syllable).toBeNull()
    }
    for (const syllable of ['dé', 'lěng', 'luán', 'fǒu', 'tè']) {
      expect(getSyllableInfo(syllable), syllable).not.toBeNull()
    }
  })

  it('never advertises a final that has no usable tone', () => {
    const builder = useBuilder()
    builder.dispatch({ type: 'SELECT_INITIAL', initial: 'sh' })
    expect(builder.availableFinals.value).not.toContain('ei')

    for (const initial of initials) {
      const state = useBuilder()
      state.dispatch({ type: 'SELECT_INITIAL', initial: initial.text })
      for (const medial of state.availableMedials.value) {
        const branch = useBuilder()
        branch.dispatch({ type: 'SELECT_INITIAL', initial: initial.text })
        branch.dispatch({ type: 'SELECT_MEDIAL', medial })
        expect(branch.availableFinals.value.length, `${initial.text}+${medial}`).toBeGreaterThan(0)
        for (const final of branch.availableFinals.value) {
          expect(getAvailableTones(initial.text, medial, final).length, `${initial.text}+${medial}+${final}`).toBeGreaterThan(0)
        }
      }
    }
  })
})

describe('tone-aware example lookup', () => {
  it('uses the requested tone instead of always choosing the first entry', () => {
    const ba = syllableCombinations.find(item => item.syllable === 'ba')!
    expect(getToneEntry(ba.toneVariants, 0)?.char).toBe('八')
    expect(getToneEntry(ba.toneVariants, 2)?.char).toBe('把')
    expect(getBestSpeech(ba.toneVariants, 'ba')).not.toBe('')
  })
})
