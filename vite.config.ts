import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5000,
    // Evita CORS en dev: el navegador ve /api/v2 como same-origin, Vite lo reenvía al backend.
    proxy: {
      '/api/v2': 'http://localhost:5020',
    },
  },
})
