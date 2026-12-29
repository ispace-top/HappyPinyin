import { ref } from 'vue'
import { speechService, type SpeechOptions } from '@/services/speechService'
import * as pinyinAudio from '@/services/pinyinAudio'

// Track which specific text or sequence is currently being spoken
const speakingText = ref<string | null>(null)
// Generic flag: true while any speech is active (for result card etc.)
const isSpeakingNow = ref(false)

// Every request gets a generation. Async audio results from older generations
// must not overwrite state or start TTS after the user has moved on.
let generation = 0

function resetSpeakingState(): void {
  speakingText.value = null
  isSpeakingNow.value = false
}

export function useSpeech() {
  const isSupported = speechService.isSupported()

  function speak(text: string, options?: SpeechOptions): void {
    const current = ++generation
    speechService.stop()
    pinyinAudio.stop()
    if (!isSupported) {
      resetSpeakingState()
      return
    }
    speakingText.value = text
    isSpeakingNow.value = true
    const unsub = speechService.onEnd(() => {
      unsub()
      if (current !== generation) return
      resetSpeakingState()
    })
    speechService.speak(text, options)
  }

  function speakSequence(texts: string[], options?: SpeechOptions): void {
    const current = ++generation
    speechService.stop()
    pinyinAudio.stop()
    if (!isSupported || texts.length === 0) {
      resetSpeakingState()
      return
    }
    speakingText.value = texts[0] ?? null
    isSpeakingNow.value = true
    let completed = 0
    texts.forEach((text) => {
      const unsub = speechService.onEnd(() => {
        unsub()
        if (current !== generation) return
        completed++
        if (completed >= texts.length) resetSpeakingState()
      })
      speechService.speak(text, options)
    })
  }

  function stop(): void {
    generation++
    speechService.stop()
    pinyinAudio.stop()
    resetSpeakingState()
  }

  function playAudioThenSpeak(audioPath: string, texts: string[], options?: SpeechOptions): void {
    const current = ++generation
    speechService.stop()
    pinyinAudio.stop()
    speakingText.value = audioPath
    isSpeakingNow.value = true

    void pinyinAudio.play(audioPath).then((result) => {
      if (current !== generation || result === 'cancelled') return
      // If the local clip failed, the same texts also serve as the TTS fallback.
      if (texts.length === 0) {
        resetSpeakingState()
        return
      }
      speakSequence(texts, options)
    })
  }

  async function playAudioSequence(
    audioPaths: string[],
    texts: string[],
    options?: SpeechOptions
  ): Promise<void> {
    const current = ++generation
    speechService.stop()
    pinyinAudio.stop()

    if (audioPaths.length === 0) {
      if (texts.length === 0) {
        resetSpeakingState()
        return
      }
      speakSequence(texts, options)
      return
    }

    isSpeakingNow.value = true
    let failed = false
    for (const audioPath of audioPaths) {
      speakingText.value = audioPath
      const result = await pinyinAudio.play(audioPath)
      if (current !== generation || result === 'cancelled') return
      if (result === 'failed') {
        failed = true
        break
      }
    }
    if (current !== generation) return

    // All clips played: do not read the same content again with TTS. The
    // fallback texts are only for missing/unplayable local files.
    if (!failed) {
      resetSpeakingState()
      return
    }
    if (texts.length > 0) {
      speakSequence(texts, options)
      return
    }
    resetSpeakingState()
  }

  function playAudio(audioPath: string, fallbackText?: string, options?: SpeechOptions): void {
    const current = ++generation
    speechService.stop()
    pinyinAudio.stop()
    speakingText.value = audioPath
    isSpeakingNow.value = true

    void pinyinAudio.play(audioPath).then((result) => {
      if (current !== generation || result === 'cancelled') return
      if (result === 'failed' && fallbackText) {
        speak(fallbackText, options)
        return
      }
      resetSpeakingState()
    })
  }

  // With text: per-instance match; without: generic "anything speaking?"
  function isSpeaking(text?: string): boolean {
    if (text !== undefined) return speakingText.value === text
    return isSpeakingNow.value
  }

  return { speak, speakSequence, playAudio, playAudioThenSpeak, playAudioSequence, stop, isSpeaking, isSupported }
}
