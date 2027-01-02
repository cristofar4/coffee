import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths, so the build works at a domain root or inside a folder.
  base: './',
  plugins: [react()],
  build: { target: 'es2022', assetsInlineLimit: 2048, chunkSizeWarningLimit: 800 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
})
