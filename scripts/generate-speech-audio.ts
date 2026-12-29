/**
 * Regenerate the bundled Mandarin speech clips used by HappyPinyin.
 *
 * The web/PWA and the Capacitor apps must not depend on browser TTS: many
 * Android/HarmonyOS devices ship no zh-CN speech engine, which made character
 * and word pronunciation silent while the local pinyin clips still worked.
 *
 * Run on macOS (uses the built-in Tingting voice):
 *   npx vite-node scripts/generate-speech-audio.ts
 *   npx vite-node scripts/generate-speech-audio.ts --force
 *
 * Requires `say` and `ffmpeg` on PATH. The generated MP3 files are committed,
 * so a normal build does not need this script.
 */
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, statSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { initials } from '@/data/initials'
import { singleFinals, compoundFinals } from '@/data/finals'
import { wholeSyllables } from '@/data/wholeSyllables'
import { descriptionToSpeech } from '@/utils/pinyinFilter'
import {
  getDescriptionAudioPath,
  getToneNameAudioPath,
} from '@/services/pinyinAudio'
import { getSyllableSpeechEntries } from '@/utils/syllableChars'

const execFileAsync = promisify(execFile)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const publicRoot = join(root, 'public')
const force = process.argv.includes('--force')
const VOICE = 'Tingting'
const RATE = '160'

interface Clip {
  path: string
  text: string
  label: string
}

function buildClips(): Clip[] {
  const clips: Clip[] = []

  for (const entry of getSyllableSpeechEntries()) {
    clips.push({ path: entry.path, text: entry.text, label: `syllable ${entry.syllable}` })
  }

  const elements = [...initials, ...singleFinals, ...compoundFinals, ...wholeSyllables]
  for (const element of elements) {
    if (!element.description) continue
    let description = element.description
    if (element.subCategory === 'compound') {
      description = `${description} ${element.text} ${element.text}`
    }
    const path = getDescriptionAudioPath(element.category, element.text)
    if (!path) continue
    clips.push({ path, text: descriptionToSpeech(description), label: `description ${element.id}` })
  }

  const toneNames: Record<number, string> = { 1: '一声', 2: '二声', 3: '三声', 4: '四声' }
  for (const tone of [1, 2, 3, 4]) {
    const path = getToneNameAudioPath(tone)
    if (path) clips.push({ path, text: toneNames[tone]!, label: `tone ${tone}` })
  }

  return clips
}

async function synthesize(clip: Clip, tmpDir: string, index: number): Promise<void> {
  const output = join(publicRoot, clip.path.replace(/^\//, ''))
  if (!force && existsSync(output)) return

  mkdirSync(dirname(output), { recursive: true })
  const aiff = join(tmpDir, `clip-${index}.aiff`)

  try {
    await execFileAsync('say', ['-v', VOICE, '-r', RATE, '-o', aiff, clip.text], { timeout: 60_000 })
    await execFileAsync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', aiff,
      '-ac', '1', '-ar', '22050', '-codec:a', 'libmp3lame', '-b:a', '48k',
      output,
    ], { timeout: 60_000 })
  } catch (error) {
    throw new Error(`Failed to generate ${clip.label} (${clip.path}): ${String(error)}`)
  }
}

async function main(): Promise<void> {
  const clips = buildClips()
  const uniquePaths = new Set(clips.map(clip => clip.path))
  if (uniquePaths.size !== clips.length) throw new Error('Duplicate audio output path')
  const invalidSlug = clips.find(clip => !/^\/audio\/[a-z0-9-/]+\.mp3$/.test(clip.path))
  if (invalidSlug) throw new Error(`Non-ASCII or unsupported audio path: ${invalidSlug.path}`)

  const tmpDir = mkdtempSync(join(tmpdir(), 'happy-pinyin-speech-'))
  try {
    const workers = 4
    let next = 0
    let completed = 0
    await Promise.all(Array.from({ length: workers }, async () => {
      for (;;) {
        const index = next++
        const clip = clips[index]
        if (!clip) return
        await synthesize(clip, tmpDir, index)
        completed++
        if (completed % 50 === 0 || completed === clips.length) {
          console.log(`Generated ${completed}/${clips.length}`)
        }
      }
    }))
  } finally {
    rmSync(tmpDir, { recursive: true, force: true })
  }

  let bytes = 0
  for (const path of uniquePaths) {
    bytes += statSync(join(publicRoot, path.replace(/^\//, ''))).size
  }
  console.log(`Done: ${clips.length} clips, ${(bytes / 1024 / 1024).toFixed(2)} MB in public/audio`)
}

await main()
