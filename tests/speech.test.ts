import { beforeEach, describe, expect, it, vi } from 'vitest'

const audio = vi.hoisted(() => ({
  play: vi.fn(),
  stop: vi.fn(),
}))

vi.mock('@/services/pinyinAudio', () => ({
  play: audio.play,
  stop: audio.stop,
}))

import { useSpeech } from '@/composables/useSpeech'
import { speechService } from '@/services/speechService'

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(speechService, 'isSupported').mockReturnValue(true)
  vi.spyOn(speechService, 'speak').mockImplementation(() => {})
  vi.spyOn(speechService, 'stop').mockImplementation(() => {})
})

describe('speech fallback', () => {
  it('speaks the mnemonic with TTS when the local clip fails', async () => {
    audio.play.mockResolvedValue('failed')
    const speech = useSpeech()
    speech.playAudioThenSpeak('/audio/initials/b.mp3', ['听广播的播'], { rate: 0.6 })
    await Promise.resolve()
    await Promise.resolve()
    expect(speechService.speak).toHaveBeenCalledWith('听广播的播', { rate: 0.6 })
  })
})
