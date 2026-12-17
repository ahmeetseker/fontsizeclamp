import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { EKRAN, EKRAN_TV, OLCEK } from './src/olcek.js'
import { ROLLER } from './src/roller.js'

// CSS'teki "@olcek;" satırını rol sınıflarına çevirir. Ürettiği her kural fluid-tailwind sınıfı kullanır:
//   .t-h1 { @apply ~dar/genis:~text-rahat-h1-dar/rahat-h1-genis genis:~genis/qhd:~text-rahat-h1-genis/rahat-h1-qhd ... }
function olcekCss() {
  let css = ''
  for (const tv of [false, true]) for (const yogunluk of ['rahat', 'yogun']) for (const adim of Object.keys(OLCEK)) {
    const roller = ROLLER.filter((r) => r[2] === adim).map((r) => `.t-${r[0]}`)
    const kok = `${tv ? '[data-ekran=tv]' : ''}${yogunluk === 'yogun' ? '[data-yogunluk=yogun]' : ''}`
    const ad = `${tv ? 'tv-' : ''}${yogunluk}-${adim}`
    const nokta = Object.keys(tv ? EKRAN_TV : EKRAN)
    const siniflar = nokta.slice(1).map((son, i) => `${i ? `${nokta[i]}:` : ''}~${nokta[i]}/${son}:~text-${ad}-${nokta[i]}/${ad}-${son}`)
    css += `${roller.map((r) => (kok ? `${kok} ${r}` : r)).join(',')}{@apply ${siniflar.join(' ')}}\n`
  }
  for (const [id, , em] of ROLLER) if (typeof em === 'number' && em !== 1) css += `.t-${id}{font-size:max(${em}em,.75rem)}\n`
  return css
}
const olcek = { postcssPlugin: 'olcek', Once: (kok, { parse }) => kok.walkAtRules('olcek', (r) => r.replaceWith(parse(olcekCss(), { from: r.source?.input.file }))) }
// Rol sınıflarının clamp() sonucu --goz ile çarpılır (src/goz.js): font-size: calc(clamp(...) * var(--goz, 1))
const goz = { postcssPlugin: 'goz', OnceExit: (kok) => kok.walkDecls(/^(font-size|line-height)$/, (d) => {
  if (d.parent.selector?.includes('.t-') && d.value.startsWith('clamp(')) d.value = `calc(${d.value.replace(/\/\*.*?\*\//g, '').trim()} * var(--goz, 1))`
}) }

export default { plugins: [olcek, tailwindcss, goz, autoprefixer] }
