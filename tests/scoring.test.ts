import { describe, expect, it } from 'vitest'
import {
  SCORING,
  calculateScoreAward,
  calculateStars,
  getStarProgress,
  getStickerGrade,
} from '@/utils/scoring'

describe('global scoring system', () => {
  it('awards the same base and combo points for every mechanics', () => {
    expect(calculateScoreAward(1, 1)).toEqual({ base: 10, comboBonus: 0, total: 10 })
    expect(calculateScoreAward(1, 3)).toEqual({ base: 10, comboBonus: 3, total: 13 })
    expect(calculateScoreAward(1, 6)).toEqual({ base: 10, comboBonus: 5, total: 15 })
    expect(calculateScoreAward(2, 1)).toEqual({ base: 6, comboBonus: 0, total: 6 })
    expect(calculateScoreAward(9, 1)).toEqual({ base: 3, comboBonus: 0, total: 3 })
  })

  it('has a reachable 134-point maximum for a perfect 10-round game', () => {
    let score = 0
    let base = 0
    let comboBonus = 0
    for (let combo = 1; combo <= SCORING.roundsPerGame; combo++) {
      const award = calculateScoreAward(1, combo)
      score += award.total
      base += award.base
      comboBonus += award.comboBonus
    }
    expect(score).toBe(134)
    expect(base).toBe(100)
    expect(comboBonus).toBe(34)
  })

  it('uses the same 40 / 65 / 100 star thresholds everywhere', () => {
    expect([39, 40, 64, 65, 99, 100, 134].map(calculateStars)).toEqual([0, 1, 1, 2, 2, 3, 3])
    expect(getStickerGrade(0)).toBeNull()
    expect(getStickerGrade(1)).toBe('bronze')
    expect(getStickerGrade(2)).toBe('silver')
    expect(getStickerGrade(3)).toBe('gold')
  })

  it('reports the next star target for HUD and result feedback', () => {
    expect(getStarProgress(0)).toEqual({ stars: 0, nextThreshold: 40, pointsToNext: 40 })
    expect(getStarProgress(55)).toEqual({ stars: 1, nextThreshold: 65, pointsToNext: 10 })
    expect(getStarProgress(80)).toEqual({ stars: 2, nextThreshold: 100, pointsToNext: 20 })
    expect(getStarProgress(100)).toEqual({ stars: 3, nextThreshold: null, pointsToNext: null })
  })
})
