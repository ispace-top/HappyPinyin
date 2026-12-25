import { describe, expect, it } from 'vitest'
import { ALL_GAMES, getGameById } from '@/data/games'
import { GRADE2A_SYLLABLES } from '@/data/gradeChars'
import { syllableCombinations } from '@/data/syllableCombinations'
import { buildAppleChoices, buildFrogSteps, frogCompletedSteps } from '@/utils/typingArcade'
import { getBestEntry } from '@/utils/syllableChars'

describe('typing arcade modes', () => {
  it('adds an apple orchard and a frog river challenge', () => {
    const apple = getGameById('typing-8')
    const frog = getGameById('typing-9')
    expect(apple?.typingMode).toBe('apple')
    expect(apple?.syllablePool).toBeTruthy()
    expect(frog?.typingMode).toBe('frog')
    expect(frog?.syllablePool).toBeTruthy()
    expect(ALL_GAMES.filter(game => game.mechanic === 'typing')).toHaveLength(9)
  })

  it('builds one target plus distinct, same-level decoy apples', () => {
    for (let trial = 0; trial < 20; trial++) {
      const targetSyllable = GRADE2A_SYLLABLES[trial % GRADE2A_SYLLABLES.length]!
      const choices = buildAppleChoices(
        targetSyllable,
        `字${trial}`,
        GRADE2A_SYLLABLES,
        4,
      )
      expect(choices).toHaveLength(4)
      expect(choices.filter(choice => choice.isTarget)).toHaveLength(1)
      expect(new Set(choices.map(choice => choice.id)).size).toBe(4)
      expect(new Set(choices.map(choice => choice.syllable)).size).toBe(4)
      expect(new Set(choices.map(choice => choice.character)).size).toBe(4)
      expect(choices.some(choice => choice.syllable === targetSyllable && choice.isTarget)).toBe(true)
    }
  })

  it('never invents decoys when the level pool has no alternatives', () => {
    expect(buildAppleChoices('ba', '八', ['ba'], 4)).toEqual([
      { id: 'ba', syllable: 'ba', character: '八', isTarget: true },
    ])
  })

  it('fills the orchard for every syllable in the apple level', () => {
    for (const syllable of GRADE2A_SYLLABLES) {
      const decomp = syllableCombinations.find(item => item.syllable === syllable)!
      const targetCharacter = getBestEntry(decomp.toneVariants)!.char
      const choices = buildAppleChoices(syllable, targetCharacter, GRADE2A_SYLLABLES, 4)
      expect(choices, syllable).toHaveLength(4)
      expect(choices.filter(choice => choice.isTarget).map(choice => choice.syllable), syllable).toEqual([syllable])
    }
  })

  it('lays the frog route serpentine and ends at the final lily pad', () => {
    const steps = buildFrogSteps(10)
    expect(steps).toHaveLength(10)
    expect(steps[0]).toEqual({ x: 10, y: 31 })
    expect(steps[4]).toEqual({ x: 90, y: 31 })
    expect(steps[5]).toEqual({ x: 90, y: 72 })
    expect(steps[9]).toEqual({ x: 10, y: 72 })
    expect(new Set(steps.map(step => `${step.x},${step.y}`)).size).toBe(10)
  })

  it('shows the last hop as 10 / 10 while the final success feedback is on screen', () => {
    expect(frogCompletedSteps(0, 10, 'idle')).toBe(0)
    expect(frogCompletedSteps(0, 10, 'correct')).toBe(1)
    expect(frogCompletedSteps(1, 10, 'idle')).toBe(1)
    expect(frogCompletedSteps(9, 10, 'idle')).toBe(9)
    expect(frogCompletedSteps(9, 10, 'correct')).toBe(10)
  })
})
