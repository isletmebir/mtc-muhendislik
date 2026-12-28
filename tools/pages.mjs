// Kombi, klima, VRF ve ısı pompası sayfalarını, urunler.html ile kategori sayfalarını, hakkimizda.html, konum.html, kvkk.html ve gizlilik.html sayfalarını üretir, index.html'in alt bölümünü yeniler. Metin ve teknik değerler burada düzenlenir.
import { readFileSync, writeFileSync as write, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CATS, GROUPS } from './climate-data.mjs';
const root = new URL('../', import.meta.url);
// Stil ve betik adreslerine içerikten üretilen sürüm eklenir; dosya değişince tarayıcı önbellekteki eskisini kullanmaz
const version = (f) => createHash('sha256').update(readFileSync(new URL('assets/' + f, root))).digest('hex').slice(0, 8);
const writeFileSync = (url, page) => write(url, page.replace(/assets\/([\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, f) => `assets/${f}?v=${version(f)}"`));
const small = {
  cols: ['P 24', 'P 28'], 
  rows: [['Isıtma gücü (50-30 °C)', '3,8–25,5 kW', '4,5–29,6 kW'], ['Isıtma gücü (75-55 °C)', '3,5–23,4 kW', '4–27,3 kW'], ['Mevsimsel ısıtma verimliliği', '%92 (A)', '%93 (A)'], ['Sıcak su debisi (30 °C artış)', '11,5 l/dk', '13,4 l/dk'], ['En düşük su debisi', '1,7 l/dk', '1,7 l/dk'], ['Ölçü (Y×G×D)', '626×400×270 mm', '626×400×270 mm'], ['Net ağırlık', '25,2 kg', '27,4 kg'], ['Ses gücü', '53 dB(A)', '54 dB(A)'], ['Genleşme tankı', '8 lt', '8 lt'], ['Baca ölçüsü', '60/100 mm', '60/100 mm'], ['Koruma sınıfı', 'IPX5', 'IPX5'], ['Yıllık elektrik tüketimi', '43 kWh', '46 kWh']],
};
const M = [
  { id: 'ademix',
    fit: { head: 'Tek banyolu daireler için pratik seçim', rows: [['24 kW', '80–140 m²', 'Tek duş rahatça'], ['28 kW', '120–180 m²', 'Duş ve bir musluk birlikte']], alt: ['İki banyo aynı anda kullanılacaksa', 'nitromix-ioni', 'nitromiX ioni 28'] },
    name: 'ademiX', kw: '24 / 28 kW', src: 'yeni-ademix-yogusmal-kombi-35520', text: 'LCD ekranı ve iki çevirmeli düğmesiyle kullanımı kolay, kompakt yoğuşmalı kombi.',
    pts: [['Çevirmeli düğmeler', 'Sıcak su ve tesisat sıcaklığı ayrı düğmelerden ayarlanır.'], ['1:7 modülasyon', 'İhtiyaca göre gücünü kısar, gereksiz yakıt harcamaz.'], ['Kompakt gövde', '626×400×270 mm ölçüsüyle dar yerlere de sığar.']], ...small },
  { id: 'vintomix',
    fit: { head: 'Tek banyolu, modern daireler için', rows: [['24 kW', '80–140 m²', 'Tek duş rahatça'], ['28 kW', '120–180 m²', 'Duş ve bir musluk birlikte']], alt: ['Aynı gövdeyi çevirmeli düğmeyle isterseniz', 'ademix', 'ademiX'] },
    name: 'vintomiX', kw: '24 / 28 kW', src: 'yeni-vintomix-yogusmal-kombi-35456', text: 'ademiX ile aynı kompakt gövdede, dokunmatik kontrol panelli yoğuşmalı kombi.',
    pts: [['Dokunmatik panel', 'Düğme yok; sıcaklık ve menüler dokunmatik tuşlarla yönetilir.'], ['1:7 modülasyon', 'İhtiyaca göre gücünü kısar, gereksiz yakıt harcamaz.'], ['Kompakt gövde', '626×400×270 mm ölçüsüyle dar yerlere de sığar.']], ...small },
  { id: 'nitromix',
    fit: { head: 'Orta ve büyük daireler için üç seçenek', rows: [['24 kW', '80–130 m²', 'Tek duş rahatça'], ['28 kW', '120–170 m²', 'Duş ve bir musluk birlikte'], ['35 kW', '170–230 m²', 'İki banyo, sırayla kullanım']], alt: ['İki duş aynı anda açılacaksa', 'nitromix-ioni', 'nitromiX ioni'] },
    name: 'nitromiX', kw: '24 / 28 / 35 kW', src: 'demirdokum-nitromix-duvar-tipi-hermetik-yogusmal-kombi-13952', text: 'Üç kapasite seçeneği olan, ısıtma ve sıcak su sıcaklığını aynı ekranda gösteren yoğuşmalı kombi.',
    pts: [['Üç kapasite', '24, 28 ve 35 kW seçenekleri küçük ve büyük evlere uyar.'], ['Aydınlık ekran', 'Isıtma, sıcak su ve basınç tek bakışta görülür.'], ['Paslanmaz çelik eşanjör', 'Yüksek ısı transferi sağlayan premix eşanjör.']], cols: ['24', '28', '35'],
    rows: [['Isıtma gücü (80-60 °C)', '5,8–22,4 kW', '6,3–26,3 kW', '6,5–34,1 kW'], ['Mevsimsel ısıtma verimliliği', '%92 (A)', '%93 (A)', '%93 (A)'], ['Sıcak su debisi (30 °C artış)', '11 l/dk', '12,5 l/dk', '15 l/dk'], ['En düşük su debisi', '1,5 l/dk', '1,5 l/dk', '1,5 l/dk'], ['Yükseklik × genişlik', '740×420 mm', '740×420 mm', '740×420 mm'], ['Derinlik', '310 mm', '340 mm', '340 mm'], ['Net ağırlık', '32,3 kg', '34 kg', '35,5 kg'], ['Ses gücü', '51 dB(A)', '52 dB(A)', '56 dB(A)'], ['Genleşme tankı', '7 lt', '7 lt', '8 lt'], ['Baca ölçüsü', '60/100 mm', '60/100 mm', '60/100 mm'], ['Koruma sınıfı', 'IPX4D', 'IPX4D', 'IPX4D'], ['Yıllık elektrik tüketimi', '46 kWh', '46 kWh', '46 kWh']] },
  { id: 'nitromix-ioni',
    fit: { head: 'İki banyolu aileler için güçlü seçim', rows: [['24 kW', '80–140 m²', 'Tek duş rahatça'], ['28 kW', '120–180 m²', 'İki duş aynı anda'], ['34 kW', '170–230 m²', 'İki duş aynı anda']], alt: ['Tek banyolu, küçük bir daire için', 'ademix', 'ademiX 24'] },
    name: 'nitromiX ioni', kw: '24 / 28 / 34 kW', src: 'demirdokum-nitromix-ioni-duvar-tipi-yogusmal-kombi-46533', text: 'Yanmayı gaz kalitesine göre kendi ayarlayan, geniş dijital ekranlı yoğuşmalı kombi.',
    pts: [['ioni teknolojisi', 'Alevi sürekli izler, hava ve gaz karışımını gaz kalitesine göre ayarlar.'], ['1:10 modülasyon', 'Gücünü geniş bir aralıkta kısarak yakıt tasarrufu sağlar.'], ['Kolay bakım', 'Servis işlemleri yalnızca ön kapak açılarak yapılabilir.']], cols: ['P24/26', 'P28/36', 'P34/36'],
    rows: [['Isıtma gücü (50-30 °C)', '2,7–25,9 kW', '3,6–30,5 kW', '3,8–36,0 kW'], ['Isıtma gücü (80-60 °C)', '2,5–23,8 kW', '3,5–28,0 kW', '3,5–34,0 kW'], ['Sıcak su debisi (30 °C artış)', '12,3 l/dk', '17 l/dk', '17 l/dk'], ['En düşük su debisi', '1,5 l/dk', '1,5 l/dk', '1,5 l/dk'], ['Yükseklik × genişlik', '740×418 mm', '740×418 mm', '740×418 mm'], ['Derinlik', '345 mm', '345 mm', '345 mm'], ['Ağırlık', '30,5 kg', '33,5 kg', '34,0 kg'], ['Genleşme tankı', '8 lt', '8 lt', '8 lt'], ['Eşanjör', 'Paslanmaz çelik', 'Paslanmaz çelik', 'Paslanmaz çelik']] },
  { id: 'isomix',
    fit: { head: 'Çok banyolu geniş daire ve dubleksler için', rows: [['30 kW', '150–200 m²', 'İki duş ve bir musluk birlikte']], alt: ['120 m² altı, tek banyolu evler için', 'ademix', 'ademiX'] },
    name: 'isomiX', kw: '30 kW ısıtma / 35 kW sıcak su', src: 'demirdokum-isomix-duvar-tipi-yogusmal-kombi-34880', text: 'Bol sıcak su isteyen geniş evler için, renkli TFT ekranlı yoğuşmalı kombi.',
    pts: [['23 l/dk sıcak su', 'Beş model içinde en yüksek sıcak su debisi.'], ['Renkli TFT ekran', 'Yazılı bilgilendirme ve ayrıntılı menü sunar.'], ['47 dB(A) ses gücü', 'Beş model içinde en düşük ses gücü değeri.']], cols: ['30 / 35 kW'],
    rows: [['Isıtma gücü (80-60 °C)', '3,5–29,9 kW'], ['Mevsimsel ısıtma verimliliği', '%94 (A)'], ['Sıcak su kapasitesi', '34,8 kW'], ['Sıcak su debisi (30 °C artış)', '23 l/dk'], ['En düşük su debisi', '1 l/dk'], ['Ölçü (Y×G×D)', '893×470×582 mm'], ['Net ağırlık (susuz)', '65 kg'], ['Ses gücü', '47 dB(A)'], ['Genleşme tankı', '12 lt'], ['Baca ölçüsü', '60/100 mm'], ['Koruma sınıfı', 'IPX4D'], ['Yıllık elektrik tüketimi', '55 kWh']] },
];
const header = (r) => `<header>
  <a class="brand" href="${r}index.html" aria-label="MTC Mühendislik - İnşaat, ana sayfa"><img src="${r}assets/img/mtc-logo.svg" width="305" height="137" alt=""><img class="renkli" src="${r}assets/img/mtc-logo-renkli.svg" width="305" height="137" alt=""><span>Mühendislik - İnşaat</span></a>
  <nav aria-label="Ana menü">
    <a href="${r}urunler.html">Ürünler</a>
    <a href="${r}index.html#tesisat">Tesisat</a>
    <a href="${r}index.html#sertifika">Sertifika</a>
    <a href="${r}index.html#iletisim">İletişim</a>
  </nav>
  <div class="reach">
    <a class="btn" href="https://wa.me/905528777725?text=Merhaba%2C%20bilgi%20almak%20istiyorum." target="_blank" rel="noopener" aria-label="WhatsApp’tan yazın"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span class="long">WhatsApp</span><span class="short">WP</span></a>
    <a class="btn" href="tel:+905528777725" aria-label="0552 877 77 25 numarasını arayın"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.300 0 .700-.2 1z"/></svg>Ara</a>
  </div>
</header>`;
const PLACE = 'Ulukavak%20Mahallesi%20Osmanc%C4%B1k%20Caddesi%20No%3A233%20%C3%87orum';
const MAP = `https://www.google.com/maps/search/?api=1&query=${PLACE}`, ROUTE = `https://www.google.com/maps/dir/?api=1&destination=${PLACE}`;
const WA = 'https://wa.me/905528777725?text=Merhaba%2C%20bilgi%20almak%20istiyorum.';
const footer = (r) => `<footer>
  <div class="cols">
    <div class="who">
      <p class="mark"><img src="${r}assets/img/mtc-logo.svg" width="305" height="137" alt="MTC"><span>Mühendislik - İnşaat</span></p>
      <p>Çorum ve ilçelerinde DemirDöküm kombi, klima, VRF ve ısı pompası satışı; doğalgaz iç tesisat projesi, yapım ve bakım-onarım.</p>
      <p>Sertifika No: <a href="${r}index.html#sertifika">ITS/211</a></p>
      <p class="gaz"><img src="${r}assets/img/corumgaz-logo.png" width="230" height="46" alt="Çorumgaz"><span>yetkili firma</span></p>
      <p class="acts"><a class="btn" href="${WA}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>WhatsApp</a><a class="btn" href="tel:+905528777725"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.300 0 .700-.2 1z"/></svg>Ara</a></p>
    </div>
    <nav aria-label="Kurumsal"><h2>Kurumsal</h2>
      <a href="${r}hakkimizda.html">Hakkımızda</a><a href="${r}index.html#sertifika">Sertifika</a><a href="${r}index.html#iletisim">İletişim</a><a href="${r}konum.html">Konum</a><a href="${r}gizlilik.html">Gizlilik ve çerezler</a><a href="${r}kvkk.html">Aydınlatma Metni</a></nav>
    <nav aria-label="Hizmetler"><h2>Hizmetler</h2>
      <a href="${r}urunler.html">Cihaz satışı</a><a href="${r}index.html#tesisat">Tesisat projesi</a><a href="${r}index.html#tesisat">İç tesisat yapımı</a><a href="${r}index.html#tesisat">Bakım-onarım</a></nav>
    <nav aria-label="Ürünler"><h2>Ürünler</h2>
      <a href="${r}kombiler.html">Kombiler</a>${CATS.map((c) => `<a href="${r}${c.file}.html">${c.name}</a>`).join('')}</nav>
    <div class="where"><h2>İletişim</h2>
      <a href="tel:+905528777725">0552 877 77 25</a>
      <a href="mailto:info@mtcmuhendislik.com">info@mtcmuhendislik.com</a>
      <a href="${r}konum.html">Ulukavak Mah. Osmancık Cad. S. Zeynep Doğa Apt. No: 233 D, Merkez / Çorum</a></div>
  </div>
  <div class="legal">
    <p>© 2026 MTC ISI MÜHENDİSLİK SANAYİ TİCARET LİMİTED ŞİRKETİ</p>
    <p>DemirDöküm ve model adları, hak sahiplerinin markalarıdır.</p>
  </div>
  <p class="made"><a href="https://megriva.com" target="_blank" rel="noopener">Megriva Yazılım</a></p>
</footer>`;
const plain = (title, desc, body) => `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | MTC Isı Mühendislik, Çorum</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#2b7f71">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<a class="skip" href="#icerik">İçeriğe geç</a>
${header('')}
<main id="icerik">
${body}
</main>
${footer('')}
<script src="assets/site.js"></script>
</body>
</html>
`;
const about = `<section class="lead">
  <h1>Çorum’da ısıtma, soğutma ve doğalgaz tesisatı</h1>
  <p>MTC Isı Mühendislik Sanayi Ticaret Limited Şirketi, Çorum ve ilçelerinde DemirDöküm kombi, klima, VRF sistemi ve ısı pompası satışı yapar; doğalgaz iç tesisatının projesini, yapımını ve bakım-onarımını üstlenir.</p>
</section>
<section class="story">
  <img src="assets/img/ev.webp" width="1500" height="1300" alt="Gaz hattı, sayaç, kombi, ocak ve radyatörün göründüğü önü açık ev maketi">
  <div>
    <h2>Proje, tesisat ve kombi aynı elden</h2>
    <p>Bir evin ısınması kombiden ibaret değildir. Gaz hattının güzergâhı, sayacın ve bacanın yeri, kombinin gücü birbirine bağlıdır. Bu işleri ayrı ayrı yaptırmak yerine baştan sona tek firmayla yürütebilirsiniz.</p>
    <p>Kombi seçiminde evinizin metrekaresine, yalıtımına ve kaç banyo kullandığınıza bakarız. Amacımız en pahalı modeli değil, evinize uyanı önermektir.</p>
    <p>Firma yetkilisi: <b>Mustafa Taner Çenesiz</b></p>
  </div>
</section>
<section class="steps">
  <h2>Nasıl çalışıyoruz?</h2>
  <ol>
    <li><h3>Anlatın</h3><p>Evinizi ve ihtiyacınızı telefonda, WhatsApp’ta ya da dükkânda konuşuruz.</p></li>
    <li><h3>Projelendirelim</h3><p>Cihazların, boruların ve bacanın yerini belirleyip iç tesisat projesini hazırlarız.</p></li>
    <li><h3>Kuralım</h3><p>Gaz hattını projeye göre döşer, cihaz bağlantılarını hazırlarız.</p></li>
    <li><h3>Bakalım</h3><p>Sonraki bakım, onarım ve değişiklik işlerinde de bize ulaşırsınız.</p></li>
  </ol>
</section>
<section class="cert">
  <div><h2>Sertifika No</h2><p class="no">ITS/211</p><p class="gaz"><img src="assets/img/corumgaz-logo.png" width="230" height="46" alt="Çorumgaz"><span>yetkili firma</span></p></div>
  <dl>
    <div><dt>Durum</dt><dd>Aktif</dd></div>
    <div><dt>Faaliyet alanı</dt><dd>Proje; İç Tesisat Yapım, Bakım-Onarım</dd></div>
    <div><dt>Geçerlilik</dt><dd>11.12.2026 – 11.12.2036</dd></div>
  </dl>
</section>`;
const kvkk = `<section class="lead">
  <h1>Aydınlatma Metni</h1>
  <p>6698 sayılı Kişisel Verilerin Korunması Kanunu’nun (KVKK) 10. maddesi uyarınca, bize ulaştığınızda kişisel verilerinizi nasıl kullandığımızı açıklıyoruz.</p>
</section>
<section class="text">
  <h2>Veri sorumlusu</h2>
  <p>MTC ISI MÜHENDİSLİK SANAYİ TİCARET LİMİTED ŞİRKETİ<br>Ulukavak Mahallesi, Osmancık Caddesi, S. Zeynep Doğa Apt. No: 233 D, Merkez / Çorum<br><a href="tel:+905528777725">0552 877 77 25</a>, <a href="mailto:info@mtcmuhendislik.com">info@mtcmuhendislik.com</a></p>
  <h2>Hangi bilgileri alıyoruz?</h2>
  <p>Adınız, telefon numaranız veya e-posta adresiniz, yazdığınız mesaj ve işin gereği olarak paylaştığınız adres, konut ve tesisat bilgileri. Sağlık bilgisi gibi özel nitelikli verileri istemiyoruz, lütfen mesajınıza yazmayın.</p>
  <h2>Hangi amaçla ve hangi hukuki sebeple?</h2>
  <ul>
    <li>Sorunuzu yanıtlamak, teklif hazırlamak, satış ve tesisat işini yürütmek: sözleşmenin kurulması veya ifası için gerekli olması (KVKK m. 5/2-c).</li>
    <li>Fatura düzenlemek ve mevzuatın istediği kayıtları tutmak: hukuki yükümlülüğümüzü yerine getirmek (KVKK m. 5/2-ç).</li>
    <li>Olası bir uyuşmazlıkta haklarımızı korumak: bir hakkın tesisi, kullanılması veya korunması (KVKK m. 5/2-e).</li>
  </ul>
  <p>Bilgilerinizi reklam mesajı göndermek için kullanmayız.</p>
  <h2>Bilgileri nasıl topluyoruz?</h2>
  <p>Telefon, WhatsApp, e-posta ve yüz yüze görüşme yoluyla, sizin paylaşmanızla. Sitedeki form bilgilerinizi kaydetmez; yazdıklarınızı WhatsApp’ta hazır bir mesaja çevirir ve mesajı siz gönderirsiniz.</p>
  <h2>Kimlerle paylaşıyoruz?</h2>
  <ul>
    <li>Doğalgaz projesi ve tesisat işlemleri için gerekli olduğu ölçüde, gaz dağıtım şirketi Çorumgaz ile.</li>
    <li>Fatura ve muhasebe işlemleri için mali müşavirimizle.</li>
    <li>Kanunen istenmesi halinde yetkili kamu kurumlarıyla.</li>
  </ul>
  <h2>WhatsApp kullanırsanız</h2>
  <p>WhatsApp, yurt dışında da sunucuları olan ayrı bir şirketin hizmetidir. Buradan yazdığınızda mesajınız ve numaranız bu şirketin sistemlerinden geçer ve <a href="https://www.whatsapp.com/legal/privacy-policy-eea?lang=tr" target="_blank" rel="noopener">WhatsApp’ın gizlilik koşulları</a> geçerli olur. Bunu istemiyorsanız bizi telefonla arayabilir veya dükkâna gelebilirsiniz.</p>
  <h2>Ne kadar saklıyoruz?</h2>
  <p>Bilgilerinizi, talebiniz ve işiniz için gerekli olduğu sürece ve mevzuatın öngördüğü süreler boyunca saklar, sonra sileriz.</p>
  <h2>Haklarınız</h2>
  <p>KVKK’nın 11. maddesine göre bize başvurarak:</p>
  <ul>
    <li>Kişisel verinizin işlenip işlenmediğini öğrenebilir, işlenmişse bilgi isteyebilirsiniz.</li>
    <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenebilirsiniz.</li>
    <li>Yurt içinde veya yurt dışında aktarıldığı kişileri öğrenebilirsiniz.</li>
    <li>Eksik veya yanlış işlenmişse düzeltilmesini isteyebilirsiniz.</li>
    <li>Kanundaki şartlar oluştuğunda silinmesini veya yok edilmesini isteyebilirsiniz.</li>
    <li>Düzeltme ve silme işlemlerinin, verinin aktarıldığı kişilere bildirilmesini isteyebilirsiniz.</li>
    <li>Yalnızca otomatik sistemlerle yapılan analiz sonucu aleyhinize çıkan bir sonuca itiraz edebilirsiniz.</li>
    <li>Kanuna aykırı işleme nedeniyle zarara uğrarsanız zararınızın giderilmesini isteyebilirsiniz.</li>
  </ul>
  <h2>Nasıl başvurursunuz?</h2>
  <p>Yukarıdaki adrese yazılı olarak ya da e-postayla başvurabilirsiniz. Başvurunuzu en geç 30 gün içinde sonuçlandırırız.</p>
  <p class="date">Son güncelleme: 25 Aralık 2026</p>
</section>`;
const place = `<section class="lead">
  <h1>Dükkânımız burada</h1>
  <p>Ulukavak Mahallesi, Osmancık Caddesi, S. Zeynep Doğa Apt. No: 233 D, Merkez / Çorum</p>
  <p class="acts"><a class="btn" href="${ROUTE}" target="_blank" rel="noopener">Yol tarifi alın</a><a class="btn line" href="tel:+905528777725">Arayın</a></p>
</section>
<section class="map" aria-label="Harita">
  <div class="frame" data-src="https://www.google.com/maps?q=${PLACE}&hl=tr&z=17&output=embed">
    <div class="ask" role="group" aria-labelledby="izin">
      <h2 id="izin">Haritayı gösterelim mi?</h2>
      <p>Harita Google’dan yüklenir. Kabul ederseniz Google, IP adresiniz gibi bilgileri alabilir ve çerez kullanabilir. Reddederseniz sitenin geri kalanı aynı şekilde çalışır. <a href="gizlilik.html">Ayrıntılar</a></p>
      <p class="acts"><button class="btn" type="button" data-map="evet">Kabul et</button><button class="btn" type="button" data-map="hayir">Reddet</button></p>
    </div>
    <div class="no" hidden><p>Harita kapalı. Yol tarifini yine de yukarıdaki tuşla alabilirsiniz.</p><p><button class="btn" type="button" data-map="evet">Haritayı göster</button></p></div>
  </div>
  <p><a href="${MAP}" target="_blank" rel="noopener">Google Haritalar’da açın</a><button class="undo" type="button" data-map="sil" hidden>Harita iznini geri alın</button></p>
</section>
<section class="front">
  <img src="assets/img/dukkan.webp" width="1600" height="1360" alt="Dükkânın 3D çizimi: DemirDöküm tabelası, ışıklı vitrinde üç kombi, cam kapı ve önünde basamaklar">
  <div>
    <h2>Gelince bu cepheyi arayın</h2>
    <p>Köşedeki DemirDöküm tabelalı dükkân. Solda kombilerin asılı olduğu vitrin, sağda giriş kapısı var; kapıya birkaç basamakla çıkılıyor.</p>
    <p class="note">Görsel, dükkânın 3D çizimidir.</p>
  </div>
</section>`;
const privacy = `<section class="lead">
  <h1>Gizlilik ve çerezler</h1>
  <p>Biz sizi izlemeyiz, bilgilerinizi de bu sitede saklamayız. Aşağıda hangi durumda ne olduğunu kısaca anlatıyoruz.</p>
</section>
<section class="text">
  <h2>Sitede gezinirken</h2>
  <p>Sitenin kendisi çerez, reklam veya ziyaretçi takip aracı kullanmaz. Yazı tipleri ve görseller sitenin kendisinden yüklenir. Site, GitHub Pages üzerinde yayınlanır. GitHub, güvenlik amacıyla ziyaretçilerin IP adresini kaydeder.</p>
<h2 id="cerez">Çerezler ve konum sayfasındaki harita</h2>
  <p>Çerez kullanabilecek tek bölüm, konum sayfasındaki Google haritasıdır. Harita ancak siz “Kabul et” derseniz yüklenir. O zaman Google, IP adresiniz gibi teknik bilgileri alabilir ve çerez kullanabilir; <a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener">Google’ın gizlilik koşulları</a> geçerlidir.</p>
  <p>Kabul ya da ret seçiminiz, tekrar sorulmasın diye yalnızca kendi tarayıcınızda saklanır. Fikrinizi istediğiniz zaman değiştirebilirsiniz. Google’ın daha önce bıraktığı çerezleri tarayıcınızın ayarlarından silebilirsiniz.</p>
  <p><button class="btn" type="button" data-map="sil">Harita seçimimi sıfırla</button> <span id="durum" role="status"></span></p>
  <h2>Formu doldurduğunuzda</h2>
  <p>İletişim formundaki bilgiler sitede kaydedilmez. “WhatsApp’ta gönderin” tuşu yazdıklarınızı WhatsApp’ta hazır bir mesaja çevirir; mesaj ancak siz gönderirseniz bize ulaşır. WhatsApp’ın kendi gizlilik koşulları geçerlidir.</p>
  <h2>Bize ulaştığınızda</h2>
  <p>Telefon, WhatsApp veya e-postayla paylaştığınız ad, telefon ve adres gibi bilgileri talebinizi yanıtlamak ve işinizi yürütmek için kullanırız.</p>
  <h2>Kişisel verileriniz ve haklarınız</h2>
  <p>Hangi bilgiyi neden aldığımızı, kiminle paylaştığımızı ve haklarınızı <a href="kvkk.html">Aydınlatma Metni</a>’nde bulabilirsiniz.</p>
</section>`;
const page = (m) => `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DemirDöküm ${m.name} kombi | MTC Isı Mühendislik, Çorum</title>
<meta name="description" content="DemirDöküm ${m.name} (${m.kw}) yoğuşmalı kombiyi 3D inceleyin. ${m.text} Çorum’da fiyat için MTC Isı Mühendislik: 0552 877 77 25">
<meta name="theme-color" content="#2b7f71">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../assets/fonts.css">
<link rel="stylesheet" href="../assets/style.css">
</head>
<body data-model="${m.id}">
<a class="skip" href="#icerik">İçeriğe geç</a>
${header('../')}
<main id="icerik">
<section class="hero product">
  <div class="about">
    <p class="crumb"><a href="../urunler.html">Ürünler</a> / <a href="../kombiler.html">Kombiler</a></p>
    <h1>DemirDöküm ${m.name}</h1>
    <p class="kw">${m.kw}</p>
    <p>${m.text}</p>
    ${m.fit ? `<div class="fit">
      <h2>${m.fit.head}</h2>
      <ul>
${m.fit.rows.map(([k, a, b]) => `        <li><span>${k}</span><b>${a}</b><span>${b}</span></li>`).join('\n')}
      </ul>
      <p>Yalıtımı zayıf, köşe veya çatı katı evlerde aralığın alt ucunu esas alın. ${m.fit.alt[0]} <a href="${m.fit.alt[1]}.html">${m.fit.alt[2]}</a> daha uygundur.</p>
    </div>` : '<!--fit-->'}
    <p class="acts"><a class="btn" data-ask="${m.name}">Fiyat sorun</a><a class="btn line" href="#teknik">Teknik değerler</a></p>
  </div>
  <div class="look">
    <div id="viewer">
      <img src="../assets/img/${m.id}.webp" alt="DemirDöküm ${m.name} kombi">
      <canvas tabindex="0" role="img" aria-label="${m.name} 3D modeli. Sürükleyerek veya ok tuşlarıyla döndürün."></canvas>
    </div>
    <p class="how"><span class="mouse">Döndürmek için sürükleyin, panele yaklaşmak için çift tıklayın</span><span class="touch">Parmağınızla çevirin, iki parmakla yakınlaştırın</span></p>
  </div>
</section>
<section class="points">
${m.pts.map(([a, b]) => `  <div><h2>${a}</h2><p>${b}</p></div>`).join('\n')}
</section>
<section class="tech" id="teknik">
  <h2>Teknik değerler</h2>
  <div class="wrap"${m.cols.length > 4 ? ' tabindex="0" role="region" aria-label="Teknik değerler tablosu"' : ''}><table class="c${m.cols.length}${m.cols.length > 4 ? ' wide' : ''}">
    <thead><tr><th scope="col">Model</th>${m.cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>
${m.rows.map(([k, ...v]) => `      <tr><th scope="row">${k}</th>${v.every((x) => x === v[0]) ? `<td colspan="${v.length}">${v[0]}</td>` : v.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
    </tbody>
  </table></div>
  <p class="note">Değerler <a href="https://www.demirdokum.com.tr/urunler/${m.src}.html" target="_blank" rel="noopener">DemirDöküm ürün sayfasından</a> alınmıştır (Aralık 2026). 3D model, ürünün gerçek ölçülerine göre hazırlanmış bir çizimdir; küçük ayrıntılar farklı olabilir. Metrekare aralıkları yaklaşık değerlerdir; kesin kapasite evin ısı kaybına göre belirlenir.</p>
</section>
<section class="others">
  <h2>Diğer kombiler</h2>
  <div>
${M.filter((o) => o !== m).map((o) => `    <a href="${o.id}.html"><img src="../assets/img/${o.id}.webp" width="840" height="1040" loading="lazy" alt=""><b>${o.name}</b><span>${o.kw}</span></a>`).join('\n')}
  </div>
</section>
</main>
${footer('../')}
<script src="../assets/site.js"></script>
<script src="../assets/viewer.js" defer></script>
</body>
</html>
`;
/* ---- ürünler, kategoriler ve klima / VRF / ısı pompası sayfaları ---- */
const home = new URL('index.html', root), html = readFileSync(home, 'utf8');
const pic = (id, p = '') => `${p}assets/img/urunler/${id}.webp`;
const card = (c, m) => `    <article>
      <a class="pic" href="${c.dir}/${m.id}.html" tabindex="-1"><img src="${pic(m.id)}" width="800" height="800" loading="lazy" alt="DemirDöküm ${m.name}"></a>
      <div><h3><a href="${c.dir}/${m.id}.html">${m.name}</a></h3><p class="kw">${m.kw}</p><p>${m.short}</p>
      <dl>${m.card.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p class="links"><a href="${c.dir}/${m.id}.html" aria-label="${m.name} ürününü 3D inceleyin">3D inceleyin</a><a data-ask="${m.name}" data-kind="${c.one}">Fiyat sorun</a></p></div>
    </article>`;
const shelf = (c, h2, p, items) => `<section class="models shelf">
  <div class="head"><h2>${h2}</h2><p>${p}</p></div>
  <div class="grid n${items.length === 3 ? 3 : 4}">
${items.map((m) => card(c, m)).join('\n')}
  </div>
</section>`;
const crumb = '<p class="crumb"><a href="urunler.html">Ürünler</a></p>';
const srcNote = '<section class="models shelf end"><p class="note">Teknik değerler demirdokum.com.tr ürün sayfalarından ve broşürlerinden alınmıştır (Aralık 2026). Görseller, ürünlere göre hazırlanmış 3D çizimlerdir; birbirleriyle aynı ölçekte değildir.</p></section>';
const category = (c) => `<section class="lead cat">
  ${crumb}
  <h1>${c.h1}</h1>
  <p>${c.lead}</p>
</section>
${c.dir === 'vrf' ? GROUPS.map(([g, p]) => shelf(c, g, p, c.items.filter((m) => m.group === g))).join('\n') : shelf(c, c.h2, c.p, c.items)}
${srcNote}`;
// kombi kartları ana sayfadan alınır, böylece metinler tek yerde kalır
const boilers = `<section class="lead cat">
  ${crumb}
  <h1>Kombiler</h1>
  <p>Beş yoğuşmalı DemirDöküm kombi. Evinizin büyüklüğüne ve banyo sayısına göre birlikte seçelim.</p>
</section>
<section class="models shelf">
  <div class="head"><h2>Beş kombi, aynı ölçekte</h2><p>Boyları birbirine göre gerçek orandadır. Güncel fiyatı ve stok durumunu bizden öğrenin.</p></div>
  ${html.match(/<div class="grid">[\s\S]*?<\/article>\s*<\/div>\s*<p class="note">[\s\S]*?<\/p>/)[0]}
</section>`;
const hub = `<section class="lead cat">
  <h1>Ürünler</h1>
  <p>DemirDöküm ısıtma ve soğutma ürünleri. Her ürünü 3D olarak döndürüp yakından inceleyebilirsiniz.</p>
</section>
<section class="hub" aria-label="Ürün grupları">
${[{ file: 'kombiler', name: 'Kombiler', count: 'Yoğuşmalı, 5 model', img: 'assets/img/nitromix-ioni.webp', text: 'Doğalgazla ısınma ve sıcak su için.' }, ...CATS.map((c) => ({ ...c, img: pic(c.cover), text: { klima: 'Tek bir odayı ya da salonu soğutmak ve ısıtmak için.', vrf: 'Çok odalı villa, ofis, otel ve mağazalar için.', 'isi-pompasi': 'Gaz kullanmadan ısınma, soğutma ve sıcak su için.' }[c.dir] }))].map((c) => `  <a href="${c.file}.html"><img src="${c.img}" width="800" height="800" alt=""><span><b>${c.name}</b><span>${c.text}</span><small>${c.count}</small></span></a>`).join('\n')}
</section>`;
const origin = (m) => m.note === 'proportion' ? '3D modelin oranları ürün fotoğrafından çıkarılmıştır; küçük ayrıntılar farklı olabilir.' : '3D model, ürünün ölçülerine göre hazırlanmış bir çizimdir; küçük ayrıntılar farklı olabilir.';
const unit = (c, m) => {
  const near = c.items.filter((o) => o !== m && o.group === m.group), i = c.items.filter((o) => o.group === m.group).indexOf(m), others = [...near.slice(i), ...near.slice(0, i)].slice(0, 4);
  return page({ id: m.id, name: m.name, kw: m.kw, text: m.text, src: m.src, pts: m.pts, cols: m.cols, rows: m.rows })
    .replace(/<title>[^<]*/, `<title>DemirDöküm ${m.name}${c.dir === 'vrf' ? ' VRF' : ' ' + c.one} | MTC Isı Mühendislik, Çorum`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1DemirDöküm ${m.name} (${m.kw}) ürününü 3D inceleyin. ${m.text} Çorum’da fiyat için MTC Isı Mühendislik: 0552 877 77 25`)
    .replace(/<p class="crumb">.*<\/p>/, `<p class="crumb"><a href="../urunler.html">Ürünler</a> / <a href="../${c.file}.html">${c.name}</a></p>`)
    .replace('<!--fit-->', m.fit ? `<div class="fit${m.fit.unit ? ' btu' : ''}">
      <h2>${m.fit.head}</h2>
      <ul>
${m.fit.rows.map(([k, a, b]) => `        <li><span>${k}</span><b>${a}</b><span>${b}</span></li>`).join('\n')}
      </ul>
      <p>${m.fit.text}</p>
    </div>` : `<div class="fit"><h2>${m.where[0]}</h2><p>${m.where[1]}</p></div>`)
    .replace(`data-ask="${m.name}"`, `data-ask="${m.name}" data-kind="${c.one}"`)
    .replace(`../assets/img/${m.id}.webp" alt="DemirDöküm ${m.name} kombi"`, `${pic(m.id, '../')}" alt="DemirDöküm ${m.name}"`)
    .replace('panele yaklaşmak için çift tıklayın', 'yakından bakmak için çift tıklayın')
    .replace(/(<\/a> alınmıştır|ürün sayfasından<\/a> alınmıştır) \(Aralık 2026\)\.[^<]*/, `$1 (Aralık 2026). ${origin(m)}${m.extra ? ' ' + m.extra : ''}${m.where || c.dir === 'klima' ? '' : ' Isıtma ve ses değerleri ürün broşüründendir.'}`)
    .replace(/<section class="others">[\s\S]*?<\/section>/, `<section class="others">
  <h2>${m.group ? 'Diğer ' + m.group.toLocaleLowerCase('tr') : 'Diğer ' + c.name.toLocaleLowerCase('tr')}</h2>
  <div>
${others.map((o) => `    <a href="${o.id}.html"><img src="${pic(o.id, '../')}" width="800" height="800" loading="lazy" alt=""><b>${o.name}</b><span>${o.kw}</span></a>`).join('\n')}
  </div>
</section>`);
};
for (const c of CATS) {
  mkdirSync(new URL(c.dir + '/', root), { recursive: true });
  for (const m of c.items) writeFileSync(new URL(`${c.dir}/${m.id}.html`, root), unit(c, m));
  writeFileSync(new URL(c.file + '.html', root), plain(`DemirDöküm ${c.name.toLocaleLowerCase('tr').replace('vrf', 'VRF')}`, `${c.desc} Çorum’da fiyat için MTC Isı Mühendislik: 0552 877 77 25`, category(c)));
}
writeFileSync(new URL('urunler.html', root), plain('Ürünler', 'DemirDöküm kombi, klima, VRF sistemi ve ısı pompalarını 3D inceleyin. Çorum’da fiyat için MTC Isı Mühendislik: 0552 877 77 25', hub));
writeFileSync(new URL('kombiler.html', root), plain('DemirDöküm kombiler', 'DemirDöküm ademiX, vintomiX, nitromiX, nitromiX ioni ve isomiX yoğuşmalı kombileri 3D inceleyin. Çorum’da fiyat için: 0552 877 77 25', boilers));
mkdirSync(new URL('kombi/', root), { recursive: true });
for (const m of M) writeFileSync(new URL(`kombi/${m.id}.html`, root), page(m));
writeFileSync(new URL('hakkimizda.html', root), plain('Hakkımızda', 'MTC Isı Mühendislik: Çorum ve ilçelerinde DemirDöküm kombi, klima, VRF ve ısı pompası satışı, doğalgaz iç tesisat projesi, yapım ve bakım-onarım. Sertifika No: ITS/211.', about));
writeFileSync(new URL('kvkk.html', root), plain('Aydınlatma Metni', 'MTC Mühendislik KVKK aydınlatma metni: kişisel verilerinizi hangi amaçla kullandığımız ve haklarınız.', kvkk));
writeFileSync(new URL('konum.html', root), plain('Konum', 'MTC Mühendislik dükkânının Çorum’daki yeri, haritası ve yol tarifi: Ulukavak Mah. Osmancık Cad. No: 233 D.', place));
writeFileSync(new URL('gizlilik.html', root), plain('Gizlilik ve çerezler', 'MTC Mühendislik web sitesinin gizlilik ve çerez bilgileri.', privacy));
writeFileSync(home, html.replace(/<footer>[\s\S]*<\/footer>/, () => footer('').replaceAll('href="index.html#', 'href="#')));
