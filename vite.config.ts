import { nordPreprocessor } from '@grainular/preprocessor/vite'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [nordPreprocessor()] })
