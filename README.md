<p align="center">
  <img src="assets/icons/icon.png" width="128" alt="Sanalika Çiftlik Asistanı logosu">
</p>

<h1 align="center">Sanalika Çiftlik Asistanı</h1>

<p align="center"><strong>🇹🇷 Türkçe · <a href="#english">🇬🇧 English</a></strong></p>

Sanalika oyununun çiftlik bölümü için yazılmış, **gayriresmi** bir tarayıcı eklentisi.
Ekim sürelerini takip eden bir zamanlayıcı ve bastığın tohumların kâr/zararını hesaplayan
basit bir defter olarak çalışır.

> ⚠️ **Gayriresmî proje.** Bu eklenti bir hobi projesidir; Sanalika ile veya
> oyunun geliştiricileriyle herhangi bir resmi bağı yoktur. "Sanalika" adı ve oyuna ait
> tüm marka, isim ve görseller ilgili hak sahiplerine aittir. Araç ücretsizdir, satılmaz
> ve oyuna hiçbir şekilde müdahale etmez (bot/otomasyon değildir).

## Ne işe yarar?

Üç sekmeden oluşur:

- **Zamanlayıcı** — Ekinleri seç, kaç tane bastığını `+ / -` ile gir. Her ekinin gerçek
  olgunlaşma süresine göre alarm kurulur; süre dolunca bildirim gelir. Aktif alarmlar geri
  sayımıyla listelenir, hasadı tek tıkla tamamlarsın.
- **Kâr/Zarar** — Hasat ederken satış gelirini girersin; eklenti maliyet (tohum fiyatı)
  ile karşılaştırıp net kârı bir "fiş" görünümünde tutar. Kayıtları düzenleyebilir,
  silebilir, CSV olarak dışa/içe aktarabilirsin.
- **İstatistik** — Toplam hasat sayısı, en çok ekilen ürün, en kârlı ürün ve ürün bazlı
  kâr/zararı gösteren basit bir bar grafik.

## Ekran görüntüleri

<table>
  <tr>
    <td align="center"><strong>Zamanlayıcı</strong></td>
    <td align="center"><strong>Kâr/Zarar</strong></td>
    <td align="center"><strong>İstatistik</strong></td>
  </tr>
  <tr>
    <td valign="top"><img src="assets/screenshots/timer.png" width="280" alt="Zamanlayıcı sekmesi"></td>
    <td valign="top"><img src="assets/screenshots/profit.png" width="280" alt="Kâr/Zarar sekmesi"></td>
    <td valign="top"><img src="assets/screenshots/stats.png" width="280" alt="İstatistik sekmesi"></td>
  </tr>
</table>

Süre dolduğunda masaüstü bildirimi:

<img src="assets/screenshots/notification.png" width="460" alt="Hasat zamanı bildirimi">

## Kurulum (geliştirici modu)

Eklenti mağazada değil; manuel olarak yüklenir:

1. Bu depoyu indir veya klonla.
2. Chrome/Edge'de `chrome://extensions` adresini aç.
3. Sağ üstten **Geliştirici modu**'nu aç.
4. **Paketlenmemiş öğe yükle** (Load unpacked) de ve bu klasörü seç.
5. Araç çubuğundaki ikona tıklayarak aç.

## Teknik notlar

- **Manifest V3** ile yazıldı, çerçeve/derleme adımı yok — saf HTML/CSS/JS.
- İzinler yalnızca `storage`, `alarms`, `notifications`. **Content script ve host izni yok**;
  eklenti oyunun sayfasına enjekte olmaz, oyun sunucusuyla konuşmaz.
- Tüm veriler `chrome.storage` üzerinden **yalnızca senin tarayıcında, lokalde** tutulur.
  Hiçbir sunucuya veri gönderilmez.
- Ekin listesi `data/crops.json` dosyasından okunur; yeni ürün eklemek için tek yapman
  gereken bu dosyaya bir kayıt eklemek.

## Proje yapısı

```
manifest.json          # Eklenti tanımı (MV3)
service-worker.js      # Arka plan: alarmlar ve bildirimler
data/crops.json        # Ekin verisi (isim, süre, fiyat, görsel)
lib/storage.js         # chrome.storage sarmalayıcısı
lib/alarm-manager.js   # Alarm ekleme/çıkarma/tamamlama mantığı
popup/                 # Açılır pencere arayüzü (3 sekme)
assets/                # İkonlar, ekin görselleri, font
```

## Lisans

Kod [MIT Lisansı](LICENSE) ile lisanslanmıştır. Lisans yalnızca bu deponun **kodunu**
kapsar; oyuna ait isim ve görseller bu kapsama dahil değildir (yukarıdaki disclaimer'a bak).

---

## English

An **unofficial** browser extension for the farming part of the game *Sanalika*. It works as
a planting timer that tracks crop grow times and a simple ledger that calculates the
profit/loss of the seeds you plant.

> ⚠️ **Unofficial project.** This extension is a hobby project and has no official
> affiliation with Sanalika or its developers. The name "Sanalika" and all related
> trademarks, names and artwork belong to their respective owners. The tool is free, not for
> sale, and does not interfere with the game in any way (it is not a bot/automation tool).

### What it does

Three tabs:

- **Timer** — Pick crops and enter how many you planted with `+ / -`. An alarm is set based
  on each crop's real grow time and you get a notification when it's ready. Active alarms are
  listed with a live countdown and you complete a harvest with one click.
- **Profit/Loss** — When harvesting you enter the sale revenue; the extension compares it
  against the cost (seed price) and keeps the net profit in a "receipt" view. Records can be
  edited, deleted, and exported/imported as CSV.
- **Stats** — Total number of harvests, most-planted crop, most-profitable crop, and a
  simple bar chart of per-crop profit.

Screenshots are shown above.

### Installation (developer mode)

The extension is not on any store; load it manually:

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome/Edge.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.
5. Click the toolbar icon to open it.

### Technical notes

- Built with **Manifest V3**, no framework or build step — plain HTML/CSS/JS.
- Permissions are limited to `storage`, `alarms`, `notifications`. **No content scripts and
  no host permissions** — the extension does not inject into the game's page and never talks
  to the game's servers.
- All data is stored **locally in your own browser** via `chrome.storage`. Nothing is sent
  to any server.
- The crop list is read from `data/crops.json`; adding a new crop is just a matter of adding
  an entry to that file.

### Project structure

```
manifest.json          # Extension definition (MV3)
service-worker.js      # Background: alarms and notifications
data/crops.json        # Crop data (name, grow time, price, image)
lib/storage.js         # chrome.storage wrapper
lib/alarm-manager.js   # Add/remove/complete alarm logic
popup/                 # Popup UI (3 tabs)
assets/                # Icons, crop images, font
```

### License

The code is licensed under the [MIT License](LICENSE). The license covers only the **code**
in this repository; the game's name and artwork are not included (see the disclaimer above).
