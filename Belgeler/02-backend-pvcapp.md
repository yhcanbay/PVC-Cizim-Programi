# 02 - Backend: PvcApp (Spring Boot)

Önceki: [01 - Genel bakış](01-genel-bakis-ve-mimari.md) | Sonraki: [03 - Frontend](03-frontend-reactproject1.md)

## Klasör yapısı

```
PvcApp/src/main/
  java/com/yhcanbay/PvcApp/
    adapter/        entity <-> DTO dönüşümü
    config/         Spring Security, CORS, parola ve Flyway ayarları
    controller/     REST uçları (impl/ altında)
    dto/            API modelleri; yazma istekleri WriteRequests içinde
    entity/         JPA tabloları
    jwt/            access token üretimi ve doğrulama filtresi
    model/          ürünler, miktar tablosu, teklif hesabı
    model/drawing/  çizim ağacı ve miktar hesabı
    repository/     Spring Data arayüzleri
    security/       sahiplik, girdi, PDF, istek ve hız sınırı denetimleri
    seeder/         ilk yönetici, iş durumları ve başlangıç fiyatları
    service/        servis arayüzleri ve impl/ gerçeklemeleri
  java/db/migration/       Java ile yazılmış Flyway geçişi (V3)
  resources/db/migration/  SQL geçişleri
```

## Veritabanı

Şemayı Flyway yönetir; Hibernate yalnızca doğrular (`ddl-auto=validate`). **Yeni tablo, sütun veya veri düzeltmesi yeni bir `V<n>__Aciklama.sql` dosyası ister.** Uygulanmış bir geçiş dosyası değiştirilmez.

| Geçiş | İçerik |
|---|---|
| V1 | Eski şema |
| V2 | Firma izolasyonu, oturumlar, fiyat listesine firma bazlı tekillik |
| V3 | Eski teklif PDF'lerinin doğrulanması |
| V4 | Bütünlük kısıtları (eksi veya sonsuz fiyat yasağı gibi) |
| V5 | Kapı profili fiyatının üç renge ayrılması |
| V6 | Hesaplamada kullanılmayan dört fiyat kodunun silinmesi |
| V7 | Fiyatların kuruşu kuruşuna tutulması (`real` yerine `numeric(15,2)`) |

### Tablolar

```
company_user --1:1-- company_information
             --1:N-- price_list
             --1:N-- finance_entry  --N:1-- job (isteğe bağlı)
             --1:N-- customer --1:N-- job --1:N-- measure (pvc_measure)
             --1:N-- auth_session --1:N-- refresh_token
job          --N:1-- state
saved_quote  iş ve müşteri numarasını tutar
```

| Tablo | Önemli alanlar |
|---|---|
| `company_user` | kullanıcı adı, BCrypt parola, rol (`SYSTEM_ADMIN` / `COMPANY_USER`), etkinlik, parola değiştirme zorunluluğu |
| `customer` | ad, soyad, telefon |
| `job` | iş adı, adres, durum (`TEKLIF_VERILDI` / `ONAYLANDI`) |
| `measure` + `pvc_measure` | adet; en ve boy (mm), `drawing_data` (çizimin JSON hâli) |
| `price_list` | ürün kodu, birim fiyat, birim; kod her firmada tektir |
| `finance_entry` | gelir/gider türü, kategori, tutar, tarih, açıklama |
| `saved_quote` | dosya yolu, SHA-256 özeti, ara toplam, KDV, toplam, çizim ayarları |
| `auth_session`, `refresh_token` | oturumlar; token'ın yalnızca özeti saklanır |

## Servisler

Her servis bir arayüz ve `impl/` altındaki gerçeklemesinden oluşur. `AuthService` ayrı bir arayüz kullanmaz.

| Servis | Sorumluluk |
|---|---|
| `AuthService` | giriş, oturum yenileme, çıkış, parola değişimi |
| `CustomerServiceImpl`, `JobServiceImpl` | müşteri ve iş kayıtları; silmede bağlı teklif PDF'leri de kaldırılır, gelir-gider kayıtları ise bağlantısı koparılarak kalır |
| `MeasureServiceImpl` | ölçü ve çizim kayıtları |
| `PvcMeasureServiceImpl` | çizimden miktar hesabı, iş teklifi ve değişen teklifin yeniden hesaplanması ([04](04-cizim-motoru.md)) |
| `PriceListServiceImpl` | firmanın fiyat listesi |
| `SavedQuoteServiceImpl` | teklif PDF'lerini saklama, indirme, silme |
| `FinanceEntryServiceImpl` | gelir-gider kayıtları, ay ay dökülen yıllık özet |
| `CompanyInformationServiceImpl` | tekliflerde görünen firma bilgisi |

Kayıtlara `Ownership` ve `CurrentUser` üzerinden erişilir. Başka firmanın kaydı istendiğinde yanıt 404'tür; yeni bir uç eklerken aynı yol izlenmelidir.

## Teklif PDF'lerinin saklanması

- Dosya `SAVED_QUOTES_DIR` altında `company-{id}/job-{id}/{uuid}.pdf` yoluna yazılır. Veritabanındaki yol görelidir.
- En fazla 25 MiB, gerçek ve etkin içerik taşımayan PDF kabul edilir.
- Ara toplam + KDV = toplam olmalı ve KDV oranı 0, 1, 10 veya 20 olmalıdır. Aksi hâlde kayıt reddedilir. Oranlar tek yerde, `QuotePricing.KDV_RATES` içinde tanımlıdır.
- İndirmede dosyanın SHA-256 özeti kontrol edilir.

## Güvenlik

Oturum, CSRF, hız sınırı, hata kodları ve hesap yönetimi [06 - Güvenlik, kurulum ve veri geçişi](06-guvenlik-ve-gecis.md) belgesinde tanımlıdır.

## Testler

| Sınıf | Veritabanı |
|---|---|
| `DrawingCalculationTests`, `QuotePricingTests`, `SecurityValidationTests` | gerekmez |
| Adı `AiTests` ile biten sınıflar (örneğin `MeasureAdapterAiTests`) | gerekmez |
| `QuoteIntegrationTests`, `SecurityIntegrationTests` | yalnızca `TEST_DB_URL` verilince çalışır |

`TEST_DB_URL` boş ve ayrı bir test veritabanını göstermelidir. Ayrıntılar 06 numaralı belgededir.

| Komut | Ne çalışır? |
|---|---|
| `mvnw test` | Yalnız birim testleri (Surefire) |
| `mvnw clean verify` | Birim ve entegrasyon testleri (Failsafe), ardından kapsam raporu |
| `mvnw verify -DskipUnitTests` | Yalnız entegrasyon testleri |

Adı `IntegrationTests` ile biten sınıflar entegrasyon testi sayılır. Adı `AiTests` ile bitenler birim testidir. Bunları OpsBridge'deki yapay zekâ süreci yazar, testler geçer ve kapsam artarsa `main` dalına birleştirir.

### Test kapsamı (JaCoCo)

Rapor `PvcApp/target/site/jacoco/index.html` dosyasına yazılır. İki test grubu sonucunu aynı dosyaya (`target/jacoco.exec`) eklediği için rapor ikisini birlikte gösterir. `TEST_DB_URL` verilmezse yalnız birim testleri sayılır ve kapsam düşük görünür.

- Lombok'un ürettiği kod sayılmaz (`lombok.config`).
- `db.migration` paketi rapora girmez: eski veritabanını bir kez dönüştürür ve veritabanı olmadan birim testi yazılamaz.
