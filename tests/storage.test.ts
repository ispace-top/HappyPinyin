import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ALL_GAMES } from '@/data/games'
import { ALL_ACHIEVEMENTS } from '@/data/achievements'
import { ALL_STICKERS, getStickerForGame, getStickersByZone } from '@/data/stickers'
import { getTotalBestScore, getZoneStars, loadKingdomData, updateGameProgress } from '@/utils/kingdomStorage'

class MemoryStorage implements Storage {
  private items = new Map<string, string>()
  get length() { return this.items.size }
  clear() { this.items.clear() }
  getItem(key: string) { return this.items.get(key) ?? null }
  key(index: number) { return [...this.items.keys()][index] ?? null }
  removeItem(key: string) { this.items.delete(key) }
  setItem(key: string, value: string) { this.items.set(key, String(value)) }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage())
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('v1 save migration', () => {
  it('reads the real v1 field names and keeps mapped progress', () => {
    localStorage.setItem('happypinyin_game_data', JSON.stringify({
      version: 1,
      levels: {
        1: { highScore: 128, bestStars: 3, attempts: 10, stickerCollected: true, stickerGrade: 'gold' },
        2: { highScore: 70, bestStars: 2, attempts: 3, stickerCollected: true, stickerGrade: 'silver' },
      },
      stickers: ['level-1'],
      achievements: ['beginner_master'],
      lastPlayedAt: '2026-01-01T00:00:00.000Z',
      totalGamesPlayed: 13,
    }))

    const data = loadKingdomData()
    expect(data.games['bubble-1']?.bestStars).toBe(3)
    expect(data.games['bubble-2']?.bestStars).toBe(2)
    expect(data.totalStars).toBe(5)
    expect(data.unlockedStickers).toEqual(expect.arrayContaining(['sticker-bubble-1', 'sticker-bubble-2']))
    expect(data.unlockedAchievements).toContain('beginner_master')
    expect(data.totalGamesPlayed).toBe(13)
    expect(JSON.parse(localStorage.getItem('happypinyin_kingdom_data')!).version).toBe(2)
  })
})

describe('normalizing saved data', () => {
  it('does not crash on an incomplete v2 object', () => {
    localStorage.setItem('happypinyin_kingdom_data', JSON.stringify({ version: 2 }))
    const data = loadKingdomData()
    expect(data.games['forest-init-1']?.bestStars).toBe(0)
    expect(data.totalStars).toBe(0)
    expect(() => getZoneStars('forest')).not.toThrow()
  })

  it('repairs missing game fields and recomputes stars from bestStars', () => {
    localStorage.setItem('happypinyin_kingdom_data', JSON.stringify({
      version: 2,
      games: { 'forest-init-1': { bestStars: 2 }, 'bubble-1': { bestStars: 999 } },
      totalStars: 123,
    }))
    const data = loadKingdomData()
    expect(data.games['forest-init-1']?.bestStars).toBe(2)
    expect(data.games['bubble-1']?.bestStars).toBe(3)
    expect(data.totalStars).toBe(5)
  })
})

describe('sticker mapping', () => {
  it('maps every game to one unique sticker by its real level', () => {
    const ids = ALL_GAMES.map(game => getStickerForGame(game.id)?.id)
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(ALL_GAMES.length)
    expect(ALL_STICKERS).toHaveLength(ALL_GAMES.length)
    expect(getStickerForGame('forest-fin-1')?.id).toBe('sticker-forest-4')
  })

  it('keeps sticker achievements in sync with the sticker definitions', () => {
    const typing = ALL_ACHIEVEMENTS.find(item => item.id === 'typing-stickers')!
    const bubble = ALL_ACHIEVEMENTS.find(item => item.id === 'bubble-stickers')!
    expect(typing.condition).toMatchObject({ type: 'zone_stickers', count: getStickersByZone('typing').length })
    expect(bubble.condition).toMatchObject({ type: 'zone_stickers', count: getStickersByZone('bubble').length })
  })
})

describe('global score summary', () => {
  it('sums only each game best score, not every retry', () => {
    updateGameProgress('forest-init-1', 80, 2, 'silver')
    updateGameProgress('forest-init-1', 70, 1, 'bronze')
    updateGameProgress('bubble-1', 120, 3, 'gold')
    expect(getTotalBestScore()).toBe(200)
  })
})
