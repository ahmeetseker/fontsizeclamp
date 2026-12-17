# Akışkan yazı

CSS `clamp()` ile yazı boyutunun 320 pikselden 3840 piksele kendiliğinden değiştiğini gösteren deneme sayfası.
Canlı: https://ahmeetseker.github.io/fontsizeclamp/

Tailwind CSS 3 ve [fluid-tailwind](https://fluid.tw/) kullanır (eklenti Tailwind 4'ü desteklemez).

- Bütün boyut kararları `src/olcek.js` dosyasındadır. Tailwind ayarı, sayfa ve testler oradan okur.
- `npm run dev` geliştirme, `npm test` ölçek testleri, `npm run test:e2e` tarayıcı ve axe testleri (önce `npx playwright install chromium`).
