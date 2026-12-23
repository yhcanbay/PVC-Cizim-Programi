# 05 - İş Mantığı ve API

Önceki: [04 - Çizim motoru](04-cizim-motoru.md) | Sonraki: [06 - Güvenlik, kurulum ve veri geçişi](06-guvenlik-ve-gecis.md)

## Fiyatlandırma kuralları

- **Profil:** Kasa, kayıt ve pencere kanadı çevresi seri ve renge göre fiyatlanır (`WIN70_ANTRASIT` gibi).
- **Kapı kanadı:** Kendi profil kodlarını kullanır ve kasanın rengine göre fiyatlanır (`KAPI_PROFILI_<RENK>`).
- **Cam ve lambiri:** Alan dış ölçüden hesaplanır; profil payı **bilinçli olarak** düşülmez.
- **Montaj malzemesi:** Toplam profil uzunluğunun onda biri, tam sayıya yuvarlanır.
- **Nakliye:** Her teklifte 1 adet.
- **Mermer ve sıva tamiri:** Kullanıcı isterse m² girerek ekler.
- **Adet:** Ölçünün adedi bütün miktarları çarpar.
- **KDV:** Kullanıcı %0, %1, %10 veya %20 seçer; başlangıç değeri %20'dir.
- **Elle toplam:** Genel toplam değiştirilirse ara toplam ve KDV geriye doğru hesaplanır, belgeye ek satır yazılmaz.
- **Yuvarlama:** Her satır kuruşa yuvarlanır; ara toplam yuvarlanmış satırların toplamıdır.

Bütün hesap backend'dedir: tutarlar ve KDV oranları `QuotePricing`, miktarlar [çizim motoru](04-cizim-motoru.md). Arayüz yalnızca sonucu gösterir.

## Ürün kodları

Yeni firmaya bu 31 kod başlangıç fiyatıyla eklenir. Listede yalnızca bir teklifte kullanılabilen kodlar bulunur; bunu `QuoteIntegrationTests` denetler.

| Kod | Ürün | Birim |
|---|---|---|
| `WIN60_BEYAZ`, `WIN60_KAHVERENGI`, `WIN60_ANTRASIT` | Win60 profili | mtül |
| `WIN70_BEYAZ`, `WIN70_KAHVERENGI`, `WIN70_ANTRASIT` | Win70 profili | mtül |
| `SURME_BEYAZ`, `SURME_KAHVERENGI`, `SURME_ANTRASIT` | Sürme profili | mtül |
| `KAPI_PROFILI_BEYAZ`, `KAPI_PROFILI_KAHVERENGI`, `KAPI_PROFILI_ANTRASIT` | Kapı kanadı profili | mtül |
| `TEK_CAM`, `CIFT_CAM`, `ISI_CAM`, `SINERJI` | Camlar | m² |
| `BUZLU_TEK_CAM`, `BUZLU_CIFT_CAM`, `BUZLU_ISI_CAM` | Buzlu camlar | m² |
| `LAMBIRI` | Lambiri | m² |
| `TEK_ACILIM_ISPANYOLET` | Tek açılım ispanyoleti | adet |
| `CIFT_ACILIM_AKSESUARI` | Çift açılım aksesuarı | adet |
| `VASISTAS_AKSESUARI` | Vasistas aksesuarı | adet |
| `KILITLI_KAPI_KILIDI`, `BALKON_KILIDI`, `WC_KILIDI`, `IC_KAPI_KILIDI` | Kapı kilitleri | adet |
| `MONTAJ_MALZEMESI` | Montaj malzemesi | takım |
| `NAKLIYE` | Nakliye | adet |
| `MERMER`, `SIVA_TAMIRI` | Mermer, sıva tamiri | m² |

## API uçları

Tarayıcı bütün uçlara `/api` önekiyle ulaşır. Aşağıdaki yollar backend'deki hâlleridir. Giriş, yenileme, çıkış ve `/auth/csrf` dışındaki uçlar oturum ister; bütün yazma istekleri CSRF başlığı taşır. Ayrıntılar ve hata kodları [06](06-guvenlik-ve-gecis.md) numaralı belgededir.

### Oturum

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/auth/csrf` | CSRF token'ı |
| POST | `/authenticate` | Giriş; yenileme token'ı çerezle döner |
| POST | `/refresh` | Çerezle yeni access token |
| POST | `/logout` | Geçerli oturumu kapatır |
| GET | `/auth/me` | Oturumdaki kullanıcı |
| PUT | `/auth/password` | Parola değişimi |

### Hesap yönetimi (yalnızca `SYSTEM_ADMIN`)

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/admin/company-users` | Hesaplar |
| POST | `/admin/company-users` | Yeni firma hesabı |
| PATCH | `/admin/company-users/{id}/status` | Hesabı açma veya kapatma |

Dışarıdan kayıt yoktur; `/register` 410 döner.

### Kayıtlar

`/customer`, `/job`, `/measure`, `/priceList`, `/company-information` ve `/finance-entry` aynı düzeni izler:

| Yöntem | Yol |
|---|---|
| GET | `/{kaynak}/getAll` |
| POST | `/{kaynak}/save` |
| PUT | `/{kaynak}/update/{id}` |
| DELETE | `/{kaynak}/delete/{id}` |

`/priceList` güncelleme ve silmede `{id}` yerine ürün kodunu alır.

Ek okuma uçları:

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/customer/getById/{id}` | Müşteri |
| GET | `/customer/getByFirstName/{firstName}` | Ada göre arama |
| GET | `/job/getById/{id}` | İş |
| GET | `/job/getByCustomerId/{id}` | Müşterinin işleri |
| GET | `/job/getByJobName/{jobName}` | İş adına göre arama |
| GET | `/measure/getByJobId/{jobId}` | İşin ölçüleri |
| GET | `/finance-entry/report/year/{year}` | Yıllık özet |
| GET | `/finance-entry/report/month/{year}/{month}` | Aylık özet |

### Hesaplama ve teklif

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/rest/pvc-measure/calculate/{id}` | Tek ölçünün malzeme miktarları |
| GET | `/rest/pvc-measure/calculate-job/{jobId}` | İşin teklifi: satırlar ve toplamlar. İsteğe bağlı `kdvRate`, `marble` ve `plaster` (m²) |
| POST | `/rest/pvc-measure/price-quote` | Ekranda değiştirilen satırların ve toplamların yeniden hesaplanması; kayıt yapmaz |
| POST | `/saved-quote/save` | Teklif PDF'ini kaydetme (multipart) |
| GET | `/saved-quote/getByJobId/{jobId}` | İşin kayıtlı teklifleri |
| GET | `/saved-quote/download/{savedQuoteId}` | PDF |
| DELETE | `/saved-quote/delete/{savedQuoteId}` | Kayıtlı teklifi silme |

`/rest/pvc-measure` altında ayrıca `/measure` ile aynı kayıt uçları vardır; arayüz bunları kullanmaz.

## Tasarım kararları

- **Çizim JSON olarak saklanır:** Çizim yapısı değiştiğinde veritabanı şeması değişmez. Arayüz ve backend aynı ağaç yapısını kullanır.
- **`splitOffset` ve `oran`:** Bölme yeri milimetre olarak `splitOffset` ile tutulur. Yoksa `oran` kullanılır.
- **Kayıtlı teklif değişmez:** Kaydedilen teklif PDF olarak arşivlenir. Fiyat listesi veya ölçüler sonradan değişse de aynı kalır.

## Bilinen sınırlar

- Teklif satırları veritabanında tutulmaz. Kaydedilen teklifin yalnızca PDF'i ve toplamları saklanır; ekrandaki teklif kaydedilmezse sayfa yenilenince kaybolur.
- Çizimde yalnızca dolgu alanları seçilebilir; eklenen kanat veya kayıt **Geri Al** ile kaldırılır.
- Müşteri ve iş bilgileri arayüzden düzenlenemez veya silinemez; API bunu destekler.
