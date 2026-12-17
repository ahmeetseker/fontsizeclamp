// Tek kaynak: Tailwind ayarı, üretilen CSS, sayfadaki hesaplar ve testler bu dosyayı okur.
// Değerler px yazılır, CSS'e rem olarak çıkar (1rem = 16px).

/** Ölçeklerin karar noktaları (sayfa genişliği, CSS px). Her iki nokta arası ayrı bir clamp() olur. */
export const EKRAN = { dar: 320, genis: 1920, qhd: 2560, dev: 3840 }
export const EKRAN_TV = { tv: 960, genis: 1920, dev: 3840 }

/** Her adımın kararı EN BÜYÜK ekran (3840 px) içindir. Küçük ekranlar GOVDE ve FARK ile bundan aşağı türetilir.
 *  rahat: HTML, Marketing, E-ticaret. yogun: SaaS, BI, AI. tv: uzaktan izlenen televizyon. */
export const OLCEK = {
  vitrin: { satir: 1.08, rahat: 116, yogun: 76, tv: { rahat: 176, yogun: 140 } },
  h1: { satir: 1.1, rahat: 104, yogun: 66, tv: { rahat: 148, yogun: 119 } },
  h2: { satir: 1.15, rahat: 76, yogun: 54, tv: { rahat: 113, yogun: 95 } },
  h3: { satir: 1.25, rahat: 59, yogun: 45, tv: { rahat: 89, yogun: 78 } },
  h4: { satir: 1.3, rahat: 50, yogun: 40, tv: { rahat: 76, yogun: 70 } },
  h5: { satir: 1.35, rahat: 44, yogun: 37, tv: { rahat: 68, yogun: 65 } },
  h6: { satir: 1.4, rahat: 39, yogun: 34, tv: { rahat: 63, yogun: 61 } },
  rakam: { satir: 1.2, rahat: 70, yogun: 64, tv: { rahat: 130, yogun: 140 } },
  giris: { satir: 1.5, rahat: 43, yogun: 37, tv: { rahat: 70, yogun: 65 } },
  uzun: { satir: 1.65, rahat: 39, yogun: 35, tv: { rahat: 65, yogun: 62 } },
  govde: { satir: 1.6, rahat: 36, yogun: 32, tv: { rahat: 59, yogun: 57 } },
  arayuz: { satir: 1.45, rahat: 34, yogun: 30, tv: { rahat: 57, yogun: 54 } },
  kucuk: { satir: 1.5, rahat: 29, yogun: 26, tv: { rahat: 49, yogun: 46 } },
}

/** Gövde yazısının küçülme yolu, EKRAN noktalarıyla aynı sırada: 320, 1920, 2560, 3840. Bunlar da seçilmiş değerlerdir. */
const GOVDE = { rahat: [16, 20, 24, 36], yogun: [16, 18, 21, 32] }
/** Ekran küçüldükçe başlıklar gövdeye yaklaşır. 1: en büyük ekrandaki oran korunur. Düşük değer: fark azalır, başlık taşmaz. */
const FARK = [0.78, 1, 0.93, 1]
const birHane = (n) => Number(n.toFixed(1))

/** En büyük ekrandaki karar ve gövdenin küçülme yolundan bütün noktaların px değerleri (küçükten büyüğe sıralı). */
export function pxler(adim, { yogunluk = 'rahat', tv = false } = {}) {
  if (tv) {
    const buyuk = OLCEK[adim].tv[yogunluk]
    const orta = Math.round(buyuk / 1.35)
    return [birHane(orta / 1.8), orta, buyuk]
  }
  const govde = GOVDE[yogunluk]
  const oran = OLCEK[adim][yogunluk] / govde.at(-1)
  const taban = adim === 'kucuk' ? 14 : 16 // okunabilirlik sınırı
  return govde.map((g, i) => Math.max(taban, birHane(g * oran ** FARK[i])))
}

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
