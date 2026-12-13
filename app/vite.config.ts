import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Puertos propios de Sunburn State: dev 5210, preview 5211 (5173/5180/5190/5191/5200 ocupados)
export default defineConfig({
  // GitHub Pages sirve el sitio en /<repo>/: el workflow pasa VITE_BASE; en local queda '/'
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5210, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5211, strictPort: true, host: '127.0.0.1' },
})
