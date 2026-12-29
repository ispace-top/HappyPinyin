import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { initials } from '@/data/initials'
import { singleFinals, compoundFinals } from '@/data/finals'
import { wholeSyllables } from '@/data/wholeSyllables'
import { syllableCombinations } from '@/data/syllableCombinations'
import {
  getBestSpeechKey,
  getSyllableInfo,
  getSyllableSpeechAudioPath,
  getSyllableSpeechEntries,
  getSyllableSpeechText,
  getToneSpeechKey,
  syllableAudioSlug,
} from '@/utils/syllableChars'
import {
  getAudioPath,
  getDescriptionAudioPath,
  getToneNameAudioPath,
} from '@/services/pinyinAudio'

function publicFile(path: string): string {
  return join(process.cwd(), 'public', path.replace(/^\//, ''))
}

describe('bundled Mandarin speech audio', () => {
  it('maps tone-marked syllables to ASCII-safe slugs', () => {
    expect(syllableAudioSlug('bā')).toBe('ba1')
    expect(syllableAudioSlug('nǚ')).toBe('nv3')
    expect(syllableAudioSlug('lǜ')).toBe('lv4')
    expect(syllableAudioSlug('lüè')).toBe('lve4')
    expect(syllableAudioSlug('zhōng')).toBe('zhong1')
  })

  it('reads the character and example words, keeping polyphone hints', () => {
    expect(getSyllableSpeechText('bā')).toBe('八，八个，八月')
    expect(getSyllableSpeechText('zhǎng')).toContain('长大的长')
    expect(getSyllableSpeechText('zhǎng')).toContain('长大')
    expect(getSyllableSpeechText('zhǎng')).toContain('成长')
    expect(getSyllableSpeechAudioPath('bā')).toBe('/audio/syllables/ba1.mp3')
    expect(getSyllableSpeechAudioPath('not-a-syllable')).toBeNull()
  })

  it('selects the first usable tone variant or the tone the round asks for', () => {
    const ba = syllableCombinations.find(s => s.syllable === 'ba')!
    expect(getBestSpeechKey(ba.toneVariants)).toBe('bā')
    expect(getToneSpeechKey(ba.toneVariants, 2)).toBe('bǎ')
  })

  it('has a bundled clip for every character + words speech entry', () => {
    const entries = getSyllableSpeechEntries()
    expect(entries.length).toBeGreaterThan(1000)
    for (const entry of entries) {
      expect(entry.path).toMatch(/^\/audio\/syllables\/[a-z0-9]+\.mp3$/)
      expect(entry.text.length).toBeGreaterThan(0)
    }
    const missing = entries.filter(entry => !existsSync(publicFile(entry.path))).map(entry => entry.path)
    expect(missing).toEqual([])
  })

  it('has pronunciation and mnemonic clips for all 63 pinyin cards', () => {
    const elements = [...initials, ...singleFinals, ...compoundFinals, ...wholeSyllables]
    expect(elements).toHaveLength(63)
    const missing: string[] = []
    for (const element of elements) {
      const pronunciation = getAudioPath(element.category, element.text)
      const description = getDescriptionAudioPath(element.category, element.text)
      if (!pronunciation || !existsSync(publicFile(pronunciation))) {
        missing.push(`${element.id}:pronunciation`)
      }
      if (!description || !existsSync(publicFile(description))) {
        missing.push(`${element.id}:description`)
      }
    }
    expect(missing).toEqual([])
  })

  it('has tone names and a result clip for every syllable the builder can produce', () => {
    for (const tone of [1, 2, 3, 4]) {
      const path = getToneNameAudioPath(tone)
      expect(path).toBeTruthy()
      expect(existsSync(publicFile(path!))).toBe(true)
    }

    const missing: string[] = []
    for (const combination of syllableCombinations) {
      for (const variant of combination.toneVariants) {
        if (!getSyllableInfo(variant)) continue
        const path = getSyllableSpeechAudioPath(variant)
        if (!path || !existsSync(publicFile(path))) missing.push(variant)
      }
    }
    expect(missing).toEqual([])
  })
})
