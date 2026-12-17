import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import { OLCEK } from './src/olcek.js'
import { ROLLER } from './src/roller.js'

// CSS'teki "@olcek;" satırını rol sınıflarına çevirir. Ürettiği her kural fluid-tailwind sınıfı kullanır:
//   .t-h1 { @apply ~dar/genis:~text-rahat-h1-dar/rahat-h1-genis genis:~genis/dev:~text-rahat-h1-genis/rahat-h1-dev }
function olcekCss() {
  let css = ''
  for (const tv of [false, true]) for (const yogunluk of ['rahat', 'yogun']) for (const adim of Object.keys(OLCEK)) {
    const roller = ROLLER.filter((r) => r[2] === adim).map((r) => `.t-${r[0]}`)
    const kok = `${tv ? '[data-ekran=tv]' : ''}${yogunluk === 'yogun' ? '[data-yogunluk=yogun]' : ''}`
    const ad = `${tv ? 'tv-' : ''}${yogunluk}-${adim}`
    const bas = tv ? 'tv' : 'dar'
    css += `${roller.map((r) => (kok ? `${kok} ${r}` : r)).join(',')}{@apply ~${bas}/genis:~text-${ad}-${bas}/${ad}-genis genis:~genis/dev:~text-${ad}-genis/${ad}-dev}\n`
  }
  for (const [id, , em] of ROLLER) if (typeof em === 'number' && em !== 1) css += `.t-${id}{font-size:max(${em}em,.75rem)}\n`
  return css
}
const olcek = { postcssPlugin: 'olcek', Once: (kok, { parse }) => kok.walkAtRules('olcek', (r) => r.replaceWith(parse(olcekCss(), { from: r.source?.input.file }))) }

export default { plugins: [olcek, tailwindcss, autoprefixer] }
