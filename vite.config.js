import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the game works from any folder (e.g. /demos/szachy/).
  base: './',
  build: {
    // Keep fonts as real files instead of data: URLs (some sites block data: fonts).
    assetsInlineLimit: 0,
  },
})
