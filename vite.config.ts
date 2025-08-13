import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración para que Vite funcione con tu IP en la red local
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Escucha en todas las interfaces (incluye tu IP)
    hmr: {
      protocol: 'ws',
      host: '192.168.0.4', // IP local de tu notebook
      port: 5176            // Puerto HMR (el que estaba fallando)
    }
  }
})