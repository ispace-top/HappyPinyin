let currentAudio: HTMLAudioElement | null = null
const onEndCallbacks: Array<() => void> = []
let currentPlaybackId = 0
let cancelCurrent: (() => void) | null = null

export type AudioPlaybackResult = 'ended' | 'failed' | 'cancelled'

export function play(path: string): Promise<AudioPlaybackResult> {
  stop()
  const playbackId = ++currentPlaybackId
  return new Promise((resolve) => {
    const audio = new Audio(path)
    currentAudio = audio
    let settled = false
    const finish = (result: AudioPlaybackResult) => {
      if (settled) return
      settled = true
      if (currentAudio === audio) currentAudio = null
      if (currentPlaybackId === playbackId) cancelCurrent = null
      resolve(result)
      if (result === 'ended') {
        onEndCallbacks.forEach(cb => cb())
      }
    }
    cancelCurrent = () => finish('cancelled')

    audio.onended = () => finish('ended')
    audio.onerror = () => finish('failed')

    audio.play().catch(() => {
      finish('failed')
    })
  })
}

export function stop(): void {
  const cancel = cancelCurrent
  cancelCurrent = null
  currentPlaybackId++
  if (currentAudio) {
    currentAudio.onended = null
    currentAudio.onerror = null
    currentAudio.pause()
    currentAudio = null
  }
  cancel?.()
}

export function onEnd(cb: () => void): () => void {
  onEndCallbacks.push(cb)
  return () => {
    const idx = onEndCallbacks.indexOf(cb)
    if (idx >= 0) onEndCallbacks.splice(idx, 1)
  }
}

const FINAL_FILE_NAMES: Record<string, string> = { 'ü': 'v', 'üe': 've', 'ün': 'vn' }

export function getAudioPath(category: 'initial' | 'final' | 'wholeSyllable', text: string): string | null {
  if (category === 'initial') {
    return `/audio/initials/${text}.mp3`
  }
  if (category === 'final') {
    const mapping: Record<string, string> = FINAL_FILE_NAMES
    const mapped = mapping[text] ?? text
    return `/audio/finals/${mapped}.mp3`
  }
  if (category === 'wholeSyllable') {
    return `/audio/whole-syllables/${text}1.mp3`
  }
  return null
}

/**
 * Bundled mnemonic clip for a 读一读 card, so card clicks do not depend on
 * browser speech synthesis (many Android/HarmonyOS builds ship no zh-CN voice).
 */
export function getDescriptionAudioPath(
  category: 'initial' | 'final' | 'wholeSyllable',
  text: string
): string | null {
  if (category === 'initial') return `/audio/descriptions/initial-${text}.mp3`
  if (category === 'final') return `/audio/descriptions/final-${FINAL_FILE_NAMES[text] ?? text}.mp3`
  if (category === 'wholeSyllable') return `/audio/descriptions/whole-${text}.mp3`
  return null
}

export function getToneNameAudioPath(tone: number): string | null {
  if (tone < 1 || tone > 4) return null
  return `/audio/tones/tone-${tone}.mp3`
}
