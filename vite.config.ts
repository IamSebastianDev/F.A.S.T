import { nordPreprocessor } from '@grainular/preprocessor/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [nordPreprocessor()],
  // Keep Tauri's output visible, and don't rebuild the page when the Rust side changes.
  clearScreen: false,
  server: { watch: { ignored: ['**/src-tauri/**'] } },
})
