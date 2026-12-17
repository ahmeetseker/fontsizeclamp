import { EKRAN, OLCEK, asama, boyut, clampMetni, enDusukKat } from './olcek.js'

const $ = (s) => document.querySelector(s)
const yaz = (n, b = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: b })
const olc = (el) => parseFloat(getComputedStyle(el).fontSize)

const CIHAZLAR = [['Küçük telefon', 320], ['Telefon', 393], ['Tablet', 820], ['Laptop', 1440], ['Masaüstü / TV', 1920], ['2K monitör', 2560], ['4K tam genişlik', 3840]]
const EKRANLAR = [
  ['iPhone SE (3. nesil)', '750 × 1334', 375],
  ['iPhone 16', '1179 × 2556', 393],
  ['iPad Air 11"', '1640 × 2360', 820],
  ['MacBook Air 13"', '2560 × 1664', 1470],
  ['Full HD monitör', '1920 × 1080', 1920],
  ['4K monitör, %150 ölçek', '3840 × 2160', 2560],
  ['4K monitör, %100 ölçek', '3840 × 2160', 3840],
  ['4K televizyon (çoğu model)', '3840 × 2160', 1920],
]

/* Bu pencerenin kendi ölçümü */
function pencereyiOlc() {
  $('#pencere').textContent = `${innerWidth} px`
  $('#baslik-px').textContent = `${yaz(olc($('#baslik')))} px`
  $('#giris-px').textContent = `${yaz(olc($('#giris-px').parentElement))} px`
}

/* Deney */
const cerceve = $('#cerceve'), sahne = $('#sahne'), kaydirici = $('#genislik'), sayi = $('#genislik-sayi')
let genislik = 393, mod = 'akiskan'

$('#cihazlar').innerHTML = CIHAZLAR.map(([ad, w]) => `<button type="button" class="buton" data-w="${w}">${ad} ${w}</button>`).join('')
$('#olcumler').innerHTML = Object.entries(OLCEK).map(([rol, o]) => `<tr><th scope="row" class="font-normal">${o.ad}</th><td class="text-right font-semibold" data-rol="${rol}"></td></tr>`).join('')
$('#rol').innerHTML = Object.entries(OLCEK).map(([rol, o]) => `<option value="${rol}">${o.ad}</option>`).join('')
$('#ekranlar').innerHTML = EKRANLAR.map(([ad, panel, w]) => `<tr><th scope="row" class="font-semibold">${ad}</th><td>${panel}</td><td>${w} px</td><td>${yaz(boyut('h1', w))} px</td><td>${yaz(boyut('govde', w))} px</td></tr>`).join('')
$('#kat').textContent = `${yaz(Math.floor(enDusukKat().kat * 100) / 100, 2)} kat`

function cerceveyiOlc() {
  const belge = cerceve.contentDocument
  if (!belge?.body) return
  belge.documentElement.dataset.yazi = mod
  for (const hucre of document.querySelectorAll('[data-rol]')) {
    const rol = hucre.dataset.rol
    const el = rol === 'govde' ? belge.body : belge.querySelector(rol === 'buton' ? '.buton' : `.t-${rol}`)
    if (el) hucre.textContent = yaz(cerceve.contentWindow.getComputedStyle(el).fontSize.slice(0, -2) * 1)
  }
}

function formuluYaz() {
  const rol = $('#rol').value
  const { min, max, egim, sabit } = asama(rol, genislik)
  const ham = sabit + egim * genislik
  const parcalar = clampMetni(rol, genislik).slice(6, -1).split(', ')
  const etkin = ham <= min ? 'min' : ham >= max ? 'max' : 'orta'
  ;['min', 'orta', 'max'].forEach((ad, i) => {
    const el = $(`[data-parca=${ad}]`)
    el.textContent = parcalar[i]
    el.dataset.etkin = ad === etkin
  })
  const sonuc = { min: 'En küçük sınırda.', max: 'En büyük sınırda.', orta: `${yaz(min)} ile ${yaz(max)} arasında kaldığı için aynen kullanılır.` }[etkin]
  $('#hesap').textContent = `${genislik} px ekranda: ${yaz(sabit, 2)} px + ekranın %${yaz(egim * 100, 2)} kadarı (${yaz(egim * genislik)} px) = ${yaz(ham)} px. ${sonuc}`
}

function ciz() {
  const en = sahne.clientWidth, boy = sahne.clientHeight
  const oran = Math.min(1, en / genislik)
  Object.assign(cerceve.style, {
    width: `${genislik}px`, height: `${boy / oran}px`,
    left: `${(en - genislik * oran) / 2}px`, transform: `scale(${oran})`,
  })
  $('#olcek-notu').textContent = oran < 1 ? `Çerçeve sığsın diye gerçek boyutunun %${Math.round(oran * 100)} kadarında gösteriliyor.` : 'Çerçeve gerçek boyutunda.'
  kaydirici.value = genislik
  kaydirici.setAttribute('aria-valuetext', `${genislik} piksel, gövde yazısı ${yaz(boyut('govde', genislik))} piksel`)
  if (document.activeElement !== sayi) sayi.value = genislik
  for (const b of document.querySelectorAll('[data-w]')) b.setAttribute('aria-pressed', String(+b.dataset.w === genislik))
  cerceveyiOlc()
  formuluYaz()
}
function ayarla(w) {
  if (!Number.isFinite(w)) return
  genislik = Math.round(Math.min(EKRAN.dev, Math.max(EKRAN.dar, w)))
  ciz()
}

/* Oynatma: yalnız kullanıcı başlatır, aynı düğme durdurur */
const oynat = $('#oynat'), SURE = 9000
let kare = 0
function dur() {
  cancelAnimationFrame(kare)
  kare = 0
  oynat.textContent = '320’den 3840’a oynat'
}
oynat.addEventListener('click', () => {
  if (kare) return dur()
  oynat.textContent = 'Durdur'
  let bas
  const adim = (t) => {
    bas ??= t
    const p = Math.min(1, (t - bas) / SURE)
    ayarla(EKRAN.dar * (EKRAN.dev / EKRAN.dar) ** p)
    if (p < 1) kare = requestAnimationFrame(adim)
    else dur()
  }
  kare = requestAnimationFrame(adim)
})

kaydirici.addEventListener('input', () => { dur(); ayarla(+kaydirici.value) })
sayi.addEventListener('input', () => {
  dur()
  const w = sayi.valueAsNumber
  if (w >= EKRAN.dar && w <= EKRAN.dev) ayarla(w) // yazarken yarım sayıya atlamasın
})
sayi.addEventListener('change', () => { ayarla(sayi.valueAsNumber); sayi.value = genislik })
$('#cihazlar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-w]')
  if (b) { dur(); ayarla(+b.dataset.w) }
})
for (const b of document.querySelectorAll('[data-mod]')) b.addEventListener('click', () => {
  mod = b.dataset.mod
  for (const d of document.querySelectorAll('[data-mod]')) d.setAttribute('aria-pressed', String(d === b))
  ciz()
})
$('#rol').addEventListener('change', formuluYaz)
cerceve.addEventListener('load', ciz)
new ResizeObserver(ciz).observe(sahne)
addEventListener('resize', pencereyiOlc)
pencereyiOlc()
ciz()
