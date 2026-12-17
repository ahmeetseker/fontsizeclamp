// [ad, inç, panel px, sayfa genişliği (CSS px), tipik uzaklık cm]
// İnç, panel ve sayfa genişliği bağımsızdır: aynı inçte farklı çözünürlük ve ölçek olabilir.
const FHD = [1920, 1080], QHD = [2560, 1440], UHD = [3840, 2160]
const ham = [
  ['Telefon', [
    ['Galaxy S20', 6.2, [1440, 3200], 360, 30], ['iPhone 13 mini', 5.4, [1080, 2340], 375, 30],
    ['iPhone 16', 6.1, [1179, 2556], 393, 30], ['iPhone 15 Pro Max', 6.7, [1290, 2796], 430, 30],
  ]],
  ['Tablet', [
    ['iPad mini', 8.3, [1488, 2266], 744, 40], ['iPad Air', 10.9, [1640, 2360], 820, 40], ['iPad Pro', 12.9, [2048, 2732], 1024, 45],
  ]],
  ['Laptop', [
    ['HD laptop', 14, [1366, 768], 1366, 50], ['MacBook Air', 13.3, [2560, 1600], 1440, 50],
    ['Full HD, %125 ölçek', 15.6, FHD, 1536, 50], ['Full HD, %100 ölçek', 17.3, FHD, 1920, 55],
  ]],
  ['Monitör', [
    ['HD+', 19.5, [1600, 900], 1600, 60], ['Full HD', 21.5, FHD, 1920, 60], ['Full HD', 22, FHD, 1920, 60],
    ['Full HD', 24, FHD, 1920, 60], ['QHD', 24, QHD, 2560, 60], ['Full HD', 27, FHD, 1920, 60], ['QHD', 27, QHD, 2560, 60],
    ['4K, %150 ölçek', 27, UHD, 2560, 60], ['Full HD', 32, FHD, 1920, 70], ['QHD', 32, QHD, 2560, 70],
    ['4K, %150 ölçek', 32, UHD, 2560, 70], ['4K, %100 ölçek', 32, UHD, 3840, 70],
    ['Geniş ekran', 34, [3440, 1440], 3440, 70], ['4K, %100 ölçek', 43, UHD, 3840, 80], ['Çift geniş', 49, [5120, 1440], 5120, 80],
  ]],
  ['Televizyon', [
    ['HD', 24, [1366, 768], 1280, 150], ['HD', 32, [1366, 768], 1280, 200], ['Full HD', 32, FHD, 1920, 200], ['Full HD', 40, FHD, 1920, 220],
    ['4K', 43, UHD, 1920, 240], ['4K', 50, UHD, 1920, 250], ['4K', 55, UHD, 1920, 270], ['4K, sayfa 960', 55, UHD, 960, 270],
    ['4K, ölçeksiz', 55, UHD, 3840, 270], ['4K', 65, UHD, 1920, 300], ['4K', 75, UHD, 1920, 330], ['4K', 85, UHD, 1920, 360],
    ['Projeksiyon', 100, FHD, 1920, 400],
  ]],
]
// Sayfada büyükten küçüğe sıralanır: televizyon, monitör, laptop, tablet, telefon.
ham.reverse()
export const EKRANLAR = ham.flatMap(([grup, liste]) => [...liste].sort((a, b) => b[1] - a[1] || b[3] - a[3]).map(([ad, inc, panel, w, uzaklik]) => ({ grup, ad, inc, panel, w, uzaklik, tv: grup === 'Televizyon' })))
export const GRUPLAR = ham.map(([g]) => g)
export const REFERANS = EKRANLAR.find((e) => e.inc === 24 && e.w === 1920 && e.grup === 'Monitör')
/** Sayfa en geniş yaygın monitörle açılır, kullanıcı oradan küçültür. */
export const BASLANGIC = EKRANLAR.find((e) => e.inc === 32 && e.w === 3840)

/** Sayfadaki 1 pikselin ekrandaki gerçek boyu (mm). */
export const pikselMm = ({ inc, panel: [w, h], w: css }) => (inc * 25.4 * w) / Math.hypot(w, h) / css
/** Yazının gözde kapladığı açı (yay dakikası): uzaktaki yazı küçük görünür. */
export const gorunenAci = (mm, cm) => (2 * Math.atan(mm / (cm * 10) / 2) * 180 * 60) / Math.PI
/** Elle verilen genişliğe en yakın ekran (mm hesabı için). Eşitlikte 27 inçe yakın olan seçilir. */
export const enYakin = (w, tv) => EKRANLAR.filter((e) => e.tv === tv)
  .sort((a, b) => Math.abs(a.w - w) - Math.abs(b.w - w) || Math.abs(a.inc - 27) - Math.abs(b.inc - 27))[0]
