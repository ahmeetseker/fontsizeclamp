// Tarayıcı ekranın inçini söylemez. İnç bilinince clamp() sonucu --goz katsayısıyla çarpılır (bkz. postcss.config.js).
import './tv.js'
import { boyut } from './olcek.js'
import { EKRANLAR, REFERANS, gorunenAci, pikselMm } from './ekranlar.js'

/** Daha fazla büyütmek dar ekranda düzeni bozar. */
export const EN_COK = 1.5
const aci = (e, yogunluk, uzaklik, mm) => gorunenAci(boyut('govde', e.w, { yogunluk, tv: e.tv }) * mm, uzaklik)

/** Gövde yazısı 24 inç Full HD monitördekinden küçük görünüyorsa gereken büyütme. Hiçbir zaman küçültmez.
 *  e: { w: sayfa genişliği, tv }, mm: 1 CSS pikselinin ekrandaki boyu. */
export function gozKati(e, { yogunluk = 'rahat', uzaklik = e.uzaklik, mm = pikselMm(e) } = {}) {
  return Math.min(EN_COK, Math.max(1, aci(REFERANS, yogunluk, REFERANS.uzaklik, pikselMm(REFERANS)) / aci(e, yogunluk, uzaklik, mm)))
}
/** İnçe en yakın ekranın tipik uzaklığı (cm). */
export const tipikUzaklik = (inc, tv) => EKRANLAR.filter((e) => e.tv === tv).sort((a, b) => Math.abs(a.inc - inc) - Math.abs(b.inc - inc))[0].uzaklik

/* Ziyaretçinin kendi ekranı. Pikselin boyu kaydedilirken hesaplanır (Firefox'ta screen.width yakınlaştırınca değişir).
   Katsayı pencerenin genişliğini izler: pencere daralınca clamp() yazıyı küçültür, katsayı büyür.
   Yakınlaştırma da sayfayı daralttığı için katsayı o sırada azalmaz, WCAG 1.4.4 katı korunur. */
const ANAHTAR = 'akiskan-yazi-ekran'
const tvEkran = () => document.documentElement.dataset.ekran === 'tv'
export function ekranimiOku() {
  try {
    const e = JSON.parse(localStorage.getItem(ANAHTAR))
    return [e.inc, e.uzaklik, e.mm].every((n) => n > 0 && Number.isFinite(n)) ? e : null
  } catch { return null } // kayıt yok, bozuk ya da tarayıcı saklamaya izin vermiyor
}
let ekranim = null
export function ekranimiUygula(e = ekranim) {
  ekranim = e
  const kok = document.documentElement
  const kat = e ? gozKati({ w: innerWidth, tv: tvEkran() }, { yogunluk: kok.dataset.yogunluk, uzaklik: e.uzaklik, mm: e.mm }) : 1
  kok.style.setProperty('--goz', kat.toFixed(4))
  return kat
}
export function ekranimiKaydet(inc, uzaklik) {
  const e = inc ? { inc, uzaklik: uzaklik || tipikUzaklik(inc, tvEkran()), mm: pikselMm({ inc, panel: [screen.width, screen.height], w: screen.width }) } : null
  try { e ? localStorage.setItem(ANAHTAR, JSON.stringify(e)) : localStorage.removeItem(ANAHTAR) } catch { /* yalnız bu sayfada geçerli olur */ }
  return e
}
// Deneydeki çerçevede katsayıyı ana.js verir: orada ziyaretçinin değil, seçilen ekranın inçi geçerlidir.
if (typeof document !== 'undefined' && parent === window) {
  ekranimiUygula(ekranimiOku())
  addEventListener('resize', () => ekranimiUygula())
}
