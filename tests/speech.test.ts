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

  it('plays the pronunciation and mnemonic clips in order without calling TTS', async () => {
    audio.play.mockResolvedValue('ended')
    const speech = useSpeech()
    await speech.playAudioSequence(
      ['/audio/initials/b.mp3', '/audio/descriptions/initial-b.mp3'],
      ['听广播的播'],
      { rate: 0.6 }
    )
    expect(audio.play).toHaveBeenNthCalledWith(1, '/audio/initials/b.mp3')
    expect(audio.play).toHaveBeenNthCalledWith(2, '/audio/descriptions/initial-b.mp3')
    expect(speechService.speak).not.toHaveBeenCalled()
  })

  it('falls back to reading the text when a bundled clip fails', async () => {
    audio.play.mockResolvedValue('failed')
    const speech = useSpeech()
    await speech.playAudioSequence(['/audio/syllables/ba1.mp3'], ['八，八个，八月'], { rate: 0.5 })
    expect(speechService.speak).toHaveBeenCalledWith('八，八个，八月', { rate: 0.5 })
  })

  it('plays a single local clip with TTS fallback only when it fails', async () => {
    audio.play.mockResolvedValue('ended')
    const speech = useSpeech()
    speech.playAudio('/audio/initials/b.mp3', '播', { rate: 0.6 })
    await Promise.resolve()
    await Promise.resolve()
    expect(audio.play).toHaveBeenCalledWith('/audio/initials/b.mp3')
    expect(speechService.speak).not.toHaveBeenCalled()
  })
})
