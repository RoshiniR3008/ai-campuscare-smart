import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base path ('./') ensures static assets resolve properly on any GitHub Pages subpath.
export default defineConfig({
  plugins: [react()],
  base: '/ai-campuscare-smart/',
})
