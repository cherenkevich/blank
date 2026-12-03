import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    reportCompressedSize: false,
    copyPublicDir: process.env.BLANK_STAGE_FRONTEND_PUBLIC !== '1',
  },
})
