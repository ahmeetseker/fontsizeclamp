// Tarayıcı ekranın inçini söylemez. İnç bilinince clamp() sonucu --goz katsayısıyla çarpılır (bkz. postcss.config.js).
import './tv.js'
import { boyut } from './olcek.js'
import { EKRANLAR, REFERANS, gorunenAci, pikselMm } from './ekranlar.js'

/** Daha fazla büyütmek dar ekranda düzeni bozar. */
export const EN_COK = 1.5
const aci = (e, yogunluk, uzaklik) => gorunenAci(boyut('govde', e.w, { yogunluk, tv: e.tv }) * pikselMm(e), uzaklik)

/** Gövde yazısı 24 inç Full HD monitördekinden küçük görünüyorsa gereken büyütme. Hiçbir zaman küçültmez. */
export function gozKati(e, { yogunluk = 'rahat', uzaklik = e.uzaklik } = {}) {
  return Math.min(EN_COK, Math.max(1, aci(REFERANS, yogunluk, REFERANS.uzaklik) / aci(e, yogunluk, uzaklik)))
}
/** İnçe en yakın ekranın tipik uzaklığı (cm). */
export const tipikUzaklik = (inc, tv) => EKRANLAR.filter((e) => e.tv === tv).sort((a, b) => Math.abs(a.inc - inc) - Math.abs(b.inc - inc))[0].uzaklik

/* Ziyaretçinin kendi ekranı. Boyutlar kaydedilirken alınır: Firefox'ta screen.width yakınlaştırınca değişir,
   katsayı o sırada değişirse yakınlaştırma yazıyı yeterince büyütmez. */
const ANAHTAR = 'akiskan-yazi-ekran'
export function ekranimiOku() {
  try {
    const e = JSON.parse(localStorage.getItem(ANAHTAR))
    return [e.inc, e.uzaklik, e.w, ...e.panel].every((n) => n > 0 && Number.isFinite(n)) ? e : null
  } catch { return null } // kayıt yok, bozuk ya da tarayıcı saklamaya izin vermiyor
}
export function ekranimiUygula(e = ekranimiOku()) {
  const kok = document.documentElement
  const kat = e ? gozKati({ ...e, tv: kok.dataset.ekran === 'tv' }, { yogunluk: kok.dataset.yogunluk }) : 1
  kok.style.setProperty('--goz', kat.toFixed(4))
  return kat
}
export function ekranimiKaydet(inc, uzaklik) {
  const e = inc ? { inc, uzaklik: uzaklik || tipikUzaklik(inc, document.documentElement.dataset.ekran === 'tv'), w: screen.width, panel: [screen.width, screen.height] } : null
  try { e ? localStorage.setItem(ANAHTAR, JSON.stringify(e)) : localStorage.removeItem(ANAHTAR) } catch { /* yalnız bu sayfada geçerli olur */ }
  return e
}
if (typeof document !== 'undefined') ekranimiUygula()
