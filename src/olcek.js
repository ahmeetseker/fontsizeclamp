// Tek kaynak: Tailwind ayarı, üretilen CSS, sayfadaki hesaplar ve testler bu dosyayı okur.
// Değerler px yazılır, CSS'e rem olarak çıkar (1rem = 16px).

/** Ölçeklerin karar noktaları (sayfa genişliği, CSS px). Her iki nokta arası ayrı bir clamp() olur. */
export const EKRAN = { dar: 320, genis: 1920, qhd: 2560, dev: 3840 }
export const EKRAN_TV = { tv: 960, genis: 1920, dev: 3840 }

/** Basamaklar: px = [320, 1920, 2560, 3840 genişlikte]. rahat: HTML, Marketing, E-ticaret. yogun: SaaS, BI, AI. */
export const OLCEK = {
  vitrin: { satir: 1.08, rahat: [40, 66, 72, 116], yogun: [32, 44, 50, 76], tv: { rahat: 130, yogun: 104 } },
  h1: { satir: 1.1, rahat: [36, 60, 65, 104], yogun: [28, 38, 43, 66], tv: { rahat: 110, yogun: 88 } },
  h2: { satir: 1.15, rahat: [28, 44, 49, 76], yogun: [24, 31, 35, 54], tv: { rahat: 84, yogun: 70 } },
  h3: { satir: 1.25, rahat: [24, 34, 40, 59], yogun: [21, 26, 30, 45], tv: { rahat: 66, yogun: 58 } },
  h4: { satir: 1.3, rahat: [21, 28, 33, 50], yogun: [19, 23, 27, 40], tv: { rahat: 56, yogun: 52 } },
  h5: { satir: 1.35, rahat: [19, 24, 29, 44], yogun: [18, 21, 25, 37], tv: { rahat: 50, yogun: 48 } },
  h6: { satir: 1.4, rahat: [17, 21, 26, 39], yogun: [17, 19, 22, 34], tv: { rahat: 47, yogun: 45 } },
  rakam: { satir: 1.2, rahat: [28, 40, 46, 70], yogun: [28, 36, 42, 64], tv: { rahat: 96, yogun: 104 } },
  giris: { satir: 1.5, rahat: [18, 24, 28, 43], yogun: [18, 21, 25, 37], tv: { rahat: 52, yogun: 48 } },
  uzun: { satir: 1.65, rahat: [18, 22, 26, 39], yogun: [18, 20, 23, 35], tv: { rahat: 48, yogun: 46 } },
  govde: { satir: 1.6, rahat: [16, 20, 24, 36], yogun: [16, 18, 21, 32], tv: { rahat: 44, yogun: 42 } },
  arayuz: { satir: 1.45, rahat: [16, 19, 23, 34], yogun: [16, 17, 20, 30], tv: { rahat: 42, yogun: 40 } },
  kucuk: { satir: 1.5, rahat: [14, 16, 19, 29], yogun: [14, 15, 17, 26], tv: { rahat: 36, yogun: 34 } },
}

/** TV uzaktan izlenir: yazı, monitördekinden küçük görünmeyecek kadar büyük seçildi (gövde 44 px).
 *  tv değeri 1920 genişlik içindir. 960 bildiren TV'de piksel iki kat iridir, bu yüzden sayı küçülür. */
const tvPx = (t) => [Number((t / 1.8).toFixed(1)), t, Math.round(t * 1.35)] // ör. 42 → [23.3, 42, 57]
export const pxler = (adim, { yogunluk = 'rahat', tv = false } = {}) => tv ? tvPx(OLCEK[adim].tv[yogunluk]) : OLCEK[adim][yogunluk]

const yuvarla = (n, b = 4) => Number(n.toFixed(b))
export const rem = (px) => `${yuvarla(px / 16)}rem`

/** Genişliğin düştüğü aşamanın clamp değerleri. */
export function asama(adim, genislik, secenek = {}) {
  const px = pxler(adim, secenek)
  const w = Object.values(secenek.tv ? EKRAN_TV : EKRAN)
  let i = w.length - 2
  while (i > 0 && genislik < w[i]) i--
  const egim = (px[i + 1] - px[i]) / (w[i + 1] - w[i])
  return { min: px[i], max: px[i + 1], egim, sabit: px[i] - egim * w[i] }
}

/** Tarayıcının clamp() ile yaptığı hesabın aynısı. */
export function boyut(adim, genislik, secenek) {
  const { min, max, egim, sabit } = asama(adim, genislik, secenek)
  return Math.min(max, Math.max(min, sabit + egim * genislik))
}

export function clampParcalari(adim, genislik, secenek) {
  const { min, max, egim, sabit } = asama(adim, genislik, secenek)
  return [rem(min), `${rem(sabit)} + ${yuvarla(egim * 100, 2)}vw`, rem(max)]
}

/** WCAG 1.4.4: yakınlaştırınca CSS genişliği küçülür. Ulaşılan en büyük kat en az 2 olmalı.
 *  2560 px'e kadar Safari'nin sınırı olan %300 ile hesaplanır. Daha geniş ekranda ve TV'de %500 (Chrome, Edge, Firefox):
 *  uzaktan bakılan bu ekranlarda yazının küçük kalmaması için bilinçli seçim. */
export function enDusukKat({ tv = false, bas, son, tavan }) {
  let en = Infinity
  for (const adim of Object.keys(OLCEK)) for (const yogunluk of ['rahat', 'yogun'])
    for (let w = bas; w <= son; w += 10)
      en = Math.min(en, (tavan * boyut(adim, w / tavan, { yogunluk, tv })) / boyut(adim, w, { yogunluk, tv }))
  return en
}
export const KAT = {
  normal: enDusukKat({ bas: EKRAN.dar, son: EKRAN.qhd, tavan: 3 }),
  genis: Math.min(enDusukKat({ bas: EKRAN.qhd, son: EKRAN.dev, tavan: 5 }), enDusukKat({ tv: true, bas: EKRAN_TV.tv, son: EKRAN.dev, tavan: 5 })),
}
