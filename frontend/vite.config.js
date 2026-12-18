import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dev proxy is the single integration seam for the future FastAPI service.
// FastAPI runs on :8000, the SPA on :5173, and every /api/* call is forwarded
// server-side. That is also why no Blynk token ever reaches the browser:
// the FastAPI layer owns the credential and proxies device calls.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY ?? 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
