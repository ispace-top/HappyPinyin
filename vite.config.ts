import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const packageJson = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as { version: string }

function listBuildFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return listBuildFiles(full)
    return ['/' + relative(join(__dirname, 'dist'), full).split(sep).join('/')]
  })
}

/**
 * Fill the service-worker precache list after the production build so the
 * first install can open every lazily loaded route while offline.
 */
function serviceWorkerPrecache(): Plugin {
  return {
    name: 'happy-pinyin-service-worker-precache',
    apply: 'build',
    closeBundle() {
      const files = listBuildFiles(join(__dirname, 'dist')).filter(file => file !== '/sw.js')
      const source = readFileSync(join(__dirname, 'public/sw.js'), 'utf-8')
        .replace('__SW_VERSION__', packageJson.version)
        .replace('/*__SW_PRECACHE__*/[]', JSON.stringify(files))
      writeFileSync(join(__dirname, 'dist/sw.js'), source)
    },
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [vue(), serviceWorkerPrecache()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
