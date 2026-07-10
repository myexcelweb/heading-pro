import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false
  },
  // Disable service worker/precache
  base: './',
  // Clear cache
  server: {
    headers: {
      'Cache-Control': 'no-store',
    }
  }
})