import type { KingdomSaveData, GameProgress, ZoneId, StickerGrade } from '@/types/kingdom'
import { ALL_GAMES, ZONE_MAP, ALL_ACHIEVEMENTS } from '@/data/kingdom'

const STORAGE_KEY = 'happypinyin_kingdom_data'
const LEGACY_STORAGE_KEY = 'happypinyin_game_data'
const CURRENT_VERSION = 2

// ========== Default Data ==========

function createDefaultProgress(): GameProgress {
  return {
    highScore: 0,
    bestStars: 0,
    attempts: 0,
    stickerCollected: false,
    stickerGrade: null,
  }
}

function createDefaultSaveData(): KingdomSaveData {
  const games: Record<string, GameProgress> = {}
  ALL_GAMES.forEach(game => {
    games[game.id] = createDefaultProgress()
  })

  return {
    version: CURRENT_VERSION,
    games,
    unlockedStickers: [],
    unlockedAchievements: [],
    totalStars: 0,
    lastPlayedAt: new Date().toISOString(),
    totalGamesPlayed: 0,
  }
}

// ========== Legacy Migration (v1 → v2) ==========

interface LegacyProgress {
  highScore: number
  bestStars: number
  attempts: number
  stickerCollected: boolean
  stickerGrade: StickerGrade | null
}

interface LegacySaveData {
  version: number
  levels?: Record<string, LegacyProgress>
  stickers?: string[]
  achievements?: string[]
  lastPlayedAt?: string
  totalGamesPlayed?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonNegativeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

function normalizeGameProgress(value: unknown): GameProgress {
  const raw = isRecord(value) ? value : {}
  const bestStars = Math.min(3, Math.floor(nonNegativeNumber(raw.bestStars)))
  const grade = raw.stickerGrade === 'gold' || raw.stickerGrade === 'silver' || raw.stickerGrade === 'bronze'
    ? raw.stickerGrade
    : null
  return {
    highScore: nonNegativeNumber(raw.highScore),
    bestStars,
    attempts: Math.floor(nonNegativeNumber(raw.attempts)),
    stickerCollected: raw.stickerCollected === true || bestStars > 0,
    stickerGrade: grade,
  }
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function normalizeKingdomSaveData(value: unknown): KingdomSaveData {
  const raw = isRecord(value) ? value : {}
  const data = createDefaultSaveData()
  const rawGames = isRecord(raw.games) ? raw.games : {}

  for (const game of ALL_GAMES) {
    data.games[game.id] = normalizeGameProgress(rawGames[game.id])
  }

  data.unlockedStickers = [...new Set(stringArray(raw.unlockedStickers))]
  data.unlockedAchievements = [...new Set(stringArray(raw.unlockedAchievements))]
  data.totalStars = Object.values(data.games).reduce((sum, progress) => sum + progress.bestStars, 0)
  data.lastPlayedAt = typeof raw.lastPlayedAt === 'string' && raw.lastPlayedAt
    ? raw.lastPlayedAt
    : data.lastPlayedAt
  data.totalGamesPlayed = Math.floor(nonNegativeNumber(raw.totalGamesPlayed))
  return data
}

function migrateFromV1(legacy: LegacySaveData): KingdomSaveData {
  const newData = createDefaultSaveData()

  // Old levels 1–4 map to the four current bubble games. Old levels 5–6 have no
  // equivalent yet; they stay untouched in the legacy key instead of being guessed.
  const levelMapping: Record<string, string> = {
    '1': 'bubble-1',
    '2': 'bubble-2',
    '3': 'bubble-3',
    '4': 'bubble-4',
  }

  for (const [level, progress] of Object.entries(legacy.levels ?? {})) {
    const gameId = levelMapping[level]
    if (!gameId || !isRecord(progress)) continue
    newData.games[gameId] = normalizeGameProgress(progress)
  }

  const stickers = new Set(
    stringArray(legacy.stickers).map(oldSticker =>
      oldSticker.replace(/^level-([1-4])$/, 'sticker-bubble-$1')
    )
  )
  for (const level of ['1', '2', '3', '4']) {
    if (newData.games[`bubble-${level}`]?.stickerCollected) {
      stickers.add(`sticker-bubble-${level}`)
    }
  }
  newData.unlockedStickers = [...stickers]
  newData.unlockedAchievements = [...new Set(stringArray(legacy.achievements))]
  newData.totalStars = Object.values(newData.games).reduce((sum, progress) => sum + progress.bestStars, 0)
  newData.lastPlayedAt = legacy.lastPlayedAt || newData.lastPlayedAt
  newData.totalGamesPlayed = Math.floor(nonNegativeNumber(legacy.totalGamesPlayed))

  return newData
}

// ========== Storage Operations ==========

export function loadKingdomData(): KingdomSaveData {
  try {
    // Try to load v2 data first
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      const parsed = JSON.parse(data) as unknown
      if (isRecord(parsed) && parsed.version === CURRENT_VERSION) {
        return normalizeKingdomSaveData(parsed)
      }
    }

    // Try to migrate from v1
    const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (legacyData) {
      const legacy = JSON.parse(legacyData) as LegacySaveData
      if (isRecord(legacy) && legacy.version === 1) {
        const migrated = migrateFromV1(legacy)
        saveKingdomData(migrated)
        return migrated
      }
    }

    // No data found, return default
    const defaultData = createDefaultSaveData()
    saveKingdomData(defaultData)
    return defaultData
  } catch (error) {
    console.error('Failed to load kingdom data:', error)
    return createDefaultSaveData()
  }
}

export function saveKingdomData(data: KingdomSaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Failed to save kingdom data:', error)
  }
}

// ========== Game Progress Operations ==========

export function getGameProgress(gameId: string): GameProgress {
  const data = loadKingdomData()
  return data.games[gameId] || createDefaultProgress()
}

export function updateGameProgress(
  gameId: string,
  score: number,
  stars: number,
  stickerGrade: StickerGrade | null
): void {
  const data = loadKingdomData()
  const progress = data.games[gameId] || createDefaultProgress()

  // Update only if new score is better
  if (score > progress.highScore) {
    progress.highScore = score
  }
  if (stars > progress.bestStars) {
    progress.bestStars = stars
    progress.stickerCollected = stars > 0
    progress.stickerGrade = stickerGrade
  }

  progress.attempts++
  data.games[gameId] = progress
  data.totalGamesPlayed++
  data.lastPlayedAt = new Date().toISOString()

  // Recalculate total stars
  data.totalStars = Object.values(data.games).reduce((sum, p) => sum + p.bestStars, 0)

  saveKingdomData(data)
}

// ========== Star Operations ==========

export function getTotalStars(): number {
  const data = loadKingdomData()
  return data.totalStars
}

/** 全部关卡的历史最高分之和，是跨玩法共享的长期“积分”总览。 */
export function getTotalBestScore(): number {
  const data = loadKingdomData()
  return Object.values(data.games).reduce((sum, progress) => sum + progress.highScore, 0)
}

// ========== Sticker Operations ==========

export function getUnlockedStickers(): string[] {
  const data = loadKingdomData()
  return data.unlockedStickers
}

export function unlockSticker(stickerId: string): void {
  const data = loadKingdomData()
  if (!data.unlockedStickers.includes(stickerId)) {
    data.unlockedStickers.push(stickerId)
    data.lastPlayedAt = new Date().toISOString()
    saveKingdomData(data)
  }
}

export function hasSticker(stickerId: string): boolean {
  return getUnlockedStickers().includes(stickerId)
}

// ========== Achievement Operations ==========

export function getUnlockedAchievements(): string[] {
  const data = loadKingdomData()
  return data.unlockedAchievements
}

export function unlockAchievement(achievementId: string): void {
  const data = loadKingdomData()
  if (!data.unlockedAchievements.includes(achievementId)) {
    data.unlockedAchievements.push(achievementId)
    data.lastPlayedAt = new Date().toISOString()
    saveKingdomData(data)
  }
}

export function hasAchievement(achievementId: string): boolean {
  return getUnlockedAchievements().includes(achievementId)
}

export function checkAndUnlockAchievements(): string[] {
  const data = loadKingdomData()
  const newlyUnlocked: string[] = []

  for (const achievement of ALL_ACHIEVEMENTS) {
    if (data.unlockedAchievements.includes(achievement.id)) continue

    let earned = false
    const cond = achievement.condition

    switch (cond.type) {
      case 'zone_stickers': {
        const zoneStickers = getUnlockedStickers().filter(s => s.startsWith(`sticker-${cond.zoneId}`))
        earned = zoneStickers.length >= cond.count
        break
      }
      case 'total_stars': {
        earned = data.totalStars >= cond.count
        break
      }
      case 'zone_mastery': {
        const zoneGames = ALL_GAMES.filter(g => g.zoneId === cond.zoneId)
        earned = zoneGames.length > 0 && zoneGames.every(g => {
          const progress = data.games[g.id]
          return progress && progress.bestStars >= 3
        })
        break
      }
      case 'perfect_game': {
        const progress = data.games[cond.gameId]
        earned = progress ? progress.bestStars >= 3 : false
        break
      }
      case 'all_zones_complete': {
        const allZones = [...new Set(ALL_GAMES.map(g => g.zoneId))]
        earned = allZones.length > 0 && allZones.every(zoneId => {
          const zoneGames = ALL_GAMES.filter(g => g.zoneId === zoneId)
          return zoneGames.every(g => {
            const progress = data.games[g.id]
            return progress && progress.bestStars >= 3
          })
        })
        break
      }
    }

    if (earned) {
      data.unlockedAchievements.push(achievement.id)
      newlyUnlocked.push(achievement.id)
    }
  }

  if (newlyUnlocked.length > 0) {
    saveKingdomData(data)
  }

  return newlyUnlocked
}

// ========== Zone Operations ==========

export function isZoneUnlocked(zoneId: ZoneId): boolean {
  const zone = ZONE_MAP[zoneId]
  if (!zone) return false
  // No requirement means always unlocked
  if (!zone.unlockRequirement) return true

  const data = loadKingdomData()

  // Only stars_total is supported for now
  if (zone.unlockRequirement.type === 'stars_total') {
    return data.totalStars >= zone.unlockRequirement.value
  }

  return false
}

export function getZoneStars(zoneId: ZoneId): number {
  const data = loadKingdomData()
  const zoneGames = ALL_GAMES.filter(g => g.zoneId === zoneId)
  return zoneGames.reduce((sum, game) => {
    const progress = data.games[game.id]
    return sum + (progress?.bestStars || 0)
  }, 0)
}

export function getZoneMaxStars(zoneId: ZoneId): number {
  const zoneGames = ALL_GAMES.filter(g => g.zoneId === zoneId)
  return zoneGames.length * 3  // 3 stars per game
}

// ========== Reset Operations ==========

export function resetKingdomData(): void {
  const defaultData = createDefaultSaveData()
  saveKingdomData(defaultData)
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(LEGACY_STORAGE_KEY)
}
