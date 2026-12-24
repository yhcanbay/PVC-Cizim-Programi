# 01 - Genel Bakış ve Sistem Mimarisi

Ana dizin: [proje-ozet.md](../proje-ozet.md) | Sonraki: [02 - Backend](02-backend-pvcapp.md)

## Projenin amacı

PVC ve alüminyum doğrama işletmelerinin günlük iş akışını dijitalleştirir. Firma sahibi:

- müşterilerini ve müşteriye ait işleri kaydeder,
- işin pencere ve kapılarını ölçüsüyle birlikte görsel olarak çizer,
- gereken profil, cam ve aksesuar miktarını otomatik hesaplatır,
- fiyat teklifi hazırlar, yazdırır ve PDF olarak arşivler,
- gelir ve giderlerini takip eder.

Her kullanıcı bağımsız bir firmadır ve yalnızca kendi kayıtlarını görür.

## Temel kullanım akışı

1. **Giriş:** Hesabı sistem yöneticisi açar. İlk girişte parola değiştirilir.
2. **Müşteri:** Ad, soyad ve telefon girilir.
3. **İş:** Müşteriye iş adı ve adresiyle iş açılır. Durumu **Teklif Verildi** ile başlar, sonra **Onaylandı** yapılabilir.
4. **Ölçü ve çizim:** En ve boy (mm), profil serisi, kasa tipi ve renk seçilir; bölme, kanat ve dolgu eklenir.
5. **Teklif:** Backend miktarları ve firmanın fiyat listesine göre tutarları hesaplar. Teklif kendi sayfasında açılır; KDV oranı, birim fiyatlar ve toplam orada değiştirilebilir.
6. **Arşiv:** Teklif PDF olarak kaydedilir ve işin sayfasından yeniden açılır.

## Sistem mimarisi

```
Tarayıcı
   |  yerelde  http://127.0.0.1:5173   (Vite geliştirme sunucusu)
   |  yayında  https://alan-adı        (Caddy, sonra Nginx)
   v
React uygulaması (ReactProject1)
   |  /api/...  aynı adres üzerinden vekille iletilir
   v
Spring Boot (PvcApp), 8080
   |-- PostgreSQL           kayıtlar
   +-- SAVED_QUOTES_DIR     teklif PDF'leri (dosya sistemi)
```

Backend yalnızca `PUBLIC_APP_ORIGIN` adresinden gelen istekleri kabul eder. Yerelde bu adres `http://127.0.0.1:5173`'tür. `http://localhost:5173` tarayıcı için ayrı bir adres sayıldığından geliştirme sunucusu onu doğru adrese yönlendirir.

## Teknolojiler

Kesin sürümler için `PvcApp/pom.xml` ve `ReactProject1/package.json` esastır.

| Katman | Kullanılan |
|---|---|
| Backend | Java 21, Spring Boot 4.0, Spring Security, Spring Data JPA (Hibernate), Lombok |
| Veritabanı | PostgreSQL; şema değişiklikleri Flyway ile |
| Oturum | JWT (jjwt) ve HttpOnly yenileme çerezi |
| PDF denetimi | Apache PDFBox |
| Arayüz | React 19, TypeScript 5.9, Vite 7, React Router 7, Axios |
| Çizim | Konva, react-konva |
| Teklif çıktısı | html2pdf.js (kaydetme), react-to-print (yazdırma) |
| Stil | Düz CSS: ortak değişken ve düzenler `index.css` içinde, diğerleri bileşenlerin yanında |
| Test | JUnit, Selenium (`E2eTests/`), Playwright |
| Yayın | Docker Compose, Caddy, Nginx |

## Kurulum

Yerel geliştirme, yayın ve mevcut verilerin geçişi [06 - Güvenlik, kurulum ve veri geçişi](06-guvenlik-ve-gecis.md) belgesindedir.
