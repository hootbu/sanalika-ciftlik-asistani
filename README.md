# Sanalika Çiftlik Asistanı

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
