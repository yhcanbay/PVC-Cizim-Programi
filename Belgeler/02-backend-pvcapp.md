# 02 - Backend: PvcApp (Spring Boot)

Onceki: 01-genel-bakis-ve-mimari.md
Sonraki: 03-frontend-reactproject1.md

---

## Klasor ve Dosya Yapisi

```
PvcApp/
  pom.xml                              <- Maven bagimliliklar
  database_migration_color_prices.sql  <- Fiyat verisi SQL
  pvc-app-data/saved-quotes/           <- PDF depolama dizini
  src/main/java/com/yhcanbay/PvcApp/
    adapter/        <- Entity <-> DTO donusum katmani
    config/
      AppConfig.java   <- BCrypt + AuthenticationProvider Bean
      WebConfig.java   <- CORS + Spring Security filtre zinciri
    controller/     <- REST endpoint tanimlari (interface)
      impl/         <- Controller gerceklemeleri
    dto/            <- Data Transfer Objects (API modelleri)
    entity/         <- JPA entity siniflari (veritabani tablolari)
    jwt/            <- JWT altyapisi (filter, service, request/response)
    model/drawing/  <- Cizim hesaplama motoru (Composite Pattern)
      enums/        <- SashType, WindowOpeningType, DoorOpeningType
    repository/     <- Spring Data JPA repository arayuzleri
    seeder/         <- Baslangic veri yukleyicileri
    service/        <- Servis arayuzleri (interface)
      impl/         <- Servis gerceklemeleri
  src/main/resources/
    application.properties  <- Veritabani, JWT, uygulama ayarlari
```

---

## Entity Modeli (Veritabani Tablolari)

### CompanyUser (Sirket Kullanicisi)
Spring Security UserDetails implement eder.

Alanlar: companyUserId (PK), username, password (BCrypt)
Iliskiler:
  - CompanyInformation (1:1) - sirket adi, telefon, adres
  - Customer (1:N)           - sirkete ait musteriler
  - PriceList (1:N)          - sirkete ozgu fiyat listesi
  - RefreshToken (1:N)       - aktif refresh tokenlar

### Customer (Musteri)
Alanlar: customerId (PK), firstName, lastName, phoneNumber, companyUser (FK)
Iliskiler:
  - Job (1:N) - musteriye ait isler

### Job (Is / Proje)
Alanlar: jobId (PK), jobName, jobAddress, customer (FK), state (FK)
Iliskiler:
  - Measure (1:N) - ise ait olcüler

### State (Is Durumu)
Sabit degerler: TEKLIF_VERILDI, ONAYLANDI

### Measure (Soyut Olcu)
Alanlar: measureId (PK), quantity (adet), job (FK)
Alt sinif:
  PvcMeasure: en (int, mm), boy (int, mm), drawingData (TEXT - JSON)

### PriceList (Fiyat Listesi)
Alanlar: value (urun kodu), price (BigDecimal), unit, companyUser (FK)
Ornek: ('WIN60_BEYAZ', 234.00, 'mtul', 1)

### SavedQuote (Kaydedilen Teklif PDF)
Alanlar: savedQuoteId, jobId, customerId, fileName, filePath,
         createdAt, quoteTitle, subtotal, kdvAmount, total,
         includeDrawings, drawingScale, drawingsOnSeparatePage, note

### RefreshToken
Alanlar: tokenId, token (UUID string), expireDate, user (FK CompanyUser)

### Iliski Ozeti

```
CompanyUser --1:1-- CompanyInformation
CompanyUser --1:N-- Customer
CompanyUser --1:N-- PriceList
Customer    --1:N-- Job
Job         --N:1-- State
Job         --1:N-- Measure (PvcMeasure)
CompanyUser --1:N-- RefreshToken
```

---

## Guvenlik ve JWT

### Giris Akisi
```
POST /authenticate { username, password }
  -> AuthenticationProvider kimlik dogrular
  -> JwtService.generateToken(user)  -> accessToken (15 dk)
  -> createRefreshToken(user)        -> refreshToken (24 saat, UUID string)
  -> Yanit: { accessToken, refreshToken, userId }
```

### Korumal i Istek
```
HTTP Istegi
  -> JwtAuthenticationFilter.doFilterInternal()
  -> Header'dan "Bearer <token>" ceker
  -> JwtService ile token dogrular + kullanici ceker
  -> SecurityContext'e set eder
  -> Controller calisir
```

### Token Yenileme
```
POST /refresh { refreshToken }
  -> RefreshToken DB'de bulunur, süresi kontrol edilir
  -> Yeni accessToken uretilir
  -> Yanit: { accessToken }
```

### Giris Yapma (Logout)
```
POST /logout/{username}
  -> refresh_token tablosundan kullanicinin tokenlari silinir
  -> Istemci tarafinda localStorage temizlenir
```

### CORS Ayarlari (WebConfig.java)
```java
allowedOrigins: localhost:5173, 127.0.0.1:5173, localhost:3000
allowedMethods: GET, POST, PUT, DELETE, OPTIONS
allowCredentials: true
```

---

## Servis Katmani

Her servis bir interface + impl ciftiyle yazilmistir:

| Interface                | Impl                          | Sorumluluk                          |
|--------------------------|-------------------------------|-------------------------------------|
| IAuthService             | AuthService                   | Giris, kayit, token yenileme        |
| ICustomerService         | CustomerServiceImpl           | Musteri CRUD                        |
| IJobService              | JobServiceImpl                | Is CRUD, durum degistirme           |
| IMeasureService          | MeasureServiceImpl            | Olcu CRUD                           |
| IPvcMeasureService       | PvcMeasureServiceImpl         | PVC olcu + HESAPLAMA MOTORU         |
| ISavedQuoteService       | SavedQuoteServiceImpl         | PDF kaydetme/okuma/silme            |
| IPriceListService        | PriceListServiceImpl          | Fiyat listesi okuma/guncelleme      |
| ICompanyInformationService| CompanyInformationServiceImpl | Sirket bilgisi CRUD                |
| ICompanyUserService      | CompanyUserServiceImpl        | Kullanici bilgisi okuma             |

---

## Adapter Katmani

Her entity icin bir Adapter sinifi vardir. Singleton pattern kullanilmistir.

Metodlar:
- toDto(entity) -> DTO
- createEntity(dto) -> yeni entity
- updateEntity(dto, entity) -> mevcut entity guncelle

Ornek: PvcMeasureAdapter, CustomerAdapter, JobAdapter...

---

## Teklif Kaydetme Servisi (SavedQuoteServiceImpl)

PDF dosyalari disk uzerinde guvenceli sekilde saklanir.

```
Dizin yapisi:
  pvc-app-data/saved-quotes/job-{jobId}/
    teklif-job-{jobId}-{yyyyMMdd-HHmmss}-{uuid8karakter}.pdf

Guvenlik kontrolleri:
  1. Dosya turu kontrolu: application/pdf MIME + .pdf uzantisi
  2. Path traversal saldirisi tespiti: normalize + parent kontrol
  3. UUID ile benzersiz dosya adi

Veritabanina kaydedilen metadata:
  jobId, customerId, fileName, filePath, createdAt,
  quoteTitle, subtotal, kdvAmount, total,
  includeDrawings, drawingScale, drawingsOnSeparatePage, note
```

---

## Veritabani Yapılandirmasi (application.properties)

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/pvc_app
spring.datasource.username=postgres
spring.datasource.password=1234
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.maximum-pool-size=20
jwt.secret=ToNsOF7L117UlexNh8WLssJVovTkKoRyMFT6fJh7lT5EoAhMDF9XsyTXe30
jwt.expiration=900000
jwt.refresh.expiration=86400000
app.saved-quotes-dir=pvc-app-data/saved-quotes
```

NOT: jwt.secret degeri production ortaminda mutlaka ortam degiskeni ile saglanmalidir.

---

## Renk Bazli Fiyat Verisi (database_migration_color_prices.sql)

```sql
INSERT INTO price_list (value, price, unit, company_user_id) VALUES
  ('WIN60_BEYAZ',      234.00, 'mtul', 1),
  ('WIN60_KAHVERENGI', 250.00, 'mtul', 1),
  ('WIN60_ANTRASIT',   260.00, 'mtul', 1),
  ('WIN70_BEYAZ',      244.00, 'mtul', 1),
  ('WIN70_KAHVERENGI', 260.00, 'mtul', 1),
  ('WIN70_ANTRASIT',   270.00, 'mtul', 1),
  ('SURME_BEYAZ',      234.00, 'mtul', 1),
  ('SURME_KAHVERENGI', 250.00, 'mtul', 1),
  ('SURME_ANTRASIT',   260.00, 'mtul', 1);
```

