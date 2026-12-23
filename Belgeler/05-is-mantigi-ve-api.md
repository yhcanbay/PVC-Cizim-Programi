# 05 - Is Mantigi, API Endpointleri ve Notlar

Onceki: 04-cizim-motoru.md
Son belge.

---

## Tam Kullanim Akisi Diyagrami

```
Giris (/login)
  |
  v
Ana Sayfa (/) - CustomerListPage
  |
  |-- Yeni Musteri Ekle (modal)
  |
  +-- Musteri Sec -> /customer/:id - CustomerDetailPage
        |
        |-- Yeni Is Ekle (modal: is adi, adres)
        |
        +-- Is Sec -> /job/:id - JobDetailPage
              |
              |-- Yeni Olcu Ekle -> /drawing/:jobId
              |       |
              |       |-- Boyut Giris Modali (en x boy mm)
              |       |-- Cizim Editoru
              |       |     Kasa tipi/seri/renk sec
              |       |     Alan sec -> Yatay/Dikey Bol
              |       |     Kanat Ekle (pencere/kapi tipi)
              |       |     Cam Tipi Sec
              |       +-- Kaydet -> PvcMeasure (drawingData JSON)
              |
              |-- Mevcut Olcuyu Duzenle -> /drawing/:jobId/:measureId
              |
              |-- Adet Degistir (+ / - butonlar)
              |
              +-- Teklif Olustur
                    |
                    |-- calculateJobQuote(jobId) -> DtoJobQuote
                    |-- Mermer / Siva Tamiri secenekleri
                    |-- Not gir
                    |-- QuoteDocument goruntule
                    |-- KDV orani sec
                    |-- Yazdir (react-to-print)
                    +-- PDF Kaydet -> /job/:id/saved-quotes
```

---

## Tum API Endpointleri

### Kimlik Dogrulama (Public - JWT gerektirmez)

| Method | URL                    | Aciklama                                         |
|--------|------------------------|--------------------------------------------------|
| POST   | /authenticate          | Giris -> {accessToken, refreshToken, userId}     |
| POST   | /register              | Yeni kullanici kaydi                             |
| POST   | /refresh               | {refreshToken} ile yeni accessToken al           |
| POST   | /logout/{username}     | Cikis (refresh token DB'den silinir)             |

### Musteri (Korumal i)

| Method | URL                                | Aciklama              |
|--------|------------------------------------|-----------------------|
| GET    | /customer/getAll                   | Tum musteriler        |
| GET    | /customer/getById/{id}             | ID ile musteri        |
| GET    | /customer/getByFirstName/{name}    | Isme gore ara         |
| POST   | /customer/save                     | Yeni musteri ekle     |
| PUT    | /customer/update/{id}              | Musteri guncelle      |
| DELETE | /customer/delete/{id}              | Musteri sil           |

### Is (Korumal i)

| Method | URL                                | Aciklama              |
|--------|------------------------------------|-----------------------|
| GET    | /job/getAll                        | Tum isler             |
| GET    | /job/getById/{id}                  | ID ile is             |
| GET    | /job/getByCustomerId/{id}          | Musterinin isleri     |
| GET    | /job/getByJobName/{name}           | Is adina gore ara     |
| POST   | /job/save                          | Yeni is olustur       |
| PUT    | /job/update/{id}                   | Is guncelle (durum)   |
| DELETE | /job/delete/{id}                   | Is sil                |

### Olcu (Korumal i)

| Method | URL                                | Aciklama              |
|--------|------------------------------------|-----------------------|
| GET    | /measure/getAll                    | Tum olcüler           |
| GET    | /measure/getByJobId/{jobId}        | Ise ait olcüler       |
| POST   | /measure/save                      | Yeni olcu kaydet      |
| PUT    | /measure/update/{id}               | Olcu guncelle (adet)  |
| DELETE | /measure/delete/{id}               | Olcu sil              |

### PVC Hesaplama (Korumal i)

| Method | URL                                        | Aciklama                  |
|--------|--------------------------------------------|---------------------------|
| GET    | /rest/pvc-measure/calculate/{id}           | Tek olcu hesapla          |
| GET    | /rest/pvc-measure/calculate-job/{jobId}    | Is icin teklif hesapla    |

### Fiyat Listesi (Korumal i)

| Method | URL                                | Aciklama              |
|--------|------------------------------------|-----------------------|
| GET    | /priceList/getAll                  | Fiyat listesi         |
| PUT    | /priceList/update/{value}          | Fiyat guncelle        |

### Kaydedilen Teklif (Korumal i)

| Method | URL                                    | Aciklama                     |
|--------|----------------------------------------|------------------------------|
| POST   | /saved-quote/save                      | PDF kaydet (multipart/form-data)|
| GET    | /saved-quote/getByJobId/{jobId}        | Ise ait teklifler            |
| GET    | /saved-quote/download/{id}             | PDF indir (blob)             |
| DELETE | /saved-quote/delete/{id}               | Teklif sil                   |

### Sirket Bilgisi (Korumal i)

| Method | URL                                        | Aciklama                  |
|--------|--------------------------------------------|---------------------------|
| GET    | /company-information/getAll                | Sirket bilgisi            |
| POST   | /company-information/save                  | Sirket bilgisi ekle       |
| PUT    | /company-information/update/{id}           | Sirket bilgisi guncelle   |

---

## Fiyatlandirma ve Teklif Sistemi

### Urun Kodu -> Turkce Ad Eslesmeleri

| Urun Kodu              | Turkce Adi                     | Birim |
|------------------------|--------------------------------|-------|
| WIN60_BEYAZ            | WIN60 PROFILI (BEYAZ)          | mtul  |
| WIN60_KAHVERENGI       | WIN60 PROFILI (KAHVERENGI)     | mtul  |
| WIN60_ANTRASIT         | WIN60 PROFILI (ANTRASIT)       | mtul  |
| WIN70_BEYAZ            | WIN70 PROFILI (BEYAZ)          | mtul  |
| WIN70_KAHVERENGI       | WIN70 PROFILI (KAHVERENGI)     | mtul  |
| WIN70_ANTRASIT         | WIN70 PROFILI (ANTRASIT)       | mtul  |
| SURME_BEYAZ            | SURMELI PROFIL (BEYAZ)         | mtul  |
| SURME_KAHVERENGI       | SURMELI PROFIL (KAHVERENGI)    | mtul  |
| SURME_ANTRASIT         | SURMELI PROFIL (ANTRASIT)      | mtul  |
| KAPI_PROFILI_BEYAZ     | KAPI PROFILI (BEYAZ)           | mtul  |
| KAPI_PROFILI_KAHVERENGI | KAPI PROFILI (KAHVERENGI)     | mtul  |
| KAPI_PROFILI_ANTRASIT  | KAPI PROFILI (ANTRASIT)        | mtul  |
| DOGRAMA_PROFILI        | DOGRAMA PROFILI                | mtul  |
| TEK_CAM                | TEK CAM                        | m2    |
| CIFT_CAM               | CIFT CAM                       | m2    |
| ISI_CAM                | ISI CAM                        | m2    |
| BUZLU_ISI_CAM          | BUZLU ISI CAM                  | m2    |
| BUZLU_TEK_CAM          | BUZLU TEK CAM                  | m2    |
| BUZLU_CIFT_CAM         | BUZLU CIFT CAM                 | m2    |
| LAMBIRI                | LAMBIRI                        | m2    |
| SINERJI                | SINERJI                        | m2    |
| TEK_ACILIM_ISPANYOLET  | TEK ACILIM ISPANYOLET          | adet  |
| CIFT_ACILIM_AKSESUARI  | CIFT ACILIM AKSESUARI          | adet  |
| VASISTAS_AKSESUARI     | VASISTAS AKSESUARI             | adet  |
| KILITLI_KAPI_KILIDI    | KILITLI KAPI KILIDI            | adet  |
| BALKON_KILIDI          | BALKON KILIDI                  | adet  |
| WC_KILIDI              | WC KILIDI                      | adet  |
| IC_KAPI_KILIDI         | IC KAPI KILIDI                 | adet  |
| MONTAJ_MALZEMESI       | MONTAJ MALZEMESI               | -     |
| MERMER                 | MERMER                         | m2    |
| SIVA_TAMIRI            | SIVA TAMIRI                    | m2    |
| NAKLIYE                | NAKLIYE                        | -     |

### KDV Hesabi

subtotal  = Sum(birim_fiyat * miktar) -- her urun icin
kdvAmount = subtotal * kdvRate       -- kullanici %0/%1/%10/%20 secer
total     = subtotal + kdvAmount

Cam alani bilincli olarak kasanin dis olcusunden hesaplanir; profil payi dusulmez.
Genel toplam elle degistirilirse ara toplam ve KDV geriye dogru hesaplanir, belgeye ek satir yazilmaz.

---

## Onemli Tasarim Kararlari

### 1. Composite Pattern - Her Iki Katmanda Ayni Yapi
Frontend ve backend ayni JSON yapisini kullanir. Frontend serialize eder,
backend deserialize edip recursive hesapla() cagirir.
Bu sayede iki taraf tamamen senkron calisir, ekstra donusum gerekmez.

### 2. drawingData - TEXT Sutunu
PVC olcusunun cizim verisi TEXT tipinde JSON olarak saklanir.
Avantaji: Cizim yapisi degistiginde veritabani sema degisikligine gerek kalmaz.

### 3. Renk Bazli Profil Fiyatlandirmasi
WIN60_BEYAZ, WIN60_KAHVERENGI gibi kombinasyon urun kodlari kullanilir.
Ayni profil tipinin farkli renklerinin farkli fiyatlandirilmasini saglar.

### 4. PDF - Dosya Sistemi Deposu
Teklifler veritabaninda degil disk uzerinde PDF olarak saklanir.
Metadata (dosya adi, yol, tutarlar) DB'de tutulur.
Buyuk binary verilerin DB'ye yuklenmesini onler.

### 5. splitOffset vs. oran
Kayit bileseninin bolme noktasi:
- splitOffset (mm): Kenardan mesafe - oncelikli kullanilir
- oran (0.0-1.0): Oran - splitOffset yoksa fallback olarak kullanilir

### 6. UUID ile Bilesen Kimlig i
Her ICizimParcasi bilesenine UUID atanir.
- React render'inda kararli key'ler saglar
- Secim mekanizmasinin dogru calismasi garantilenir

### 7. forceLightMode
DrawingPage her zaman beyaz arkaplanda render edilir (Konva canvas icin).
Kullanici dark mode'da olsa bile:
- DrawingPage acildiginda: forceLightMode() cagrilir
- DrawingPage kapandiginda: restoreTheme() ile eski tema geri gelir

### 8. Token Guvenlik - Cift Katman
- ProtectedRoute: Rota seviyesinde istemci tarafli kontrol (JWT exp kontrolu)
- Axios interceptor: API cagrisi seviyesinde otomatik token yenileme

---

## Gelistirme Ortami Kurulumu

### Adim 1: PostgreSQL Veritabani

```sql
CREATE DATABASE pvc_app;
-- Baglanim: localhost:5432, kullanici: postgres, sifre: <DB_PASSWORD>
```

### Adim 2: Backend Calistirma

```powershell
cd c:\Yazilim\React_Ders\PvcApp
.\mvnw spring-boot:run
# Backend: http://localhost:8080
# Ilk calistirmada tablolar otomatik olusur (ddl-auto=update)
```

### Adim 3: Fiyat Verisi Yukleme (ilk kurulum)

```powershell
# PostgreSQL'e baglan ve calistir:
psql -U postgres -d pvc_app -f database_migration_color_prices.sql
```

### Adim 4: Frontend Calistirma

```powershell
cd c:\Yazilim\React_Ders\ReactProject1
npm install      # ilk kurulum
npm run dev
# Frontend: http://localhost:5173
```

### Adim 5: Yeni Kullanici Olusturma

```http
POST http://localhost:8080/register
Content-Type: application/json

{ "username": "sirket_kullanici", "password": "sifre" }
```

---

## Bilinen Kisitlamalar ve Notlar

1. CORS: Sadece localhost:5173 ve localhost:3000'e izin verilir.
   Production'da WebConfig.java guncellenmeli.

2. JWT Secret: application.properties'te hardcoded.
   Production'da ortam degiskeni kullanilmali.

3. PDF Yolu: pvc-app-data/ goreli yoldur.
   Production'da mutlak yol yapılandırılmalı.

4. TypeScript: ts_errors.log dosyasi bazi geici TypeScript hatalarinin
   yoksayildigini gosterir. Bazi API yanitlari 'any' tipiyle islenir.

5. Tek Sirket Modeli: Her kullanici kendi musteri/is/fiyat listesine sahiptir.
   companyUserId ile izolasyon saglanir.

6. Eski Bilesen Kalintilari: ActionPanel.tsx ve LeftControlPanel.tsx eski versiyonlardir.
   Aktif olarak RightSidePanel.tsx kullanilmaktadir.

7. App.jsx / main.jsx Kalintilari: src/ icinde hem .tsx hem .jsx dosyalari var.
   Aktif giris noktasi main.tsx ve App.tsx'dir.

8. Material UI: @mui/material bagimliligı mevcuttur ancak buyuk olcude
   Vanilla CSS ve inline stil tercih edilmistir.

