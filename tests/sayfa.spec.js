import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { boyut, pxler } from '../src/olcek.js'
import { EN_COK, gozKati } from '../src/goz.js'
import { EKRANLAR } from '../src/ekranlar.js'
import { KUMELER, ROLLER, URUNLER } from '../src/roller.js'

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const tasma = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const SAYFALAR = ['/', ...URUNLER.map(([id]) => `/ornek/${id}.html`)]

for (const [id, , yogunluk] of URUNLER) test(`${id}: tarayıcının boyutu formülle aynı (monitör ve TV)`, async ({ page }) => {
  for (const tv of [false, true]) {
    await page.goto(`/ornek/${id}.html${tv ? '?ekran=tv' : ''}`)
    for (const w of tv ? [960, 1280, 1920, 3840] : [320, 393, 820, 1440, 1919, 1920, 2200, 2559, 2560, 3200, 3840, 5120]) {
      await page.setViewportSize({ width: w, height: 900 })
      const px = await page.evaluate((r) => r.flatMap(([rol]) => [...document.querySelectorAll(`.t-${rol}`)].map((e) => [rol, parseFloat(getComputedStyle(e).fontSize)])), ROLLER)
      expect(px.length).toBeGreaterThan(60)
      for (const [rol, o] of px) {
        const adim = ROLLER.find(([r]) => r === rol)[2]
        if (typeof adim === 'string') expect(Math.abs(o - boyut(adim, w, { yogunluk, tv })), `${rol} ${w} tv:${tv} ${o}`).toBeLessThan(w * 0.00005 + 0.03) // fluid-tailwind vw payını girdilerin ondalık sayısına (en az iki hane) yuvarlar, sapma en çok 0,005vw
        else expect(o, `${rol} ${w}`).toBeGreaterThanOrEqual(12)
      }
    }
  }
})

for (const yol of SAYFALAR) for (const tema of ['light', 'dark'])
  test(`axe WCAG 2.2 AA ve yatay taşma: ${yol} ${tema}`, async ({ page }) => {
    test.setTimeout(90000)
    await page.emulateMedia({ colorScheme: tema })
    for (const [w, ek] of [[320, ''], [820, ''], [1440, ''], [3840, ''], [1920, '?ekran=tv'], [960, '?ekran=tv']]) {
      await page.setViewportSize({ width: w, height: 900 })
      await page.goto(yol + ek)
      expect(await tasma(page), `${w}${ek}`).toBeLessThanOrEqual(0)
      const r = await new AxeBuilder({ page }).withTags(WCAG).analyze()
      expect(r.violations.map((v) => [w, v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
  })

test('metin aralığı artınca sayfa taşmaz (1.4.12)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  for (const yol of SAYFALAR) {
    await page.goto(yol)
    await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' })
    expect(await tasma(page), yol).toBeLessThanOrEqual(0)
  }
})

test('en yüksek büyütmede sayfa taşmaz, metin aralığı artınca da', async ({ page }) => {
  for (const yol of SAYFALAR) for (const [w, ek] of [[320, ''], [375, ''], [744, ''], [1024, ''], [1440, ''], [2560, ''], [960, '?ekran=tv'], [1920, '?ekran=tv'], [3840, '?ekran=tv']]) {
    await page.setViewportSize({ width: w, height: 900 })
    await page.goto(yol + ek)
    await page.evaluate((k) => document.documentElement.style.setProperty('--goz', k), EN_COK)
    expect(await tasma(page), `${yol} ${w}${ek}`).toBeLessThanOrEqual(0)
    await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' })
    if (w === 320) expect(await tasma(page), `${yol} aralıklı`).toBeLessThanOrEqual(0)
  }
})

test('kendi ekranım: inç girilince yazı büyür, hatırlanır, kaldırılır', async ({ browser }) => {
  // 17,3 inç Full HD laptop
  const baglam = await browser.newContext({ viewport: { width: 1920, height: 900 }, screen: { width: 1920, height: 1080 } })
  const page = await baglam.newPage()
  const govde = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))
  const e = EKRANLAR.find((x) => x.inc === 17.3)
  const beklenen = 20 * gozKati(e)
  await page.goto('/')
  expect(await govde()).toBeCloseTo(20, 0)
  await page.getByLabel('Ekranınız kaç inç?').fill('17.3')
  await page.getByRole('button', { name: 'Yazıları ayarla' }).click()
  await expect(page.locator('#ekranim-sonuc')).toContainText('%27 büyütüldü')
  expect(Math.abs((await govde()) - beklenen)).toBeLessThan(0.2)
  const r = await new AxeBuilder({ page }).withTags(WCAG).analyze()
  expect(r.violations.map((v) => v.id)).toEqual([])
  // Yeniden açılışta ve örnek sayfada geçerli. Pencere daralınca katsayı yeniden hesaplanır, göze görünen boyut korunur.
  await page.goto('/ornek/html.html')
  expect(Math.abs((await govde()) - beklenen)).toBeLessThan(0.2)
  await page.setViewportSize({ width: 320, height: 900 })
  await expect.poll(async () => Math.abs((await govde()) - 24)).toBeLessThan(0.2) // 16 × 1,5 tavanı
  await page.setViewportSize({ width: 1400, height: 900 })
  await expect.poll(async () => Math.abs((await govde()) - beklenen)).toBeLessThan(0.2)
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto('/')
  await expect(page.getByLabel('Ekranınız kaç inç?')).toHaveValue('17.3')
  // Deneydeki çerçeve ziyaretçinin değil, seçilen ekranın katsayısını kullanır.
  await expect(page.locator('[data-olcum=h1]')).toHaveText('104')
  await page.getByRole('button', { name: 'Ayarı kaldır' }).click()
  expect(await govde()).toBeCloseTo(20, 0)
  await page.reload()
  expect(await govde()).toBeCloseTo(20, 0)
  // Bozuk kayıt sayfayı bozmaz
  await page.evaluate(() => localStorage.setItem('akiskan-yazi-ekran', '{"inc":"x"}'))
  await page.reload()
  expect(await govde()).toBeCloseTo(20, 0)
  await baglam.close()
})

test('deney: ürün, ekran, küme, sabit mod, oynatma ve inç tablosu', async ({ page }) => {
  const hatalar = []
  page.on('pageerror', (e) => hatalar.push(e.message))
  page.on('console', (m) => m.type() === 'error' && hatalar.push(m.text()))
  await page.goto('/')
  const olcum = (id) => page.locator(`[data-olcum=${id}]`)
  const ekran = async (ad) => page.locator('#ekran').selectOption({ label: ad })
  const tr = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 })

  // En büyük yaygın ekranla açılır
  await expect(olcum('h1')).toHaveText('104')
  const h1 = tr(pxler('h1')[1])
  // Aynı 1920 px sayfa: 24 ve 27 inç monitörde px aynı, mm farklı
  await ekran('24 inç Full HD · 1920 px')
  const mm24 = await page.locator('[data-mm=h1]').textContent()
  await ekran('27 inç Full HD · 1920 px')
  await expect(olcum('h1')).toHaveText(h1)
  expect(await page.locator('[data-mm=h1]').textContent()).not.toBe(mm24)
  // Küçük monitörde yazı büyütülür, kutu kapatılınca clamp() değerine döner
  await ekran('21,5 inç Full HD · 1920 px')
  const goz = gozKati(EKRANLAR.find((e) => e.inc === 21.5))
  expect(goz).toBeGreaterThan(1.1)
  await expect.poll(async () => Math.abs(parseFloat((await olcum('h1').textContent()).replace(',', '.')) - pxler('h1')[1] * goz)).toBeLessThan(0.2)
  await expect(page.locator('#hesap')).toContainText('ile çarpılır')
  await page.getByLabel('Küçük görünen yazıyı büyüt').uncheck()
  await expect(olcum('h1')).toHaveText(h1)
  await page.getByLabel('Küçük görünen yazıyı büyüt').check()
  // 55 inç TV: aynı genişlik, TV ölçeği
  await ekran('55 inç 4K · 1920 px')
  await expect(olcum('h1')).toHaveText(tr(pxler('h1', { tv: true })[1]))
  expect(await page.frames()[1].evaluate(() => [innerWidth, innerHeight])).toEqual([1920, 1080])
  await expect(page.locator('#tam-ekran')).toHaveAttribute('href', './ornek/html.html?ekran=tv')

  // Her üründe bütün kümeler açılır ve ölçülür
  for (const [id, , yogunluk] of URUNLER) {
    await page.locator('#urun').selectOption(id)
    await expect.poll(() => page.frames()[1].url()).toContain(`/ornek/${id}.html`)
    await page.getByRole('button', { name: 'Headings' }).click()
    await expect(olcum('h1')).toHaveText(tr(pxler('h1', { yogunluk, tv: true })[1]))
    const kumeler = await page.locator('[data-kume]').allTextContents()
    expect(kumeler).toEqual(KUMELER.map(([ad]) => ad).filter((ad) => (ad !== 'Commerce' || id === 'eticaret') && (ad !== 'Conversation' || id === 'ai')))
    for (const k of kumeler) {
      await page.locator(`[data-kume="${k}"]`).click()
      for (const t of await page.locator('[data-olcum]').allTextContents()) expect(t).toMatch(/^\d+(,\d)?$/)
    }
  }
  await page.locator('#urun').selectOption('marketing')
  await page.getByRole('button', { name: 'Headings' }).click()
  await page.getByLabel('Kümeyi sayfada işaretle').check()
  expect(await page.frames()[1].locator('[data-isaret]').count()).toBeGreaterThan(5)

  // Elle genişlik TV ölçeğini korur, mm boş kalmaz
  await page.getByLabel('Piksel yazın').fill('1900')
  await expect(page.locator('#ekran-bilgi')).toContainText('TV ölçeği')
  await ekran('24 inç Full HD · 1920 px')
  await page.getByLabel('Piksel yazın').fill('3840')
  await expect(olcum('h1')).toHaveText('104')
  await expect(page.locator('[data-cok=h1]')).toHaveText('104')
  await expect(page.locator('[data-mm=h1]')).toHaveText(/^\d+(,\d)?$/)
  await page.getByLabel('Piksel yazın').fill('320')
  await expect(olcum('h1')).toHaveText(tr(pxler('h1')[0]))
  await expect(page.locator('#ekran')).toHaveValue('')
  await page.getByRole('button', { name: 'Sabit px' }).click()
  await expect(olcum('h1')).toHaveText(h1)
  await page.getByRole('button', { name: 'Akışkan' }).click()
  await page.getByLabel('Sayfa genişliği').press('ArrowRight')
  await expect(page.locator('#hesap')).toContainText('321 px')
  await page.getByLabel('Piksel yazın').fill('99999')
  await page.getByLabel('Piksel yazın').press('Tab')
  await expect(page.getByLabel('Piksel yazın')).toHaveValue('5120')
  await page.locator('#oynat').click()
  await page.waitForTimeout(400)
  await page.locator('#oynat').click()
  const w = await page.locator('#genislik').inputValue()
  expect(+w).toBeLessThan(3840)
  expect(+w).toBeGreaterThan(1000)
  await page.waitForTimeout(200)
  expect(await page.locator('#genislik').inputValue()).toBe(w)

  // İnç tablosu
  await page.getByRole('button', { name: 'Monitör' }).click()
  await expect(page.locator('#ekranlar tr')).toHaveCount(15)
  await expect(page.locator('#ekranlar tr').first()).toContainText('49 inç')
  await expect(page.getByLabel('TV ölçeğini kullan')).toBeHidden()
  // Paragraf hiçbir ekranda 24 inç monitördekinden küçük görünmez
  await page.locator('#rol').selectOption('paragraph')
  for (const g of ['Monitör', 'Laptop', 'Tablet', 'Telefon', 'Televizyon']) {
    await page.getByRole('button', { name: g, exact: true }).click()
    for (const t of await page.locator('#ekranlar td:last-child').allTextContents()) expect(+t.split('%')[1], `${g} ${t}`).toBeGreaterThanOrEqual(100)
  }
  const olcekli = await page.locator('#ekranlar').textContent()
  await page.getByLabel('TV ölçeğini kullan').uncheck()
  expect(await page.locator('#ekranlar').textContent()).not.toBe(olcekli)
  await page.getByLabel('Uzaklık (cm)').fill('500')
  await expect(page.locator('#ekranlar tr').first()).toContainText('500 cm')
  expect(hatalar).toEqual([])
})

test('TV: BI ve SaaS panosu ilk ekranı doldurur', async ({ page }) => {
  // Son sütun: listedeki en yüksek TV büyütmesi (32 inç Full HD, 55 inç ölçeksiz)
  for (const [width, height, goz] of [[1920, 1080, 1], [960, 540, 1], [3840, 2160, 1], [1920, 1080, 1.08], [3840, 2160, 1.25]]) {
    await page.setViewportSize({ width, height })
    for (const id of ['bi', 'saas']) {
      await page.goto(`/ornek/${id}.html?ekran=tv`)
      await page.evaluate((k) => document.documentElement.style.setProperty('--goz', k), goz)
      const o = await page.evaluate(() => {
        const k = (s) => [...document.querySelectorAll(s)].at(-1).getBoundingClientRect()
        const kart = k('.t-kpi').right - document.querySelector('.t-kpi').getBoundingClientRect().left
        return { eksen: k('.pv-app .t-axis').bottom, kart, kpiTasma: [...document.querySelectorAll('.t-kpi')].some((e) => e.scrollWidth > e.clientWidth + 1 || e.getClientRects().length > 1) }
      })
      expect(o.kpiTasma, `${id} ${width}`).toBe(false)
      expect(o.kart, `${id} ${width}`).toBeGreaterThan(width * 0.7)
      if (id === 'bi') {
        expect(o.eksen, `${width}`).toBeLessThanOrEqual(height)
        expect(o.eksen, `${width}`).toBeGreaterThan(height * 0.9)
      }
    }
  }
})

test('BI grafiğinde çubuk boyu değerle orantılı', async ({ page }) => {
  for (const ek of ['', '?ekran=tv']) for (const width of [320, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1080 })
    await page.goto(`/ornek/bi.html${ek}`)
    const oran = await page.locator('.pv-bars > div').evaluateAll((d) => d.map((e) => e.querySelector('i').getBoundingClientRect().height / parseFloat(e.textContent.replace(',', '.'))))
    expect(Math.max(...oran) / Math.min(...oran), `${width}${ek}`).toBeLessThan(1.02)
  }
})
