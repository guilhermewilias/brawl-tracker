import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Põe ?v=<momento da montagem> no JS e no CSS: recarregar a página sempre traz o código novo. */
const versao: Plugin = {
  name: 'versao',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace(/(assets\/index\.(?:js|css))/g, `$1?v=${Date.now()}`),
  },
}

export default defineConfig({
  plugins: [react(), versao],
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
