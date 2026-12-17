# Akışkan yazı

CSS `clamp()` ile yazı boyutunun 320 pikselden 3840 piksele kendiliğinden değiştiğini gösteren deneme sayfası.
Canlı: https://ahmeetseker.github.io/fontsizeclamp/

Tailwind CSS 3 ve [fluid-tailwind](https://fluid.tw/) kullanır (eklenti Tailwind 4'ü desteklemez).

- `src/olcek.js`: bütün px kararları (rahat ve yoğun ölçek, TV ölçeği). Tailwind ayarı, CSS, sayfa ve testler buradan okur.
- `src/roller.js`: metin kümeleri ve her etiketin hangi boyutu kullandığı. `postcss.config.js` bu iki dosyadan `.t-*` sınıflarını üretir.
- `src/ekranlar.js`: telefon, tablet, laptop, monitör ve TV listesi (inç, panel, sayfa genişliği, tipik uzaklık).
- `ornek/`: HTML, SaaS, Marketing, E-ticaret, BI ve AI örnek sayfaları. `?ekran=tv` TV ölçeğini açar.
- `npm run dev` geliştirme, `npm test` ölçek testleri, `npm run test:e2e` tarayıcı ve axe testleri (önce `npx playwright install chromium`).
