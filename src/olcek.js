// Tek kaynak: Tailwind ayarı, üretilen CSS, sayfadaki hesaplar ve testler bu dosyayı okur.
// Değerler px yazılır, CSS'e rem olarak çıkar (1rem = 16px).

/** Her ölçeğin üç karar noktası (sayfa genişliği, CSS px). */
export const EKRAN = { dar: 320, genis: 1920, dev: 3840 }
export const EKRAN_TV = { tv: 960, genis: 1920, dev: 3840 }

/** Basamaklar: px = [320, 1920, 3840 genişlikte]. rahat: HTML, Marketing, E-ticaret. yogun: SaaS, BI, AI. */
export const OLCEK = {
  vitrin: { satir: 1.08, rahat: [40, 66, 83], yogun: [32, 44, 55] },
  h1: { satir: 1.1, rahat: [36, 60, 75], yogun: [28, 38, 48] },
  h2: { satir: 1.15, rahat: [28, 44, 55], yogun: [24, 31, 40] },
  h3: { satir: 1.25, rahat: [24, 34, 43], yogun: [21, 26, 34] },
  h4: { satir: 1.3, rahat: [21, 28, 35], yogun: [19, 23, 30] },
  h5: { satir: 1.35, rahat: [19, 24, 31], yogun: [18, 21, 27] },
  h6: { satir: 1.4, rahat: [17, 21, 28], yogun: [17, 19, 25] },
  rakam: { satir: 1.2, rahat: [28, 40, 50], yogun: [28, 36, 46] },
  giris: { satir: 1.5, rahat: [18, 24, 31], yogun: [18, 21, 27] },
  uzun: { satir: 1.65, rahat: [18, 22, 29], yogun: [18, 20, 27] },
  govde: { satir: 1.6, rahat: [16, 20, 27], yogun: [16, 18, 24] },
  arayuz: { satir: 1.45, rahat: [16, 19, 25], yogun: [16, 17, 23] },
  kucuk: { satir: 1.5, rahat: [14, 16, 21], yogun: [14, 15, 20] },
}

/** TV kararı: 1920'de monitör değerinin 1,2 katı + 10 px. Uzaktan bakıldığı için küçük yazı daha çok büyür. */
function tvPx([, orta]) {
  const t = Math.round(orta * 1.2 + 10)
  return [Math.round(t / 0.18) / 10, t, Math.round(t * 1.35)]
}
export const pxler = (adim, { yogunluk = 'rahat', tv = false } = {}) => tv ? tvPx(OLCEK[adim][yogunluk]) : OLCEK[adim][yogunluk]

const yuvarla = (n, b = 4) => Number(n.toFixed(b))
export const rem = (px) => `${yuvarla(px / 16)}rem`

/** Genişliğin düştüğü aşamanın clamp değerleri. */
export function asama(adim, genislik, secenek = {}) {
  const [a, b, c] = pxler(adim, secenek)
  const bas = secenek.tv ? EKRAN_TV.tv : EKRAN.dar
  const ust = genislik >= EKRAN.genis
  const [min, max, w0, w1] = ust ? [b, c, EKRAN.genis, EKRAN.dev] : [a, b, bas, EKRAN.genis]
  const egim = (max - min) / (w1 - w0)
  return { min, max, egim, sabit: min - egim * w0 }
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
 *  Tavan: monitörde %300 (Safari'nin sınırı), TV ölçeğinde %500 (Chromium'un sınırı). */
export function enDusukKat(tv = false) {
  const tavan = tv ? 5 : 3
  let en = Infinity
  for (const adim of Object.keys(OLCEK)) for (const yogunluk of ['rahat', 'yogun'])
    for (let w = tv ? EKRAN_TV.tv : EKRAN.dar; w <= EKRAN.dev; w += 10)
      en = Math.min(en, (tavan * boyut(adim, w / tavan, { yogunluk, tv })) / boyut(adim, w, { yogunluk, tv }))
  return en
}
