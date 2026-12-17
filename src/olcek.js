// Tek kaynak: Tailwind ayarı, sayfadaki hesaplar ve testler bu dosyayı okur.
// Değerler px yazılır, CSS'e rem olarak çıkar (1rem = 16px).
export const EKRAN = { dar: 320, genis: 1920, dev: 3840 }

// [320 px'te, 1920 px'te, 3840 px'te] yazı boyutu ve satır yüksekliği oranı
export const OLCEK = {
  h1: { ad: 'H1', px: [36, 60, 75], satir: 1.1 },
  h2: { ad: 'H2', px: [28, 44, 55], satir: 1.15 },
  h3: { ad: 'H3', px: [24, 34, 43], satir: 1.25 },
  h4: { ad: 'H4', px: [21, 28, 35], satir: 1.3 },
  h5: { ad: 'H5', px: [19, 24, 31], satir: 1.35 },
  h6: { ad: 'H6', px: [17, 21, 28], satir: 1.4 },
  giris: { ad: 'Giriş', px: [18, 24, 31], satir: 1.5 },
  govde: { ad: 'Gövde', px: [16, 20, 27], satir: 1.6 },
  buton: { ad: 'Buton', px: [16, 19, 25], satir: 1.4 },
  kucuk: { ad: 'Küçük', px: [14, 16, 21], satir: 1.5 },
}

const yuvarla = (n, b = 4) => Number(n.toFixed(b))
export const rem = (px) => `${yuvarla(px / 16)}rem`

/** Genişliğin düştüğü aşamanın clamp değerleri. */
export function asama(rol, genislik) {
  const [a, b, c] = OLCEK[rol].px
  const ust = genislik >= EKRAN.genis
  const [min, max, w0, w1] = ust ? [b, c, EKRAN.genis, EKRAN.dev] : [a, b, EKRAN.dar, EKRAN.genis]
  const egim = (max - min) / (w1 - w0)
  return { min, max, egim, sabit: min - egim * w0 }
}

/** Tarayıcının clamp() ile yaptığı hesabın aynısı. */
export function boyut(rol, genislik) {
  const { min, max, egim, sabit } = asama(rol, genislik)
  return Math.min(max, Math.max(min, sabit + egim * genislik))
}

export function clampMetni(rol, genislik) {
  const { min, max, egim, sabit } = asama(rol, genislik)
  return `clamp(${rem(min)}, ${rem(sabit)} + ${yuvarla(egim * 100, 2)}vw, ${rem(max)})`
}

/** Yakınlaştırmada ulaşılan en büyük kat. Yakınlaştırınca CSS genişliği küçülür.
 *  Üst sınır %300: yaygın masaüstü tarayıcıların en düşük tavanı (Safari). WCAG 1.4.4 en az 2 kat ister. */
export function yakinlastirmaKati(rol, genislik, tavan = 3) {
  return (tavan * boyut(rol, genislik / tavan)) / boyut(rol, genislik)
}
export function enDusukKat() {
  let en = { kat: Infinity }
  for (const rol of Object.keys(OLCEK))
    for (let w = EKRAN.dar; w <= EKRAN.dev; w += 10) {
      const kat = yakinlastirmaKati(rol, w)
      if (kat < en.kat) en = { kat, rol, w }
    }
  return en
}
