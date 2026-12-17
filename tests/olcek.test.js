import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EKRAN, EKRAN_TV, KAT, OLCEK, boyut, pxler } from '../src/olcek.js'
import { ROLLER, URUNLER } from '../src/roller.js'
import { EKRANLAR, REFERANS, gorunenAci, pikselMm } from '../src/ekranlar.js'
import { EN_COK, gozKati, tipikUzaklik } from '../src/goz.js'
import { tvMi } from '../src/tv.js'

const SECENEK = ['rahat', 'yogun'].flatMap((yogunluk) => [{ yogunluk, tv: false }, { yogunluk, tv: true }])
const yakin = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`)

test('genişlik arttıkça yazı küçülmez, karar noktalarında karar değerindedir', () => {
  for (const s of SECENEK) for (const adim of Object.keys(OLCEK)) {
    const noktalar = Object.values(s.tv ? EKRAN_TV : EKRAN)
    noktalar.forEach((w, i) => yakin(boyut(adim, w, s), pxler(adim, s)[i]))
    yakin(boyut(adim, 200, s), pxler(adim, s)[0])
    yakin(boyut(adim, 6000, s), pxler(adim, s).at(-1))
    for (let w = 321; w <= 3840; w++) assert.ok(boyut(adim, w, s) >= boyut(adim, w - 1, s) - 1e-9, `${adim} ${w}`)
  }
})
test('en büyük ekrandaki değer, dosyadaki karardır', () => {
  for (const s of SECENEK) for (const [adim, o] of Object.entries(OLCEK)) assert.equal(pxler(adim, s).at(-1), s.tv ? o.tv[s.yogunluk] : o[s.yogunluk])
})
test('ekran listesi büyükten küçüğe sıralı', () => {
  for (const g of new Set(EKRANLAR.map((e) => e.grup))) {
    const inc = EKRANLAR.filter((e) => e.grup === g).map((e) => e.inc)
    assert.deepEqual(inc, inc.toSorted((a, b) => b - a))
  }
})
test('başlık sırası her genişlikte korunur', () => {
  const h = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'govde', 'kucuk']
  for (const s of SECENEK) for (let w = 320; w <= 3840; w += 5) for (let i = 1; i < h.length; i++)
    assert.ok(boyut(h[i - 1], w, s) > boyut(h[i], w, s), `${h[i]} ${w} ${JSON.stringify(s)}`)
})
test('en küçük yazı 14 px, form ve gövde en az 16 px', () => {
  for (const s of SECENEK) for (const adim of Object.keys(OLCEK)) assert.ok(pxler(adim, s)[0] >= (adim === 'kucuk' ? 14 : 16), adim)
})
test('WCAG 1.4.4: her yazı en az 2 katına çıkar', () => {
  assert.ok(KAT.normal >= 2, `${KAT.normal}`)
  assert.ok(KAT.genis >= 2, `${KAT.genis}`)
})
test('ekran hesabı', () => {
  yakin(Math.round(pikselMm(REFERANS) * 1e4), 2767) // 24 inç Full HD: 531,3 mm / 1920
  assert.ok(gorunenAci(5, 60) > gorunenAci(5, 120))
  for (const e of EKRANLAR) assert.ok(e.w >= 320 && e.w <= 5120)
  const gorunen = (e) => gorunenAci(boyut('govde', e.w, { tv: e.tv }) * pikselMm(e), e.uzaklik)
  for (const e of EKRANLAR) {
    const o = gorunen(e) / gorunen(REFERANS), ad = `${e.grup} ${e.inc} ${e.ad} ${o}`
    assert.ok(o > 0.7 && o < 1.45, ad)
    // 24 inçten büyük monitörde gövde küçülmüş görünmez.
    if (e.grup === 'Monitör' && e.inc > 24) assert.ok(o >= 0.98, ad)
    // 43 inç ve üstü TV'de gövde, 24 inç monitördekinden küçük görünmez (yaygın 960 ve 1920 sayfa genişliğinde).
    if (e.tv && e.inc >= 43 && e.w <= 1920) assert.ok(o >= 0.98, ad)
  }
})
test('büyütmeyle listedeki her ekranda gövde en az 24 inç monitördeki kadar görünür, büyük görünen küçülmez', () => {
  for (const yogunluk of ['rahat', 'yogun']) {
    const gorunen = (e, k = 1) => gorunenAci(boyut('govde', e.w, { yogunluk, tv: e.tv }) * k * pikselMm(e), e.uzaklik)
    for (const e of EKRANLAR) {
      const k = gozKati(e, { yogunluk }), o = gorunen(e) / gorunen(REFERANS)
      assert.ok(k >= 1 && k < EN_COK, `${e.grup} ${e.inc} ${k}`)
      assert.ok(gorunen(e, k) / gorunen(REFERANS) > 0.999, `${e.grup} ${e.inc}`)
      if (o >= 1) assert.equal(k, 1)
    }
  }
  assert.equal(gozKati(REFERANS, { uzaklik: 500 }), EN_COK)
  assert.deepEqual([tipikUzaklik(6.1, false), tipikUzaklik(27, false), tipikUzaklik(55, true)], [30, 60, 270])
})
test('pencere daralınca ya da yakınlaştırınca büyütme azalmaz (1.4.4 katı korunur)', () => {
  for (const yogunluk of ['rahat', 'yogun']) for (const tv of [false, true]) for (const mm of [0.15, 0.2767, 0.6]) for (const uzaklik of [30, 60, 270])
    for (let w = 330; w <= 5120; w += 10)
      assert.ok(gozKati({ w: w - 10, tv }, { yogunluk, uzaklik, mm }) >= gozKati({ w, tv }, { yogunluk, uzaklik, mm }) - 1e-9, `${w}`)
})
test('her örnek sayfada bütün HTML etiketleri ve bilinen roller var', () => {
  const ortak = readFileSync('src/parca/etiketler.html', 'utf8')
  const bilinen = new Set(ROLLER.map(([id]) => id))
  for (const [id, , yogunluk] of URUNLER) {
    const h = readFileSync(`ornek/${id}.html`, 'utf8')
    assert.ok(h.includes('<!--etiketler-->') && h.includes(`data-yogunluk="${yogunluk}"`), id)
    for (const [, rol] of (h + ortak).matchAll(/data-rol="(\w+)"/g)) assert.ok(bilinen.has(rol), rol)
  }
  const hepsi = ortak + URUNLER.map(([id]) => readFileSync(`ornek/${id}.html`, 'utf8')).join('')
  for (const id of bilinen) assert.ok(new RegExp(`\\bt-${id}\\b`).test(hepsi), `${id} hiçbir sayfada yok`)
})
test('TV tarayıcısı tanınır, masaüstü ve telefon tanınmaz', () => {
  assert.ok(tvMi('Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) 94.0.4606.31/7.0 TV Safari/537.36'))
  assert.ok(tvMi('Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.5359.211 Safari/537.36 WebAppManager'))
  assert.ok(!tvMi('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'))
  assert.ok(!tvMi('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'))
})
