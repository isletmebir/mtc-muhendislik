// Kombi sayfalarındaki "Öne çıkan özellikler". Bilgilerin kaynağı: demirdokum.com.tr ürün sayfaları (Aralık 2026); cümleler ve simgeler bize ait.
// Her satır: [simge, başlık, açıklama]. İlk 6 özellik açık durur, kalanlar "Tüm özellikleri göster" ile açılır.
const FLAME = 'M16 4c1 5 7 8 7 14.5a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5.3 2 1 3 2 3.5C13.5 11 14 7 16 4z', DROP = 'M16 4c4 5.5 8 9.5 8 14.5a8 8 0 0 1-16 0C8 13.5 12 9.5 16 4z';
const ICONS = {
  verim: 'M4 25 10.5 7 17 25M6.3 19h8.4M21 14v11M25 14v11M29 14v11M20 16.5h10M20 22.5h10',
  suverim: 'M4 25 10.5 7 17 25M6.3 19h8.4M25 13c2 3 4 5 4 7.8a4 4 0 0 1-8 0C21 18 23 16 25 13z',
  guc: 'M5 23a11.5 11.5 0 1 1 22 0M16 20l5-7M8.5 17.5l1.5.6M16 9.5V11M23.5 17.5l-1.5.6M11 26h10',
  modulasyon: 'M16 3.5c.8 3.8 5 6 5 10.5a5 5 0 0 1-10 0c0-2.2 1-3.5 2.2-4.7.2 1.5.7 2.2 1.4 2.5C14.2 8.5 14.7 6 16 3.5zM4 25h24M8 21l-4 4 4 4M24 21l4 4-4 4',
  dugme: 'M16 7a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM16 16l4.5-4.5M5 27l1.5-1.5M27 27l-1.5-1.5M16 2.5V4',
  panel: 'M13 19V9.5a2 2 0 0 1 4 0V16l5.5 1.3a2.5 2.5 0 0 1 2 2.9L23.5 27H14l-5-6.5a1.8 1.8 0 0 1 2.7-2.3L13 19.5M9.5 11a5.7 5.7 0 1 1 11 0',
  ekran: 'M4 6h24v16H4zM12 27h8M16 22v5M8.5 11h8M8.5 15h5M21 11v5',
  akilli: 'M13 18V7a3 3 0 0 1 6 0v11a6 6 0 1 1-6 0zM16 12v10M23 8h4M23 12h3M23 16h4',
  esanjor: 'M16 5c6 0 11 2 11 4.5S22 14 16 14 5 12 5 9.5 10 5 16 5zM5 9.5V14c0 2.5 5 4.5 11 4.5S27 16.5 27 14V9.5M5 14v4.5C5 21 10 23 16 23s11-2 11-4.5V14M5 18.5V23c0 2.5 5 4.5 11 4.5S27 25.5 27 23v-4.5',
  pompa: 'M11 4v6M21 4v6M8 10h16v4a8 8 0 0 1-16 0zM16 22v6',
  ses: 'M5 12h5l7-6v20l-7-6H5zM21.5 12.5a5 5 0 0 1 0 7',
  odul: 'M16 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM11 19.5 9 29l7-3.5 7 3.5-2-9.5M12.5 12l2.5 2.5 4.5-4.5',
  kompakt: 'M11 5h15v17H11zM6 5v17M4 7l2-2 2 2M4 20l2 2 2-2M11 27h15M13 25l-2 2 2 2M24 25l2 2-2 2',
  kalite: 'M16 4l10 3.5V15c0 6.5-4 11-10 13.5C10 26 6 21.5 6 15V7.5zM11.5 16l3.2 3.2 6-6.2',
  su: DROP + 'M12 19a4 4 0 0 0 4 4',
  hizlisu: 'M19 5c3.5 5 7 8.5 7 13a7 7 0 0 1-14 0c0-4.5 3.5-8 7-13zM3 13h6M5 18h4M3 23h7',
  guvenlik: 'M9 9h14v14H9zM13 13h6v6h-6zM13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5',
  hava: 'M4 12h14a4 4 0 1 0-4-4M4 17h20a4 4 0 1 1-4 4M4 22h9a3 3 0 1 1-3 3',
  basinc: 'M16 5 29 27H3zM16 13v6.5M16 23v.5',
  boya: 'M6 5h17v7H6zM23 8.5h4V16H15v4M13 20h4v8h-4z',
  cevre: 'M6 26C6 12 13 6 27 5c0 14-5 21-14 21-3 0-5-1.5-5-4.5M6 28c2-7 6-11 13-15',
  bakim: 'M26.5 9.5l-4 4-4-4 4-4a7 7 0 0 0-9 9L5 23a2.8 2.8 0 0 0 4 4l8.5-8.5a7 7 0 0 0 9-9z',
  takvim: 'M5 7h22v20H5zM5 13h22M11 4v5M21 4v5M10 18h3M15 18h3M20 18h2M10 22.5h3M15 22.5h3',
  donma: 'M16 4v24M5.6 10l20.8 12M26.4 10 5.6 22M12.5 6 16 9.5 19.5 6M12.5 26l3.5-3.5 3.5 3.5',
  alev: FLAME + 'M7 28h18',
  fan: 'M16 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16 13.5C12 11 12 5 17 4c4 0 4 5 1 9.7M18.3 17.3c4.2-2.2 9.3 1 7.7 5.7-2 3.5-6.3 1-8.7-4.7M13.7 17.3c-.2 4.7-5.5 7.6-8.7 3.9-2-3.5 2.3-6 8.5-5.2',
  saat: DROP + 'M16 14v5l3 2',
};
export const icon = (k) => {
  if (!ICONS[k]) throw new Error('Simge yok: ' + k);
  return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
};
// birden çok modelde aynı olan özellikler
const steel = ['esanjor', 'Paslanmaz çelik eşanjör', 'Yuvarlak yapısı ısıyı suya iyi aktarır; yakıt tasarrufuna ve uzun ömre katkı sağlar.'];
const smart = ['akilli', 'Akıllı ısıtma', 'Gidiş ve dönüş suyunu ölçer, alevi ve pompayı evin o anki ihtiyacına göre ayarlar.'];
const pump = ['pompa', 'Tasarruflu pompa', 'Hızını tesisatın ihtiyacına göre kendisi ayarlar, az elektrik harcar.'];
const water = ['suverim', 'A sınıfı sıcak su verimi', 'XL kullanım profilinde A sınıfı; sıcak suyu da tasarruflu hazırlar.'];
const quiet = (n) => ['ses', 'Sessiz çalışma', `${n} dB(A)’dan başlayan ses gücüyle yaşam alanını rahatsız etmez.`];
const green = ['cevre', 'Düşük emisyon', 'Yoğuşma teknolojisi sayesinde bacadan çıkan zararlı gaz azdır.'];
const board = ['guvenlik', 'Çift işlemcili ana kart', 'Kontroller iki kademede yapılır, bu da güvenliği artırır.'];
const air = ['hava', 'Otomatik hava tahliyesi', 'Tesisat ilk doldurulurken içeride kalan havayı kendisi atar.'];
const pressure = ['basinc', 'Yüksek basınç uyarısı', 'Tesisatta basınç fazla yükselirse ekranda uyarı gösterir.'];
const paint = ['boya', 'Dayanıklı dış boya', 'Elektrostatik toz boya sıcakta esner, yüzeyde çatlama oluşmasını önler.'];
const compact = ['kompakt', 'Kompakt gövde', '626×400×270 mm ölçüsü ve 25,2 kg’dan başlayan ağırlığıyla dar yerlere de sığar.'];
const mod = (r) => ['modulasyon', `${r} modülasyon`, 'İhtiyaca göre gücünü kısar, gereksiz yakıt harcamaz.'];
const two = ['guc', 'İki kapasite seçeneği', '24 ve 28 kW seçenekleriyle küçük ve orta büyüklükteki evlere uyar.'];
const both = ['odul', 'İki tasarım ödülü', 'Good Design ve Green Good Design ödüllerinin sahibi.'];

export const FEATURES = {
  ademix: [
    ['verim', 'A sınıfı ısıtma verimi', '%93’e varan mevsimsel verimiyle doğalgazı tasarruflu kullanır.'], steel, smart, pump, quiet(53),
    ['odul', 'Good Design ödülü', 'Türkiye’de tasarlanıp üretilen, uluslararası ödüllü tasarım.'],
    ['dugme', 'Çevirmeli düğmeler', 'Sıcak su ve tesisat sıcaklığı ayrı düğmelerden ayarlanır, değerler LCD ekranda görünür.'], mod('1:7'), compact, two,
    ['su', 'Bol sıcak su', '24 kW modelde 11,5, 28 kW modelde 13,4 l/dk sıcak su verir (30 °C artışla).'], water,
    ['kalite', 'Zorlu testlerden geçer', 'DemirDöküm kombiler, 15 yıllık kullanıma karşılık gelen ağır koşullarda denenir.'], board, air, pressure, paint, green],
  vintomix: [
    ['verim', 'A sınıfı ısıtma verimi', '%93’e varan mevsimsel verimiyle doğalgazı tasarruflu kullanır.'], steel, smart, pump, quiet(53),
    ['odul', 'Green Good Design ödülü', 'Sürdürülebilir tasarıma verilen uluslararası ödülün sahibi.'],
    ['panel', 'Dokunmatik panel', 'Düğme yok; sıcaklık ve menüler dokunmatik tuşlarla yönetilir.'], mod('1:7'), compact, two,
    ['ekran', 'Geniş LCD ekran', 'Kombinin durumu ve sıcaklıklar kolayca okunur.'],
    ['su', 'Bol sıcak su', '24 kW modelde 11,5, 28 kW modelde 13,4 l/dk sıcak su verir (30 °C artışla).'], water],
  nitromix: [
    ['verim', 'A sınıfı ısıtma verimi', '%93’e varan mevsimsel verimiyle doğalgazı tasarruflu kullanır.'], steel,
    ['akilli', 'Akıllı ısıtma', 'Gidiş ve dönüş suyunu ölçer, alevi evin o anki ihtiyacına göre ayarlar.'], 
    ['hizlisu', 'Hızlı sıcak su', 'Debi sensörü musluğun açıldığını hemen algılar, boşa akan suyu azaltır.'], quiet(51), both,
    ['guc', 'Üç kapasite seçeneği', '24, 28 ve 35 kW seçenekleri küçük ve büyük evlere uyar.'],
    ['dugme', 'Kolay kullanım', 'LCD ekran ve çevirmeli düğme; ısıtma, sıcak su ve basınç tek bakışta görülür.'], pump,
    ['fan', 'Ayarlı fan', 'Fan hızını sıcaklık ihtiyacına göre değiştirir; verimi artırır, sesi azaltır.'], water, green],
  'nitromix-ioni': [
    ['alev', 'ioni teknolojisi', 'Alevi sürekli izler, hava ve gaz karışımını gaz kalitesine göre ayarlar.'], mod('1:10'),
    ['verim', '%94 mevsimsel verim', 'DemirDöküm MiGo Connect oda termostatıyla sistem verimi %98’e, sınıfı A+’ya çıkar.'],
    ['su', 'Bol sıcak su', '28 ve 34 kW modellerde 17 l/dk sıcak su verir (30 °C artışla).'], steel, quiet(52),
    ['bakim', 'Kolay bakım', 'Servis işlemleri yalnızca ön kapak açılarak yapılır, dar yerde bile rahattır.'],
    ['guc', 'Üç kapasite seçeneği', '24, 28 ve 34 kW seçenekleri küçük ve büyük evlere uyar.'],
    ['ekran', 'Geniş dijital ekran', 'Dokunmatik tuşlar ve ayrıntılı menüyle yönetilir.'], smart, pump, both, board, air, pressure, paint, green],
  isomix: [
    ['hizlisu', '23 l/dk sıcak su', 'İçindeki 42 litrelik boyler sıcak suyu hazır tutar. Beş model içinde en yüksek debi.'],
    ['verim', '%94 mevsimsel verim', 'DemirDöküm MiGo oda termostatlarıyla sistem verimi %98’e, sınıfı A+’ya çıkar.'],
    ['alev', 'FlameFit teknolojisi', 'Hava ve gaz karışımını gaz kalitesine göre ayarlar, yakıt tasarrufu sağlar.'],
    ['ses', '47 dB(A) ses gücü', 'Beş model içinde en düşük ses gücü değeri.'],
    ['ekran', 'Renkli TFT ekran', 'Yazılı bilgilendirme ve ayrıntılı menü sunar.'],
    ['takvim', 'Haftalık program', 'Haftalık ısıtma programını cihazın üzerinden bir kez ayarlarsınız.'],
    mod('1:10'), steel, ['guc', '30 kW ısıtma gücü', 'Geniş daireler ve dubleksler için yeterli kapasite.'],
    ['saat', 'Alışkanlığınızı öğrenir', 'Bir haftalık sıcak su kullanımınızı çıkarır, gereksiz yere çalışmaz.'], smart, pump,
    ['donma', 'Donmaya karşı koruma', 'Gidiş suyu 8 °C’nin altına inerse ısıtma ve sıcak su devresini korur.'],
    ['bakim', 'Kolay bakım', 'Servis ön kapaktan yapılır; alttaki şalterle fişi çekmeden elektriği kesilir.'],
    ['odul', 'Good Design ödülü', 'Uluslararası ödüllü, dokunmatik tuşlu tasarım.'], water, board, air, pressure, paint, green],
};
