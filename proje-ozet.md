# PVC Yönetim Sistemi - Proje Özeti (Ana Dizin)

PVC ve alüminyum doğrama işletmeleri için müşteri ve iş takibi, görsel pencere/kapı çizimi ve teklif hazırlama uygulaması.

## Belgeler

| No | Belge | İçerik |
|---|---|---|
| 01 | [Genel bakış ve mimari](Belgeler/01-genel-bakis-ve-mimari.md) | Amaç, kullanım akışı, mimari, teknolojiler |
| 02 | [Backend](Belgeler/02-backend-pvcapp.md) | Spring Boot yapısı, tablolar, servisler, testler |
| 03 | [Frontend](Belgeler/03-frontend-reactproject1.md) | Sayfalar, bileşenler, oturum, komutlar |
| 04 | [Çizim motoru](Belgeler/04-cizim-motoru.md) | Çizim ağacı, görüntüleme ve hesaplama |
| 05 | [İş mantığı ve API](Belgeler/05-is-mantigi-ve-api.md) | Fiyatlandırma kuralları, ürün kodları, API uçları |
| 06 | [Güvenlik, kurulum ve veri geçişi](Belgeler/06-guvenlik-ve-gecis.md) | Yerel geliştirme, yayın, hesap yönetimi, oturum |
| 07 | [Güvenlik doğrulama raporu](Belgeler/07-guvenlik-dogrulama.md) | 29 Ekim 2026 kontrol sonuçları |
| 08 | [Jenkins pipeline](Belgeler/08-jenkins-pipeline.md) | Pipeline aşamaları, test ve yayın ortamları, Jenkins kurulumu |

## Yerelde çalıştırma

- Backend: `http://127.0.0.1:8080`. Veritabanı ve ortam ayarları [06](Belgeler/06-guvenlik-ve-gecis.md) numaralı belgenin "Yerel geliştirme" bölümündedir.
- Arayüz: `ReactProject1` içinde `npm ci`, ardından `npm run dev`. Adres `http://127.0.0.1:5173`.

## Klasörler

```
PVC-Cizim-Programi/
  PvcApp/          Spring Boot backend (Java 21, Maven)
  ReactProject1/   React + Vite + TypeScript arayüzü
  Belgeler/        proje belgeleri
  deploy/          Caddy ve ngrok ayarı
  tools/           hesap yönetimi ve bağımlılık tarama betikleri
  pvc-app-data/    eski teklif PDF'leri (Git'e eklenmez)
```

## Temel kavramlar

| Türkçe (arayüz) | İngilizce (backend) | Açıklama |
|---|---|---|
| Kasa | Frame | Ana pencere/kapı çerçevesi; seri, tip ve renk taşır |
| Kayıt | Slat | Yatay veya dikey bölme profili |
| Kanat | Sash | Açılır pencere veya kapı kanadı |
| Dolgu | Filling | Cam veya lambiri alanı |
| Ölçü | Measure | Bir pencere/kapı: en × boy (mm) ve adet |
| İş | Job | Müşteriye ait proje/sipariş |
| Teklif | Quote | Malzeme ve fiyat dökümü |
