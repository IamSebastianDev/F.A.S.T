import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { nordPreprocessor } from '@grainular/preprocessor/vite'
import { defineConfig } from 'vite'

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

export default defineConfig({
  plugins: [nordPreprocessor()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit),
  },
  // Keep Tauri's output visible, and don't rebuild the page when the Rust side changes.
  clearScreen: false,
  server: { watch: { ignored: ['**/src-tauri/**'] } },
})
