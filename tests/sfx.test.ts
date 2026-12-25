import { afterEach, describe, expect, it, vi } from 'vitest'
import { sfxManager } from '@/utils/sfxManager'

const sourceStart = vi.fn()

class FakeAudioContext {
  state = 'running'
  sampleRate = 8000
  destination = {}
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) }
  }
  createBufferSource() {
    return { buffer: null, connect: vi.fn(), start: sourceStart }
  }
  createGain() {
    return { gain: { value: 0 }, connect: vi.fn() }
  }
  resume() { return Promise.resolve() }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('game sounds', () => {
  it('loads its buffers on the first play and actually starts a source', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    sfxManager.play('pop-correct')
    await Promise.resolve()
    await Promise.resolve()
    expect(sourceStart).toHaveBeenCalled()
  })
})
