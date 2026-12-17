import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { URUNLER } from './src/roller.js'

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: ['index.html', ...URUNLER.map(([id]) => `ornek/${id}.html`)] } },
  // Bütün ürün sayfaları aynı etiket bölümünü kullanır.
  plugins: [{
    name: 'parca',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--etiketler-->', () => readFileSync('src/parca/etiketler.html', 'utf8')) },
  }],
})
