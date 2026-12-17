import fluidPaket, { extract } from 'fluid-tailwind'
import { EKRAN, EKRAN_TV, OLCEK, pxler, rem } from './src/olcek.js'

// Paket CommonJS: Node ESM'de asıl eklenti .default altında kalır. Bu satır olmazsa eklenti sessizce çalışmaz.
const fluid = fluidPaket.default ?? fluidPaket

// Her basamak üç adla çıkar: rahat-h1-dar, rahat-h1-genis, rahat-h1-dev. TV için: tv-rahat-h1-tv ...
const fontSize = {}
for (const [adim, { satir }] of Object.entries(OLCEK)) for (const yogunluk of ['rahat', 'yogun']) for (const tv of [false, true])
  Object.keys(tv ? EKRAN_TV : EKRAN).forEach((e, i) => {
    const px = pxler(adim, { yogunluk, tv })[i]
    fontSize[`${tv ? 'tv-' : ''}${yogunluk}-${adim}-${e}`] = [rem(px), { lineHeight: rem(px * satir) }]
  })

/** @type {import('tailwindcss').Config} */
export default {
  content: { files: ['./*.html', './ornek/*.html', './src/**/*.{js,html}'], extract },
  theme: {
    screens: { dar: rem(EKRAN.dar), orta: '56rem', tv: rem(EKRAN_TV.tv), genis: rem(EKRAN.genis), qhd: rem(EKRAN.qhd), dev: rem(EKRAN.dev) },
    fontSize,
    fontFamily: {
      sans: ['"Atkinson Hyperlegible Next Variable"', 'system-ui', 'sans-serif'],
      mono: ['"Atkinson Hyperlegible Mono Variable"', 'ui-monospace', 'monospace'],
    },
    colors: {
      transparent: 'transparent', current: 'currentColor',
      zemin: 'var(--zemin)', yuzey: 'var(--yuzey)', metin: 'var(--metin)',
      ikincil: 'var(--ikincil)', vurgu: 'var(--vurgu)', cizgi: 'var(--cizgi)',
    },
  },
  plugins: [fluid],
}
