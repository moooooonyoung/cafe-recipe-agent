import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Vercel은 도메인 루트에 배포한다
  base: '/',
  plugins: [react()],
})
