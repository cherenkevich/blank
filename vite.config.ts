import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { watchComponentApi } from './scripts/watch-component-api.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), watchComponentApi()],
  build: {
    reportCompressedSize: false,
    copyPublicDir: process.env.BLANK_STAGE_FRONTEND_PUBLIC !== '1',
  },
})
