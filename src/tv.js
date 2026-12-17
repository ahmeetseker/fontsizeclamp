// clamp() yalnız genişliği görür, ekranın televizyon olduğunu bilemez.
// TV tarayıcıları kendini kullanıcı aracısı metninde tanıtır. ?ekran=tv ile elle de açılır (ör. projeksiyon).
export const tvMi = (ua) => /SMART-?TV|Tizen.*\bTV\b|Web0S|NetCast|BRAVIA|Google ?TV|Android ?TV|Apple ?TV|HbbTV|CrKey|\bAFT[A-Z]/i.test(ua)
if (typeof document !== 'undefined' && (new URLSearchParams(location.search).get('ekran') === 'tv' || tvMi(navigator.userAgent)))
  document.documentElement.dataset.ekran = 'tv'
