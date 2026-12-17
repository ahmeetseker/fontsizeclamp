# Akışkan yazı

CSS `clamp()` ile yazı boyutunun 3840 pikselden 320 piksele kendiliğinden değiştiğini gösteren deneme sayfası.
Canlı: https://ahmeetseker.github.io/fontsizeclamp/

Tailwind CSS 3 ve [fluid-tailwind](https://fluid.tw/) kullanır (eklenti Tailwind 4'ü desteklemez).

- `src/olcek.js`: en büyük ekranın (3840 px) px kararları, gövde yazısının küçülme yolu ve küçük ekranların bunlardan türetilmesi (rahat, yoğun ve TV ölçeği). Tailwind ayarı, CSS, sayfa ve testler buradan okur.
- `src/roller.js`: metin kümeleri ve her etiketin hangi boyutu kullandığı. `postcss.config.js` bu iki dosyadan `.t-*` sınıflarını üretir.
- `src/ekranlar.js`: telefon, tablet, laptop, monitör ve TV listesi (inç, panel, sayfa genişliği, tipik uzaklık).
- `src/goz.js`: inç bilinince, gövde yazısı 24 inç monitördekinden küçük görünen ekranda bütün yazıları büyüten `--goz` katsayısı (1 ile 1,5 arası).
- `ornek/`: HTML, SaaS, Marketing, E-ticaret, BI ve AI örnek sayfaları. `?ekran=tv` TV ölçeğini açar.
- `npm run dev` geliştirme, `npm test` ölçek testleri, `npm run test:e2e` tarayıcı ve axe testleri (önce `npx playwright install chromium`).
