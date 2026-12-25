import type { StickerGrade } from '@/types/game'

/**
 * 全站唯一的积分与星级规则。
 * 所有游戏引擎、HUD 和结算页都从这里读取，避免各模块各写一套。
 *
 * 10 题全部首次答对的理论最高分：
 *   10×10 基础分 + (3+3+3 + 5+5+5+5+5) 连击加分 = 134 分
 */
export const SCORING = Object.freeze({
  roundsPerGame: 10,
  firstTry: 10,
  secondTry: 6,
  laterTry: 3,
  comboThreshold3: 3,
  comboBonus3: 3,
  comboThreshold6: 6,
  comboBonus6: 5,
  star1Threshold: 40,
  star2Threshold: 65,
  star3Threshold: 100,
})

export const ROUNDS_PER_GAME = SCORING.roundsPerGame
export const SCORE_FIRST_TRY = SCORING.firstTry
export const SCORE_SECOND_TRY = SCORING.secondTry
export const SCORE_THIRD_PLUS_TRY = SCORING.laterTry
export const COMBO_BONUS_3 = SCORING.comboBonus3
export const COMBO_BONUS_6 = SCORING.comboBonus6
export const STAR_1_THRESHOLD = SCORING.star1Threshold
export const STAR_2_THRESHOLD = SCORING.star2Threshold
export const STAR_3_THRESHOLD = SCORING.star3Threshold

export type StarCount = 0 | 1 | 2 | 3

export interface ScoreAward {
  /** 本题按尝试次数得到的基础分 */
  base: number
  /** 连续答对带来的额外分 */
  comboBonus: number
  total: number
}

export interface StarProgress {
  stars: StarCount
  nextThreshold: number | null
  pointsToNext: number | null
}

/** 本题（含连击加成）应得的分数，首次/第二次/第三次及以上分别计分。 */
export function calculateScoreAward(attempts: number, combo: number): ScoreAward {
  const base = attempts === 1 ? SCORE_FIRST_TRY : attempts === 2 ? SCORE_SECOND_TRY : SCORE_THIRD_PLUS_TRY
  const comboBonus = combo >= SCORING.comboThreshold6
    ? COMBO_BONUS_6
    : combo >= SCORING.comboThreshold3
      ? COMBO_BONUS_3
      : 0
  return { base, comboBonus, total: base + comboBonus }
}

export function calculateStars(score: number): StarCount {
  if (score >= STAR_3_THRESHOLD) return 3
  if (score >= STAR_2_THRESHOLD) return 2
  if (score >= STAR_1_THRESHOLD) return 1
  return 0
}

/** 当前分数距离下一颗星的差额；已满星时返回 null。 */
export function getStarProgress(score: number): StarProgress {
  const stars = calculateStars(score)
  if (stars === 3) return { stars, nextThreshold: null, pointsToNext: null }
  const nextThreshold = stars === 0 ? STAR_1_THRESHOLD : stars === 1 ? STAR_2_THRESHOLD : STAR_3_THRESHOLD
  return { stars, nextThreshold, pointsToNext: nextThreshold - score }
}

export function getStickerGrade(stars: number): StickerGrade | null {
  if (stars >= 3) return 'gold'
  if (stars >= 2) return 'silver'
  if (stars >= 1) return 'bronze'
  return null
}
