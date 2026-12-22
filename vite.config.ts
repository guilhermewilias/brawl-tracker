import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: funciona na raiz (Vercel) e em subpasta (GitHub Pages).
  base: './',
  // Expõe na rede local, para abrir no celular pelo mesmo Wi-Fi.
  server: { host: true },
})
