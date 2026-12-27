import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8')) as {
  name: string
  display: string
  start_url: string
  theme_color: string
  icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>
}

describe('PWA install support', () => {
  it('provides an installable standalone manifest', () => {
    expect(manifest.name).toContain('快乐拼音')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/#/')
    expect(manifest.theme_color).toBeTruthy()
  })

  it('lists real PNG icons at their declared sizes', () => {
    expect(manifest.icons.map(icon => icon.sizes)).toContain('192x192')
    expect(manifest.icons.map(icon => icon.sizes)).toContain('512x512')
    expect(manifest.icons.some(icon => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png')
      const path = join(root, 'public', icon.src)
      expect(existsSync(path), path).toBe(true)
      const signature = readFileSync(path).subarray(0, 4).toString('hex')
      expect(signature, path).toBe('89504e47')
    }
  })

  it('ships a service worker and links the manifest from the app shell', () => {
    const sw = readFileSync(join(root, 'public/sw.js'), 'utf8')
    expect(sw).toContain("addEventListener('install'")
    expect(sw).toContain("addEventListener('fetch'")
    const html = readFileSync(join(root, 'index.html'), 'utf8')
    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"')
    expect(html).toContain('viewport-fit=cover')
  })
})
