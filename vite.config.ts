import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { nordPreprocessor } from '@grainular/preprocessor/vite'
import { defineConfig, type Plugin } from 'vite'
import { notices } from './scripts/notices.ts'

/** The version from package.json, the one place it is set. */
const version: string = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version

/** The commit this was built from, marked dirty when there were uncommitted changes. Outside git, unknown. */
const commit = (() => {
  try {
    const hash = execSync('git rev-parse --short HEAD').toString().trim()
    const dirty = execSync('git status --porcelain').toString().trim() !== ''
    return dirty ? `${hash}-dirty` : hash
  } catch {
    return 'unknown'
  }
})()

/** Credits and third-party licences travel with every build. */
const noticesFile = (): Plugin => ({
  name: 'fast-notices',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'THIRD-PARTY-NOTICES.txt', source: notices() })
  },
})

export default defineConfig({
  // Relative addresses, so the game runs from any folder: itch.io serves it from one deep inside its server.
  base: './',
  plugins: [nordPreprocessor(), noticesFile()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit),
  },
  // Keep Tauri's output visible, and don't rebuild the page when the Rust side changes.
  clearScreen: false,
  server: { watch: { ignored: ['**/src-tauri/**'] } },
})
