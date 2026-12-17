import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { OLCEK, boyut } from '../src/olcek.js'

const GENISLIKLER = [320, 393, 820, 1440, 1919, 1920, 2560, 3840]
const px = (l) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))

test('tarayıcının boyutu formülle aynı', async ({ page }) => {
  await page.goto('/ornek.html')
  for (const w of GENISLIKLER) {
    await page.setViewportSize({ width: w, height: 900 })
    for (const rol of Object.keys(OLCEK)) {
      const l = rol === 'govde' ? page.locator('body') : page.locator(rol === 'buton' ? '.buton' : `.t-${rol}`).first()
      expect(Math.abs((await px(l)) - boyut(rol, w)), `${rol} ${w}`).toBeLessThan(0.1)
    }
  }
})

for (const yol of ['/', '/ornek.html']) for (const tema of ['light', 'dark'])
  test(`axe WCAG 2.2 AA ve yatay taşma: ${yol} ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema })
    await page.goto(yol)
    for (const w of [320, 1440, 3840]) {
      await page.setViewportSize({ width: w, height: 900 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${w}`).toBeLessThanOrEqual(0)
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
  })

test('metin aralığı artınca yazı kesilmez (1.4.12)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  for (const yol of ['/', '/ornek.html']) {
    await page.goto(yol)
    await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect(await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,button,a,dd,li')].filter((e) => getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent))).toEqual([])
  }
})

test('deney: ekran, sayı, klavye, sabit mod ve oynatma', async ({ page }) => {
  const hatalar = []
  page.on('pageerror', (e) => hatalar.push(e.message))
  page.on('console', (m) => m.type() === 'error' && hatalar.push(m.text()))
  await page.goto('/')
  const h1 = page.locator('[data-rol=h1]')
  await page.getByRole('button', { name: '4K tam genişlik' }).click()
  await expect(h1).toHaveText('75')
  expect(await page.frames()[1].evaluate(() => innerWidth)).toBe(3840)
  await page.getByLabel('Piksel yazın').fill('320')
  await expect(h1).toHaveText('36')
  await page.getByRole('button', { name: 'Sabit px' }).click()
  for (const [rol, o] of Object.entries(OLCEK)) await expect(page.locator(`[data-rol=${rol}]`)).toHaveText(String(o.px[1]))
  await page.getByRole('button', { name: 'Akışkan' }).click()
  await page.getByLabel('Ekran genişliği').press('ArrowRight')
  await expect(page.locator('#hesap')).toContainText('321 px')
  await page.getByLabel('Piksel yazın').fill('99999')
  await page.getByLabel('Piksel yazın').press('Tab')
  await expect(page.getByLabel('Piksel yazın')).toHaveValue('3840')
  await page.locator('#oynat').click()
  await page.waitForTimeout(400)
  await page.locator('#oynat').click()
  const w = await page.locator('#genislik').inputValue()
  expect(+w).toBeGreaterThan(320)
  await page.waitForTimeout(200)
  expect(await page.locator('#genislik').inputValue()).toBe(w)
  expect(hatalar).toEqual([])
})
