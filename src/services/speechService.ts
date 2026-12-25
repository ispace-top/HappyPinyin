export interface SpeechOptions {
  rate?: number
  pitch?: number
  volume?: number
  lang?: string
}

class SpeechService {
  private synth: SpeechSynthesis | null
  private voice: SpeechSynthesisVoice | null
  private speaking = false
  private queue: Array<{ text: string; options: SpeechOptions }> = []
  private session = 0

  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    this.voice = null
    if (this.synth) {
      this.synth.onvoiceschanged = () => this.selectVoice()
      setTimeout(() => this.selectVoice(), 200)
    }
  }

  private selectVoice(): void {
    if (!this.synth) return
    const voices = this.synth.getVoices()
    this.voice =
      voices.find(v => v.lang === 'zh-CN' && v.localService) ??
      voices.find(v => v.lang === 'zh-CN') ??
      voices.find(v => v.lang.startsWith('zh')) ??
      voices[0] ??
      null
  }

  isSupported(): boolean {
    return this.synth !== null
  }

  private onEndCallbacks: Array<() => void> = []

  onEnd(cb: () => void): () => void {
    this.onEndCallbacks.push(cb)
    return () => {
      this.onEndCallbacks = this.onEndCallbacks.filter(c => c !== cb)
    }
  }

  speak(text: string, options?: SpeechOptions): void {
    if (!this.synth) return
    if (this.speaking) {
      this.queue.push({ text, options: options ?? {} })
      return
    }
    this.speakNow(text, options)
  }

  private speakNow(text: string, options?: SpeechOptions): void {
    if (!this.synth) return
    const utterance = new SpeechSynthesisUtterance(text)
    const session = this.session
    utterance.voice = this.voice
    utterance.rate = options?.rate ?? 0.7
    utterance.pitch = options?.pitch ?? 1.0
    utterance.volume = options?.volume ?? 1.0
    utterance.lang = options?.lang ?? 'zh-CN'

    utterance.onend = () => {
      // A cancelled utterance can still report `end`/`error` asynchronously.
      // It must not change the state of a newer utterance.
      if (session !== this.session) return
      this.speaking = false
      this.processQueue()
      this.notifyIfIdle()
    }
    utterance.onerror = (event) => {
      if (session !== this.session) return
      if (event.error !== 'interrupted') {
        console.warn('SpeechSynthesis error:', event.error)
      }
      this.speaking = false
      this.processQueue()
      this.notifyIfIdle()
    }

    this.speaking = true
    this.synth.speak(utterance)
  }

  private processQueue(): void {
    const next = this.queue.shift()
    if (next) this.speakNow(next.text, next.options)
  }

  private notifyIfIdle(): void {
    if (this.queue.length === 0 && !this.speaking) {
      const callbacks = this.onEndCallbacks
      this.onEndCallbacks = []
      callbacks.forEach(cb => cb())
    }
  }

  stop(): void {
    this.session++
    if (this.synth) {
      this.synth.cancel()
    }
    this.speaking = false
    this.queue = []
    this.onEndCallbacks = []
  }
}

export const speechService = new SpeechService()
