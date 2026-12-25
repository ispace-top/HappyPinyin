import { syllableCombinations } from '@/data/syllableCombinations'
import { getBestEntry } from '@/utils/syllableChars'

export interface AppleBlastChoice {
  id: string
  syllable: string
  character: string
  isTarget: boolean
}

const decompBySyllable = new Map(syllableCombinations.map(item => [item.syllable, item]))

export interface FrogStep {
  x: number
  y: number
}

/**
 * Lay 10 lily pads on a two-row serpentine route. The top row runs left to
 * right, then the bottom row runs right to left, ending at the bottom-left.
 */
export function buildFrogSteps(total: number): FrogStep[] {
  if (total <= 0) return []
  const perRow = Math.ceil(total / 2)
  return Array.from({ length: total }, (_, index) => {
    const topRow = index < perRow
    const rowSize = topRow ? perRow : total - perRow
    const column = topRow ? index : total - 1 - index
    return {
      x: ((column + 0.5) / Math.max(1, rowSize)) * 100,
      y: topRow ? 31 : 72,
    }
  })
}

/** Count the hop in progress so the final answer can display 10 / 10. */
export function frogCompletedSteps(
  currentRound: number,
  total: number,
  feedbackState: 'idle' | 'correct' | 'wrong' = 'idle',
): number {
  const completed = Math.max(0, currentRound) + (feedbackState === 'correct' ? 1 : 0)
  return Math.min(total, completed)
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

/**
 * Build the four apples shown in 苹果消灭战: one target character plus
 * same-level decoys with different characters and different syllables.
 */
export function buildAppleChoices(
  targetSyllable: string,
  targetCharacter: string,
  syllablePool: readonly string[],
  count = 4,
  random: () => number = Math.random,
): AppleBlastChoice[] {
  const total = Math.max(1, count)
  const target: AppleBlastChoice = {
    id: targetSyllable,
    syllable: targetSyllable,
    character: targetCharacter,
    isTarget: true,
  }
  if (total === 1) return [target]

  const usedCharacters = new Set([targetCharacter])
  const usedSyllables = new Set([targetSyllable])
  const candidates: AppleBlastChoice[] = []

  for (const syllable of syllablePool) {
    if (usedSyllables.has(syllable)) continue
    const decomp = decompBySyllable.get(syllable)
    if (!decomp) continue
    const entry = getBestEntry(decomp.toneVariants)
    if (!entry?.char || usedCharacters.has(entry.char)) continue

    usedSyllables.add(syllable)
    usedCharacters.add(entry.char)
    candidates.push({
      id: syllable,
      syllable,
      character: entry.char,
      isTarget: false,
    })
  }

  const decoys = shuffled(candidates, random).slice(0, total - 1)
  return shuffled([target, ...decoys], random)
}
