import test from 'node:test'
import assert from 'node:assert/strict'
import { OLCEK, boyut, enDusukKat } from '../src/olcek.js'

test('yazı genişlik arttıkça küçülmez, uçlarda karar değerindedir', () => {
  for (const [rol, { px }] of Object.entries(OLCEK)) {
    ;[320, 1920, 3840].forEach((w, i) => assert.ok(Math.abs(boyut(rol, w) - px[i]) < 1e-9))
    assert.equal(boyut(rol, 200), px[0])
    assert.ok(Math.abs(boyut(rol, 6000) - px[2]) < 1e-9)
    for (let w = 321; w <= 3840; w++) assert.ok(boyut(rol, w) >= boyut(rol, w - 1) - 1e-9, `${rol} ${w}`)
  }
})
test('başlık sırası her genişlikte korunur', () => {
  const h = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'govde', 'kucuk']
  for (let w = 320; w <= 3840; w += 5) for (let i = 1; i < h.length; i++) assert.ok(boyut(h[i - 1], w) > boyut(h[i], w), `${h[i]} ${w}`)
})
test('WCAG 1.4.4: %300 yakınlaştırmada her yazı en az 2 katına çıkar', () => assert.ok(enDusukKat().kat >= 2))
