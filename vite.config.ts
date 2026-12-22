import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: funciona na raiz (Vercel) e em subpasta (GitHub Pages).
  base: './',
  // Nomes fixos: o GitHub Pages deixa o navegador guardar o index.html por 10 minutos.
  // Com hash no nome, a página guardada pediria arquivos já apagados e ficaria em branco.
  build: {
    rolldownOptions: {
      output: { entryFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' },
    },
  },
  // Expõe na rede local, para abrir no celular pelo mesmo Wi-Fi.
  server: { host: true },
})
