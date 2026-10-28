# 01 - Genel Bakis ve Sistem Mimarisi

Ana dizin: proje-ozet.md
Sonraki: 02-backend-pvcapp.md

---

## Projenin Amaci

PVC Yonetim Sistemi, PVC ve aluminyum dograma isletmelerinin gunluk is akisini
dijitallestirir. Bir dograma ustasi veya firma sahibi bu sistemi kullanarak:

- Musterilerini kayit alabilir
- Her musteri icin is (proje) acabilir
- Her ise ait pencere/kapi olculerini girebilir ve gorsel olarak cizebilir
- Sisteme cizilen her pencerenin hangi profil, cam, aksesuar gerektirdigini otomatik hesaplatabilir
- Hazir teklif belgesi olusturabilir ve PDF olarak kaydedebilir

---

## Temel Kullanim Akisi

1. Kullanici Girisi      - username / password ile JWT token alinir
2. Musteri Olusturma    - Ad, soyad, telefon bilgileri girilir
3. Is Olusturma         - Musteriye ait proje (is adi, adresi, durumu: TEKLIF_VERILDI)
4. Olcu Girisi          - Pencere/kapi boyutlari (en x boy mm, adet)
5. Cizim Editorü        - Gorsel editorde kasa tipi, bolme, kanat ve cam secilir
6. Otomatik Hesaplama   - Backend; profil metresi, cam alani, aksesuar adetini hesaplar
7. Teklif Olusturma     - Fiyat listesinden birim fiyatlar cekilir, KDV eklenir
8. PDF Kaydetme         - Teklif belgesi PDF olarak sunucuya yuklenir, tekrar acilabilir

---

## Sistem Mimarisi

```
+----------------------------------------------------------+
|              React Frontend  (Vite SPA)                  |
|  localhost:5173                                          |
|                                                          |
|  [Login] [Musteri Listesi] [Musteri Detay] [Is Detay]   |
|  [Cizim Editoru] [Fiyat Listesi] [Kaydedilen Teklifler] |
+-------------------------+--------------------------------+
                          |  HTTP REST + JWT Bearer Token
                          |  axios -> http://localhost:8080
                          v
+----------------------------------------------------------+
|            Spring Boot Backend  (PvcApp)                 |
|  localhost:8080                                          |
|                                                          |
|  Controllers -> Services -> Repositories -> PostgreSQL   |
|                                                          |
|  Ozel Modul: Cizim Hesaplama Motoru (Composite Pattern) |
|  Ozel Modul: PDF Kayit Servisi (Dosya Sistemi)          |
+-------------------------+--------------------------------+
                          |  JPA / Hibernate
                          v
+----------------------------------------------------------+
|                  PostgreSQL Veritabani                   |
|  pvc_app veritabani, public semasi                       |
|  Tablolar: company_user, customer, job, measure,         |
|            pvc_measure, price_list, saved_quote,         |
|            refresh_token, state, company_information     |
+----------------------------------------------------------+
                          |  Dosya Sistemi
                          v
+----------------------------------------------------------+
|  pvc-app-data/saved-quotes/                              |
|  job-{id}/teklif-job-{id}-{tarih}-{uuid}.pdf            |
+----------------------------------------------------------+
```

---

## Teknoloji Yigini Ozeti

### Backend (PvcApp)

| Bilesен             | Versiyon / Kutüphane          |
|---------------------|-------------------------------|
| Dil                 | Java 21                       |
| Framework           | Spring Boot 4.0.2             |
| ORM                 | Spring Data JPA + Hibernate   |
| Guvenlik            | Spring Security + JWT 0.11.5  |
| Veritabani          | PostgreSQL                    |
| Kod Kolayligi       | Lombok                        |
| JSON                | Jackson Databind              |
| Dogrulama           | Spring Boot Validation        |
| Build               | Maven (mvnw wrapper)          |

### Frontend (ReactProject1)

| Bilesен             | Versiyon / Kutüphane          |
|---------------------|-------------------------------|
| Cerceve             | React 19.1.1                  |
| Dil                 | TypeScript 5.9.3              |
| Build Araci         | Vite 7.1.7                   |
| Routing             | React Router DOM v7.12.0      |
| HTTP Istemci        | Axios 1.13.2                  |
| Canvas/Cizim        | Konva 10.2 + React-Konva 19.2 |
| PDF Olusturma       | html2pdf.js 0.14.0            |
| Baski               | react-to-print 3.2.0          |
| UUID                | uuid 13.0.0                   |
| CSS                 | Vanilla CSS + CSS Degiskenleri|

---

## Calisma Ortami Gereksinimleri

- Java 21+
- Node.js 18+
- PostgreSQL 14+
- Maven (mvnw ile otomatik)

## Veritabani Baglantisi

```
Host     : localhost
Port     : 5432
Database : pvc_app
Username : postgres
Password : <DB_PASSWORD>
Schema   : public
```

## JWT Konfigurasyonu

- Access Token suresi  : 900000 ms (15 dakika)
- Refresh Token suresi : 86400000 ms (24 saat)
- CORS izin verilen    : localhost:5173, 127.0.0.1:5173, localhost:3000

