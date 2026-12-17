// Tek kaynak: Tailwind ayarı, üretilen CSS, sayfadaki hesaplar ve testler bu dosyayı okur.
// Değerler px yazılır, CSS'e rem olarak çıkar (1rem = 16px).

/** Her ölçeğin üç karar noktası (sayfa genişliği, CSS px). */
export const EKRAN = { dar: 320, genis: 1920, dev: 3840 }
export const EKRAN_TV = { tv: 960, genis: 1920, dev: 3840 }

/** Basamaklar: px = [320, 1920, 3840 genişlikte]. rahat: HTML, Marketing, E-ticaret. yogun: SaaS, BI, AI. */
export const OLCEK = {
  vitrin: { satir: 1.08, rahat: [40, 66, 83], yogun: [32, 44, 55], tv: { rahat: 130, yogun: 104 } },
  h1: { satir: 1.1, rahat: [36, 60, 75], yogun: [28, 38, 48], tv: { rahat: 110, yogun: 88 } },
  h2: { satir: 1.15, rahat: [28, 44, 55], yogun: [24, 31, 40], tv: { rahat: 84, yogun: 70 } },
  h3: { satir: 1.25, rahat: [24, 34, 43], yogun: [21, 26, 34], tv: { rahat: 66, yogun: 58 } },
  h4: { satir: 1.3, rahat: [21, 28, 35], yogun: [19, 23, 30], tv: { rahat: 56, yogun: 52 } },
  h5: { satir: 1.35, rahat: [19, 24, 31], yogun: [18, 21, 27], tv: { rahat: 50, yogun: 48 } },
  h6: { satir: 1.4, rahat: [17, 21, 28], yogun: [17, 19, 25], tv: { rahat: 47, yogun: 45 } },
  rakam: { satir: 1.2, rahat: [28, 40, 50], yogun: [28, 36, 46], tv: { rahat: 96, yogun: 104 } },
  giris: { satir: 1.5, rahat: [18, 24, 31], yogun: [18, 21, 27], tv: { rahat: 52, yogun: 48 } },
  uzun: { satir: 1.65, rahat: [18, 22, 29], yogun: [18, 20, 27], tv: { rahat: 48, yogun: 46 } },
  govde: { satir: 1.6, rahat: [16, 20, 27], yogun: [16, 18, 24], tv: { rahat: 44, yogun: 42 } },
  arayuz: { satir: 1.45, rahat: [16, 19, 25], yogun: [16, 17, 23], tv: { rahat: 42, yogun: 40 } },
  kucuk: { satir: 1.5, rahat: [14, 16, 21], yogun: [14, 15, 20], tv: { rahat: 36, yogun: 34 } },
}

/** TV uzaktan izlenir: yazı, monitördekinden küçük görünmeyecek kadar büyük seçildi (gövde 44 px).
 *  tv değeri 1920 genişlik içindir. 960 bildiren TV'de piksel iki kat iridir, bu yüzden sayı küçülür. */
const tvPx = (t) => [Number((t / 1.8).toFixed(1)), t, Math.round(t * 1.35)] // ör. 42 → [23.3, 42, 57]
export const pxler = (adim, { yogunluk = 'rahat', tv = false } = {}) => tv ? tvPx(OLCEK[adim].tv[yogunluk]) : OLCEK[adim][yogunluk]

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
