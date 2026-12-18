import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Mantiene lucide-react en un solo archivo en desarrollo.
  optimizeDeps: { exclude: ['lucide-react/dynamic'] },
  server: {
    port: 5010,
  },
})
