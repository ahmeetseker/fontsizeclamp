import fluidPaket, { extract } from 'fluid-tailwind'
import { EKRAN, OLCEK, rem } from './src/olcek.js'

// Paket CommonJS: Node ESM'de asıl eklenti .default altında kalır. Bu satır olmazsa eklenti sessizce çalışmaz.
const fluid = fluidPaket.default ?? fluidPaket

// Her rol üç adla çıkar: h1-dar, h1-genis, h1-dev
const fontSize = {}
for (const [rol, { px, satir }] of Object.entries(OLCEK))
  Object.keys(EKRAN).forEach((e, i) => {
    fontSize[`${rol}-${e}`] = [rem(px[i]), { lineHeight: rem(px[i] * satir) }]
  })

/** @type {import('tailwindcss').Config} */
export default {
  content: { files: ['./*.html', './src/**/*.js'], extract },
  theme: {
    screens: { dar: rem(EKRAN.dar), orta: '56rem', genis: rem(EKRAN.genis), dev: rem(EKRAN.dev) },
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
