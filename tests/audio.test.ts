import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { play, stop } from '@/services/pinyinAudio'

let lastReject: ((reason?: unknown) => void) | null = null
let pendingPlays: Array<() => void> = []

class FakeAudio {
  static latest: FakeAudio | null = null
  src: string
  onended: (() => void) | null = null
  onerror: (() => void) | null = null
  paused = false
  constructor(src: string) {
    this.src = src
    FakeAudio.latest = this
  }
  play() {
    if (mode === 'pending') {
      return new Promise<void>((resolve, reject) => {
        lastReject = reject
        pendingPlays.push(resolve)
      })
    }
    if (mode === 'fail') return Promise.reject(new Error('decode error'))
    return Promise.resolve()
  }
  pause() { this.paused = true }
}

let mode: 'pending' | 'fail' | 'ok' = 'pending'

beforeEach(() => {
  mode = 'pending'
  lastReject = null
  pendingPlays = []
  vi.stubGlobal('Audio', FakeAudio)
})

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

describe('pinyin audio requests', () => {
  it('resolves an older request as cancelled instead of letting it report failure', async () => {
    mode = 'pending'
    const first = play('/audio/initials/b.mp3')
    const second = play('/audio/initials/p.mp3')
    await expect(first).resolves.toBe('cancelled')

    mode = 'ok'
    FakeAudio.latest!.onended?.()
    await expect(second).resolves.toBe('ended')
  })

  it('reports a failed clip as failed so the caller can fall back to TTS', async () => {
    mode = 'fail'
    await expect(play('/audio/initials/b.mp3')).resolves.toBe('failed')
  })
})
