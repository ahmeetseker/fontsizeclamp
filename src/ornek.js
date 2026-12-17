import { OLCEK } from './olcek.js'

// Yalnız karşılaştırma için: "sabit" modda 1920'nin değerleri her ekranda aynen kullanılır.
const kurallar = Object.entries(OLCEK).map(([rol, { px, satir }]) => {
  const secici = rol === 'govde' ? ':root[data-yazi=sabit] body' : `:root[data-yazi=sabit] .t-${rol}`
  return `${secici}{font-size:${px[1]}px;line-height:${satir}}`
})
// .buton boyutunu t-buton'dan @apply ile alır, sınıf adı farklıdır.
kurallar.push(`:root[data-yazi=sabit] .buton{font-size:${OLCEK.buton.px[1]}px}`)
document.head.append(Object.assign(document.createElement('style'), { textContent: kurallar.join('') }))
