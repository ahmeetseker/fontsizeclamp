// Metin kümeleri. Her rol: [id, ad, basamak]. Basamak sayıysa boyut üst öğeye göredir (em).
// id, örnek sayfalardaki data-rol ve .t-<id> sınıfıdır.
export const KUMELER = [
  ['Headings', [['display', 'Vitrin başlığı', 'vitrin'], ['h1', 'h1', 'h1'], ['h2', 'h2', 'h2'], ['h3', 'h3', 'h3'], ['h4', 'h4', 'h4'], ['h5', 'h5', 'h5'], ['h6', 'h6', 'h6']]],
  ['Sub-title', [['hgroupSub', 'hgroup p', 'giris'], ['lead', 'Giriş (lead)', 'giris'], ['overline', 'Üst etiket', 'kucuk']]],
  ['Body', [['body', 'body', 'govde'], ['paragraph', 'p', 'govde'], ['long', 'article p', 'uzun'], ['notification', 'Bildirim', 'govde'], ['legal', 'Yasal metin', 'kucuk'], ['caption', 'İkincil metin', 'kucuk'], ['small', 'small', 'kucuk'], ['address', 'address', 'govde']]],
  ['Interface', [['button', 'button', 'arayuz'], ['cta', 'Büyük düğme', 'uzun'], ['link', 'a', 1], ['input', 'input', 'arayuz'], ['textarea', 'textarea', 'arayuz'], ['label', 'label', 'arayuz'], ['legend', 'legend', 'arayuz'], ['option', 'option', 'arayuz'], ['optgroup', 'optgroup', 'arayuz'], ['output', 'output', 'arayuz'], ['summary', 'summary', 'arayuz'], ['helper', 'Yardım / hata', 'kucuk'], ['nav', 'Menü', 'arayuz'], ['tab', 'Sekme', 'arayuz'], ['breadcrumb', 'Sayfa yolu', 'kucuk'], ['menuItem', 'Menü seçeneği', 'arayuz'], ['tooltip', 'İpucu', 'kucuk'], ['filterChip', 'Filtre', 'kucuk'], ['footer', 'Alt bağlantı', 'kucuk']]],
  ['Data', [['th', 'th', 'arayuz'], ['td', 'td', 'arayuz'], ['tcaption', 'caption', 'kucuk'], ['time', 'time', 1], ['data', 'data', 1], ['kpi', 'Gösterge', 'rakam'], ['kpiLabel', 'Gösterge etiketi', 'kucuk'], ['delta', 'Değişim', 'kucuk'], ['stat', 'İstatistik', 'vitrin'], ['badge', 'Rozet', 'kucuk'], ['chartTitle', 'Grafik başlığı', 'h4'], ['axis', 'Grafik ekseni', 'kucuk'], ['chartLegend', 'Grafik açıklaması', 'kucuk'], ['dataLabel', 'Grafik değeri', 'kucuk'], ['emptyTitle', 'Boş durum', 'h5']]],
  ['Commerce', [['categoryTitle', 'Kategori', 'h3'], ['productTitle', 'Ürün kartı', 'h6'], ['productDetail', 'Ürün detayı', 'h3'], ['price', 'Fiyat', 'rakam'], ['oldprice', 'Eski fiyat', 'arayuz'], ['shipping', 'Kargo bilgisi', 'kucuk'], ['rating', 'Değerlendirme', 'arayuz']]],
  ['Conversation', [['chatMessage', 'Mesaj', 'govde'], ['chatMeta', 'Mesaj bilgisi', 'kucuk'], ['promptInput', 'Komut girdisi', 'arayuz'], ['toolStep', 'Araç adımı', 'kucuk'], ['decisionTitle', 'Onay başlığı', 'h6'], ['suggestion', 'Öneri', 'kucuk'], ['citation', 'Kaynak', 'kucuk']]],
  ['Editorial', [['quote', 'blockquote', 'giris'], ['li', 'li', 'govde'], ['dt', 'dt', 'govde'], ['dd', 'dd', 'govde'], ['figcaption', 'figcaption', 'kucuk'], ...['strong', 'b', 'em', 'i', 'mark', 'span', 'abbr', 'cite', 'dfn', 'q', 'del', 'ins', 's', 'u', 'bdi', 'bdo', 'ruby'].map((e) => [e, e, 1]), ['sub', 'sub', 0.75], ['sup', 'sup', 0.75], ['rt', 'rt', 0.6]]],
  ['Technical', [['pre', 'pre', 'kucuk'], ['code', 'code', 0.95], ['kbd', 'kbd', 0.95], ['samp', 'samp', 0.95], ['var', 'var', 1]]],
]
export const ROLLER = KUMELER.flatMap(([, r]) => r)

export const URUNLER = [
  ['html', 'HTML', 'rahat'], ['saas', 'SaaS', 'yogun'], ['marketing', 'Marketing', 'rahat'],
  ['eticaret', 'E-ticaret', 'rahat'], ['bi', 'BI', 'yogun'], ['ai', 'AI', 'yogun'],
]
