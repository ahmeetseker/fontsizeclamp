import { EN_COK, ekranimiKaydet, ekranimiOku, ekranimiUygula, gozKati } from './goz.js'
import { EKRAN, KAT, OLCEK, asama, boyut, clampParcalari, pxler } from './olcek.js'
import { KUMELER, ROLLER, URUNLER } from './roller.js'
import { BASLANGIC, EKRANLAR, GRUPLAR, REFERANS, enYakin, gorunenAci, pikselMm } from './ekranlar.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => document.querySelectorAll(s)
const yaz = (n, b = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: b })
const olc = (el) => parseFloat(getComputedStyle(el).fontSize)
const bas = (dugmeler, sec) => dugmeler.forEach((d) => d.setAttribute('aria-pressed', String(sec(d))))
const adi = (e) => `${yaz(e.inc)} inç ${e.ad}`
const dugme = (veri, deger, ad) => `<button type="button" class="buton t-button" data-${veri}="${deger}" aria-pressed="false">${ad}</button>`
const YOGUNLUK = Object.fromEntries(URUNLER.map(([id, , y]) => [id, y]))

/* Bu pencerenin kendi ölçümü */
function pencereyiOlc() {
  $('#pencere').textContent = `${innerWidth} px`
  $('#baslik-px').textContent = `${yaz(olc($('#baslik')))} px`
  $('#giris-px').textContent = `${yaz(olc($('#giris-px').parentElement))} px`
}

/* Ziyaretçinin kendi ekranı */
let ekranim = ekranimiOku()
function ekranimiGoster(e) {
  const kat = ekranimiUygula(e)
  $('#ekranim-sil').hidden = !e
  const sonuc = !e ? '' : `${yaz(e.inc)} inç, ${yaz(e.uzaklik)} cm: ` + (kat > 1
    ? `bu sayfada ve tam ekran açtığınız örneklerde yazılar %${Math.round(kat * 100 - 100)} büyütüldü${kat === EN_COK ? ' (en yüksek büyütme)' : ''}.`
    : 'yazılar yeterince büyük görünüyor, büyütme yapılmadı.')
  if ($('#ekranim-sonuc').textContent !== sonuc) $('#ekranim-sonuc').textContent = sonuc
  pencereyiOlc()
}
$('#ekranim').addEventListener('submit', (o) => {
  o.preventDefault()
  ekranimiGoster(ekranim = ekranimiKaydet($('#ekranim-inc').valueAsNumber, $('#ekranim-uzaklik').valueAsNumber))
})
$('#ekranim-sil').addEventListener('click', () => {
  $('#ekranim').reset()
  ekranimiGoster(ekranim = ekranimiKaydet(null))
  $('#ekranim-inc').focus()
})

/* Durum */
const cerceve = $('#cerceve'), sahne = $('#sahne'), kaydirici = $('#genislik'), sayi = $('#genislik-sayi')
const EN = +kaydirici.max
let ekran = BASLANGIC // null: genişlik elle verildi, en yakın ekran kullanılır
let genislik = ekran.w, tv = false, mod = 'akiskan', urun = 'html', kume = 'Headings', grup = 'Monitör'

$('#urun').innerHTML = URUNLER.map(([id, ad]) => `<option value="${id}">${ad}</option>`).join('')
$('#ekran').innerHTML = '<option value="">Elle verilen genişlik</option>' + GRUPLAR.map((g) =>
  `<optgroup label="${g}">${EKRANLAR.map((e, i) => (e.grup === g ? `<option value="${i}">${adi(e)} · ${e.w} px</option>` : '')).join('')}</optgroup>`).join('')
$('#rol').innerHTML = ROLLER.filter((r) => ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'lead', 'paragraph', 'long', 'button', 'small', 'kpi', 'display'].includes(r[0]))
  .map(([id, ad]) => `<option value="${id}">${ad}</option>`).join('')
$('#rol').value = 'paragraph'
$('#gruplar').innerHTML = GRUPLAR.map((g) => dugme('grup', g, g)).join('')
const kat = (n) => `${yaz(Math.floor(n * 100) / 100, 2)} kat`
$('#kat').textContent = kat(KAT.normal)
$('#kat-genis').textContent = kat(KAT.genis)

/** Çerçevedeki ekranın büyütme katsayısı. Elle verilen genişlikte inç bilinmez, büyütme yapılmaz. */
const buyutme = () => (ekran && mod === 'akiskan' && $('#buyut').checked ? gozKati({ ...ekran, tv }, { yogunluk: YOGUNLUK[urun] }) : 1)

const belge = () => cerceve.contentDocument
const hazir = () => belge()?.readyState === 'complete' && belge().querySelector('main')

/** "Sabit px" karşılaştırması: 1920 monitör değerleri her ekranda aynen kullanılır. */
function sabitStili() {
  return ROLLER.filter(([, , a]) => typeof a === 'string').map(([id, , adim]) =>
    `:root[data-yazi=sabit] .t-${id}.t-${id}.t-${id}{font-size:${pxler(adim, { yogunluk: YOGUNLUK[urun] })[1]}px;line-height:${OLCEK[adim].satir}}`).join('')
}

function cerceveyiKur() {
  if (!hazir()) return
  const d = belge()
  d.head.append(Object.assign(d.createElement('style'), { textContent: sabitStili() }))
  // Kümede bu sayfada bulunmayan etiket gösterilmez.
  const kumeler = KUMELER.filter(([, r]) => r.some(([id]) => d.querySelector(`.t-${id}`)))
  if (!kumeler.some(([ad]) => ad === kume)) kume = kumeler[0][0]
  $('#kumeler').innerHTML = kumeler.map(([ad]) => dugme('kume', ad, ad)).join('')
  kumeyiKur()
  ciz()
}

function kumeyiKur() {
  bas($$('[data-kume]'), (b) => b.dataset.kume === kume)
  const d = belge()
  const roller = KUMELER.find(([ad]) => ad === kume)[1].filter(([id]) => d.querySelector(`.t-${id}`))
  $('#olcumler').innerHTML = roller.map(([id, ad]) => `<tr><th scope="row" class="font-normal">${ad}</th><td class="text-right" data-cok="${id}"></td><td class="text-right font-bold" data-olcum="${id}"></td><td class="text-right" data-az="${id}"></td><td class="text-right" data-mm="${id}"></td></tr>`).join('')
  isaretle()
}
function isaretle() {
  const d = belge()
  d.querySelectorAll('[data-isaret]').forEach((e) => delete e.dataset.isaret)
  if (!$('#isaretle').checked) return
  for (const [id] of KUMELER.find(([ad]) => ad === kume)[1]) d.querySelectorAll(`.t-${id}:not(body)`).forEach((e) => (e.dataset.isaret = '1'))
}

function cerceveyiOlc() {
  if (!hazir()) return
  const d = belge(), kok = d.documentElement
  const goz = buyutme()
  kok.dataset.yazi = mod
  kok.style.setProperty('--goz', goz.toFixed(4))
  if (tv) kok.dataset.ekran = 'tv'
  else delete kok.dataset.ekran
  for (const h of $$('[data-olcum]')) {
    const px = parseFloat(cerceve.contentWindow.getComputedStyle(d.querySelector(`.t-${h.dataset.olcum}`)).fontSize)
    h.textContent = yaz(px)
    const id = h.dataset.olcum, adim = ROLLER.find((r) => r[0] === id)[2]
    // Satır içi etiketler üst yazıya göre boyutlanır; sınırları gövde yazısından hesaplanır.
    const sinir = pxler(typeof adim === 'string' ? adim : 'govde', { yogunluk: YOGUNLUK[urun], tv })
    const k = typeof adim === 'string' ? 1 : adim
    $(`[data-az="${id}"]`).textContent = yaz(Math.max(sinir[0] * k * goz, 12))
    $(`[data-cok="${id}"]`).textContent = yaz(sinir.at(-1) * k * goz)
    $(`[data-mm="${id}"]`).textContent = yaz(px * pikselMm(ekran ?? enYakin(genislik, tv)))
  }
}

function formuluYaz() {
  const adim = ROLLER.find(([id]) => id === $('#rol').value)[2]
  const secenek = { yogunluk: YOGUNLUK[urun], tv }
  const { min, max, egim, sabit } = asama(adim, genislik, secenek)
  const ham = sabit + egim * genislik
  const parcalar = clampParcalari(adim, genislik, secenek)
  const etkin = ham <= min ? 'min' : ham >= max ? 'max' : 'orta'
  ;['min', 'orta', 'max'].forEach((ad, i) => {
    const el = $(`[data-parca=${ad}]`)
    el.textContent = parcalar[i]
    el.dataset.etkin = ad === etkin
  })
  const sonuc = {
    min: `En küçük değer olan ${yaz(min)} px kullanılır.`, max: `En büyük değer olan ${yaz(max)} px kullanılır.`,
    orta: `${yaz(min)} ile ${yaz(max)} arasında kaldığı için aynen kullanılır.`,
  }[etkin]
  const goz = buyutme()
  const urunAdi = URUNLER.find(([id]) => id === urun)[1]
  $('#hesap').textContent = `${urunAdi}, ${tv ? 'TV ölçeği' : 'monitör ölçeği'}, ${genislik} px: ${yaz(sabit, 2)} px + genişliğin %${yaz(egim * 100, 2)} kadarı (${yaz(egim * genislik)} px) = ${yaz(ham)} px. ${sonuc}${goz > 1 ? ` Bu ekranda yazı küçük göründüğü için sonuç ${yaz(goz, 2)} ile çarpılır: ${yaz(Math.min(max, Math.max(min, ham)) * goz)} px.` : ''}`
}

function incTablosu() {
  const tvOlcek = $('#tv-olcek').checked
  const secilen = $('#uzaklik').valueAsNumber
  const yogunluk = YOGUNLUK[urun]
  const rol = ROLLER.find(([id]) => id === $('#rol').value)
  const px = (e) => boyut(rol[2], e.w, { yogunluk, tv: e.tv && tvOlcek })
  const olcut = gorunenAci(px(REFERANS) * pikselMm(REFERANS), REFERANS.uzaklik)
  bas($$('[data-grup]'), (b) => b.dataset.grup === grup)
  $('#tv-olcek-alan').hidden = grup !== 'Televizyon'
  $('#inc-aciklama').textContent = `${URUNLER.find(([id]) => id === urun)[1]} sayfasında “${rol[1]}” yazısı. Ürünü ve etiketi yukarıdan değiştirebilirsiniz.`
  $('#ekranlar').innerHTML = EKRANLAR.filter((e) => e.grup === grup).map((e) => {
    const cm = secilen >= 10 ? secilen : e.uzaklik
    const goz = $('#buyut').checked ? gozKati({ ...e, tv: e.tv && tvOlcek }, { yogunluk, uzaklik: cm }) : 1
    const mm = px(e) * goz * pikselMm(e)
    const oran = gorunenAci(mm, cm) / olcut
    return `<tr><th scope="row" class="font-semibold">${adi(e)}</th><td>${e.panel.join(' × ')}</td><td>${e.w} px</td><td>${yaz(px(e) * goz)} px${goz > 1 ? ` <span class="t-small text-ikincil">(${yaz(px(e))} × ${yaz(goz, 2)})</span>` : ''}</td><td>${yaz(mm)} mm</td><td>${yaz(cm)} cm</td><td><span aria-hidden="true" class="inline-block font-bold" style="min-width:2.6em;font-size:${oran.toFixed(3)}em;line-height:1">Aa</span> %${Math.round(oran * 100)}</td></tr>`
  }).join('')
}

function ciz() {
  // Yatay ekranlar (laptop, monitör, TV) gerçek en boy oranıyla, tek ekran olarak gösterilir.
  const en = sahne.clientWidth, tavan = Math.max(380, innerHeight * 0.85)
  const yatay = ekran && ekran.panel[0] > ekran.panel[1]
  const yukseklik = yatay ? (genislik * ekran.panel[1]) / ekran.panel[0] : 0
  const oran = Math.min(1, en / genislik, yatay ? tavan / yukseklik : 1)
  const boy = yatay ? yukseklik * oran : Math.min(tavan, 800)
  sahne.style.height = `${boy}px`
  Object.assign(cerceve.style, {
    width: `${genislik}px`, height: `${boy / oran}px`,
    left: `${(en - genislik * oran) / 2}px`, transform: `scale(${oran})`,
  })
  $('#olcek-notu').textContent = oran < 1 ? `Çerçeve sığsın diye gerçek boyutunun %${Math.round(oran * 100)} kadarında gösteriliyor.` : 'Çerçeve gerçek boyutunda.'
  $('#ekran-bilgi').innerHTML = ekran
    ? `<strong>${ekran.grup}, ${adi(ekran)}</strong> · panel ${ekran.panel.join(' × ')} · sayfa ${genislik} px · ${tv ? 'TV ölçeği' : 'monitör ölçeği'}${buyutme() > 1 ? ` · yazı %${Math.round(buyutme() * 100 - 100)} büyütüldü` : ''}`
    : `<strong>${genislik} px</strong> genişlikte sayfa · ${tv ? 'TV ölçeği' : 'monitör ölçeği'} · mm değerleri en yakın ekrana göre: ${enYakin(genislik, tv).grup}, ${adi(enYakin(genislik, tv))}`
  $('#ekran').value = ekran ? EKRANLAR.indexOf(ekran) : ''
  $('#tam-ekran').href = `./ornek/${urun}.html${tv ? '?ekran=tv' : ''}`
  kaydirici.value = genislik
  kaydirici.setAttribute('aria-valuetext', `${genislik} piksel`)
  if (document.activeElement !== sayi) sayi.value = genislik
  cerceveyiOlc()
  formuluYaz()
}
/** Genişliği elle değiştirmek ekran seçimini kaldırır, TV ölçeği seçiliyse korunur. */
function ayarla(w) {
  if (!Number.isFinite(w)) return
  genislik = Math.round(Math.min(EN, Math.max(EKRAN.dar, w)))
  ekran = null
  ciz()
}

/* Oynatma: yalnız kullanıcı başlatır, aynı düğme durdurur */
const oynat = $('#oynat'), SURE = 9000
let kare = 0
function dur() {
  cancelAnimationFrame(kare)
  kare = 0
  oynat.textContent = '4K’dan telefona küçült'
}
oynat.addEventListener('click', () => {
  if (kare) return dur()
  oynat.textContent = 'Durdur'
  tv = false // TV ölçeği 960 pikselden küçükte değişmez
  let ilk
  const adim = (t) => {
    ilk ??= t
    const p = Math.min(1, (t - ilk) / SURE)
    ayarla(EKRAN.dev * (EKRAN.dar / EKRAN.dev) ** p)
    if (p < 1) kare = requestAnimationFrame(adim)
    else dur()
  }
  kare = requestAnimationFrame(adim)
})

kaydirici.addEventListener('input', () => { dur(); ayarla(+kaydirici.value) })
sayi.addEventListener('input', () => {
  dur()
  const w = sayi.valueAsNumber
  if (w >= EKRAN.dar && w <= EN) ayarla(w) // yazarken yarım sayıya atlamasın
})
sayi.addEventListener('change', () => { if (sayi.valueAsNumber !== genislik) ayarla(sayi.valueAsNumber); sayi.value = genislik })
$('#ekran').addEventListener('change', (e) => {
  dur()
  if (e.target.value === '') return ayarla(genislik)
  ekran = EKRANLAR[e.target.value]
  genislik = ekran.w
  tv = ekran.tv
  grup = ekran.grup
  ciz()
  incTablosu()
})
$('#urun').addEventListener('change', (e) => {
  urun = e.target.value
  cerceve.contentWindow.location.replace(new URL(`./ornek/${urun}.html`, location.href))
  incTablosu()
})
$$('[data-mod]').forEach((b) => b.addEventListener('click', () => {
  mod = b.dataset.mod
  bas($$('[data-mod]'), (d) => d === b)
  ciz()
}))
$('#kumeler').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kume]')
  if (!b) return
  kume = b.dataset.kume
  kumeyiKur()
  cerceveyiOlc()
  // Yalnız çerçevenin içi kayar, ana sayfa yerinde kalır.
  const ilk = belge().querySelector(KUMELER.find(([ad]) => ad === kume)[1].map(([id]) => `.t-${id}:not(body)`).join(','))
  if (ilk) cerceve.contentWindow.scrollTo(0, ilk.getBoundingClientRect().top + cerceve.contentWindow.scrollY - 40)
})
$('#isaretle').addEventListener('change', () => hazir() && isaretle())
$('#rol').addEventListener('change', () => { formuluYaz(); incTablosu() })
$('#gruplar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-grup]')
  if (b) { grup = b.dataset.grup; incTablosu() }
})
$('#uzaklik').addEventListener('input', incTablosu)
$('#tv-olcek').addEventListener('change', incTablosu)
$('#buyut').addEventListener('change', () => { ciz(); incTablosu() })

cerceve.addEventListener('load', cerceveyiKur)
new ResizeObserver(ciz).observe(sahne)
addEventListener('resize', () => { ekranimiGoster(ekranim); ciz() })
$('#urun').value = urun // tarayıcı geri gelince eski seçimi hatırlamasın
if (ekranim) { $('#ekranim-inc').value = ekranim.inc; $('#ekranim-uzaklik').value = ekranim.uzaklik }
ekranimiGoster(ekranim)
cerceveyiKur()
ciz()
incTablosu()
