# AI Agent Prompt: Kaydedilebilir PDF Teklif Arşivi Özelliği

Bu projede kod yazmadan önce mevcut yapıyı dikkatlice incele. Proje ana dizini:

```text
/home/yhcanbay/YHC/Java_Projects/React_Ders
```

Bu ana dizinde iki ana uygulama var:

```text
PvcApp/         Spring Boot backend
ReactProject1/ React + Vite frontend
```

Amacımız: fiyat teklifi ön izlemesinde `PDF Olarak İndir/Yazdır` butonunun yanına `Bu Teklifi Kaydet` seçeneği eklemek. Kullanıcı bu butona bastığında mevcut teklif, PDF snapshot olarak bilgisayara/proje verisine kaydedilmeli. Daha sonra işletme sahibi ilgili işin sayfasından daha önce kaydedilmiş tekliflere erişebilmeli.

Önemli prensip: Kaydedilmiş teklif, canlı hesaplanan bir teklif olmamalı. Bir arşiv dokümanı olmalı. İşe sonradan yeni ölçü eklenirse, fiyat listesi değişirse, müşteri/şirket bilgileri değişirse eski kaydedilmiş teklif değişmemeli.

## Teknik Karar

Teklifi PDF dosyası olarak sakla. Sadece JSON/veri olarak saklama.

Neden:

- Eski tekliflerin değişmemesi garanti edilir.
- Kullanıcı için PDF en anlaşılır arşiv formatıdır.
- Program yerel şirket bilgisayarında çalışacağı için PDF saklama maliyeti sorun değildir.
- PDF, müşteriye gönderme ve muhasebe arşivi için uygundur.

Ancak PDF yanında metadata da veritabanına kaydedilmeli. Metadata, iş sayfasında listeleme yapmak için gerekir.

## Mevcut Backend Yapısı

Backend dizini:

```text
PvcApp/
```

Backend Java paket kökü:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp
```

Mevcut katmanlar:

```text
adapter/
controller/
controller/impl/
dto/
entity/
repository/
service/
service/impl/
starter/
```

Örnek mevcut dosyalar:

```text
entity/Job.java
entity/PvcMeasure.java
dto/DtoJob.java
dto/DtoPvcMeasure.java
repository/JobRepository.java
repository/PvcMeasureRepository.java
service/IJobService.java
service/IPvcMeasureService.java
service/impl/JobServiceImpl.java
service/impl/PvcMeasureServiceImpl.java
controller/IJobController.java
controller/IPvcMeasureController.java
controller/impl/JobControllerImpl.java
controller/impl/PvcMeasureControllerImpl.java
```

Önce bu mevcut dosyaları oku ve kod stilini, anotasyon kullanımını, endpoint isimlendirmesini, DTO dönüşüm biçimini projeye uygun şekilde takip et.

## Mevcut Frontend Yapısı

Frontend dizini:

```text
ReactProject1/
```

Önemli frontend dosyaları:

```text
ReactProject1/src/components/QuoteDocument.tsx
ReactProject1/src/components/DrawingThumbnail.tsx
ReactProject1/src/pages/JobDetailPage.tsx
ReactProject1/src/services/api.ts
ReactProject1/src/types.ts
```

Mevcut teklif ön izlemesi `QuoteDocument.tsx` içinde oluşturuluyor.

`QuoteDocument.tsx` şu görevleri yapıyor:

- Teklif tablosunu gösteriyor.
- Toplam/KDV/tutar alanlarını gösteriyor.
- `PDF Olarak İndir/Yazdır` butonunu içeriyor.
- `react-to-print` ile yazdırma/PDF alma davranışını sağlıyor.
- `includeDrawings` true ise ölçü çizimlerini ekliyor.
- Çizim ölçeği slider’ı var.
- `Ayrı sayfada yazdır` tiki var.

`JobDetailPage.tsx` şu görevleri yapıyor:

- İş detayını gösteriyor.
- Ölçüleri listeliyor.
- Fiyat teklifi oluşturma modalını açıyor.
- `QuoteDocument` bileşenini render ediyor.

`api.ts` içinde mevcut servis örnekleri:

```ts
export const MeasureService = {
    getAll: () => api.get('/measure/getAll'),
    save: (data: any) => api.post('/measure/save', data),
    delete: (id: number) => api.delete(`/measure/delete/${id}`),
    update: (id: number, data: any) => api.put(`/measure/update/${id}`, data),
    getByJobId: (jobId: number) => api.get(`/measure/getByJobId/${jobId}`),
    calculateJobQuote: (jobId: number) => api.get(`/rest/pvc-measure/calculate-job/${jobId}`),
};
```

Yeni frontend servisini bu dosyaya aynı stile uygun ekle.

## Özellik Gereksinimleri

### Kullanıcı Akışı

1. Kullanıcı iş detay sayfasında teklif oluşturur.
2. Teklif ön izlemesi görünür.
3. Ön izlemede mevcut `PDF Olarak İndir/Yazdır` butonunun yanına `Bu Teklifi Kaydet` butonu eklenir.
4. Kullanıcı `Bu Teklifi Kaydet` butonuna basar.
5. Ön izlemede görünen teklif PDF olarak üretilir.
6. Üretilen PDF backend’e gönderilir.
7. Backend PDF’i diske kaydeder.
8. Backend teklif metadata’sını veritabanına kaydeder.
9. Kullanıcıya başarı mesajı gösterilir.
10. İş detay sayfasındaki `Kaydedilen Teklifler` listesi yenilenir.
11. Kullanıcı bu listeden eski teklifleri açabilir/indirebilir/silebilir.

### Kritik Davranış

Kaydedilen PDF, o anki teklifin snapshot’ı olmalı.

Şunlar sonradan değişse bile eski PDF değişmemeli:

- İşe yeni ölçü eklenmesi
- Mevcut ölçünün düzenlenmesi
- Fiyat listesinin değişmesi
- Müşteri adının değişmesi
- Şirket bilgilerinin değişmesi
- Çizim ölçeğinin daha sonra değiştirilmesi

## Backend Tasarımı

### Entity

Yeni entity oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/entity/SavedQuote.java
```

Önerilen alanlar:

```java
private Long savedQuoteId;
private Long jobId;
private Long customerId;
private String fileName;
private String filePath;
private LocalDateTime createdAt;
private String quoteTitle;
private BigDecimal subtotal;
private BigDecimal kdvAmount;
private BigDecimal total;
private Boolean includeDrawings;
private BigDecimal drawingScale;
private Boolean drawingsOnSeparatePage;
private String note;
```

Projede id tipleri `Integer` ise mevcut stile uy. `Long` yerine mevcut entity id tiplerini kullan.

`Job` ilişkisini doğrudan entity relation olarak mı yoksa sadece `jobId` olarak mı tutacağına mevcut proje stiline bakarak karar ver. Basitlik için sadece `jobId` tutmak yeterli olabilir. Eğer mevcut entity’ler ilişki kullanıyorsa o stile uy.

### DTO

Yeni DTO oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/dto/DtoSavedQuote.java
```

Listeleme için gerekli alanları döndür:

```java
private Long savedQuoteId;
private Long jobId;
private String fileName;
private LocalDateTime createdAt;
private String quoteTitle;
private BigDecimal subtotal;
private BigDecimal kdvAmount;
private BigDecimal total;
private Boolean includeDrawings;
private BigDecimal drawingScale;
private Boolean drawingsOnSeparatePage;
private String note;
```

`filePath` client’a dönülmemeli. Güvenlik açısından fiziksel dosya yolunu frontend’e açma.

### Repository

Yeni repository oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/repository/SavedQuoteRepository.java
```

Gerekli sorgu:

```java
List<SavedQuote> findByJobIdOrderByCreatedAtDesc(...);
```

Tipleri mevcut entity id tiplerine göre ayarla.

### Service Interface

Yeni interface oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/service/ISavedQuoteService.java
```

Önerilen metodlar:

```java
DtoSavedQuote save(
    MultipartFile file,
    Long jobId,
    Long customerId,
    String quoteTitle,
    BigDecimal subtotal,
    BigDecimal kdvAmount,
    BigDecimal total,
    Boolean includeDrawings,
    BigDecimal drawingScale,
    Boolean drawingsOnSeparatePage,
    String note
);

List<DtoSavedQuote> getByJobId(Long jobId);

Resource download(Long savedQuoteId);

void delete(Long savedQuoteId);
```

İmza detaylarını projedeki controller/service stiline göre düzenleyebilirsin.

### Service Implementation

Yeni implementation oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/service/impl/SavedQuoteServiceImpl.java
```

Görevleri:

1. Dosya validasyonu yap.
2. Sadece PDF kabul et.
3. Dosya adını güvenli üret.
4. Klasör yoksa oluştur.
5. PDF’i diske yaz.
6. Metadata’yı DB’ye kaydet.
7. Listeleme metodunda DTO döndür.
8. Download metodunda sadece DB’de kayıtlı path üzerinden dosyayı aç.
9. Delete metodunda hem DB kaydını hem fiziksel dosyayı sil.

Dosya adı üretimi:

```text
teklif-job-{jobId}-{yyyyMMdd-HHmmss}-{uuid}.pdf
```

Dosya klasörü:

```text
pvc-app-data/saved-quotes/job-{jobId}/
```

Bu root klasörü mümkünse application config ile yönet:

```properties
app.saved-quotes-dir=pvc-app-data/saved-quotes
```

Eğer `application.properties` veya `application.yml` mevcutsa oraya ekle. Yoksa uygun olanı oluştur.

### Controller Interface ve Impl

Projede controller interface + impl yapısı var. Buna uy.

Oluştur:

```text
PvcApp/src/main/java/com/yhcanbay/PvcApp/controller/ISavedQuoteController.java
PvcApp/src/main/java/com/yhcanbay/PvcApp/controller/impl/SavedQuoteControllerImpl.java
```

Endpoint önerileri:

```http
POST /saved-quote/save
GET /saved-quote/getByJobId/{jobId}
GET /saved-quote/download/{savedQuoteId}
DELETE /saved-quote/delete/{savedQuoteId}
```

Projede çoğul veya tekil endpoint stili nasılsa ona uy. Örneğin mevcut servislerde:

```text
/customer/getAll
/job/getById/{id}
/measure/getByJobId/{jobId}
```

Bu stile yakın kal.

`save` endpoint’i multipart/form-data kabul etmeli:

```text
file
jobId
customerId
quoteTitle
subtotal
kdvAmount
total
includeDrawings
drawingScale
drawingsOnSeparatePage
note
```

Download response:

- `Content-Type: application/pdf`
- `Content-Disposition: inline` veya attachment. Tercihen inline açılabilir, kullanıcı isterse indirebilir.

### Güvenlik

Şunlara dikkat et:

- Client’tan gelen dosya yolunu asla kullanma.
- Dosya adını server üretmeli.
- Download endpoint sadece `savedQuoteId` almalı.
- DB’deki kayıtlı path dışında path okunmamalı.
- `../` gibi path traversal ihtimali olmamalı.
- Delete sırasında dosya yoksa DB silme işlemi yine kontrollü ilerleyebilir ama hata loglanmalı.

## Frontend Tasarımı

### Tipler

`ReactProject1/src/types.ts` içine DTO tipi ekle:

```ts
export interface DtoSavedQuote {
    savedQuoteId: number;
    jobId: number;
    fileName: string;
    createdAt: string;
    quoteTitle?: string;
    subtotal: number;
    kdvAmount: number;
    total: number;
    includeDrawings: boolean;
    drawingScale: number;
    drawingsOnSeparatePage: boolean;
    note?: string;
}
```

Alan adlarını backend DTO ile birebir eşleştir.

### API Service

`ReactProject1/src/services/api.ts` içine ekle:

```ts
export const SavedQuoteService = {
    save: (formData: FormData) => api.post('/saved-quote/save', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    getByJobId: (jobId: number) => api.get(`/saved-quote/getByJobId/${jobId}`),
    download: (savedQuoteId: number) => api.get(`/saved-quote/download/${savedQuoteId}`, {
        responseType: 'blob',
    }),
    delete: (savedQuoteId: number) => api.delete(`/saved-quote/delete/${savedQuoteId}`),
};
```

Endpoint adlarını backend ile aynı tut.

### PDF Blob Üretimi

Mevcut `QuoteDocument.tsx` `react-to-print` kullanıyor. `Bu Teklifi Kaydet` için PDF blob üretmek gerekiyor.

Tercih edilen yaklaşım:

- Ön izlemede yazdırılacak içerik zaten `componentRef` içinde.
- Aynı DOM parçasından PDF blob üret.
- PDF’e kontrol çubukları, slider, butonlar girmemeli. Sadece `componentRef` içeriği PDF olmalı.

Kütüphane seçeneği:

```text
html2pdf.js
```

Eğer proje bağımlılıklarında yoksa eklenebilir:

```bash
npm install html2pdf.js
npm install -D @types/html2pdf.js
```

Eğer type paketi yoksa veya sorun çıkarırsa `src/vite-env.d.ts` içine module declaration eklenebilir:

```ts
declare module 'html2pdf.js';
```

Alternatif:

```text
jspdf + html2canvas
```

Ancak ilk tercih `html2pdf.js` olsun çünkü DOM’dan PDF üretme akışı daha kısa.

### QuoteDocument Değişiklikleri

Dosya:

```text
ReactProject1/src/components/QuoteDocument.tsx
```

Yapılacaklar:

1. `Bu Teklifi Kaydet` butonu ekle.
2. Butonu `PDF Olarak İndir/Yazdır` butonunun yanına koy.
3. Buton basıldığında `componentRef.current` üzerinden PDF blob üret.
4. Blob’u `FormData` ile backend’e gönder.
5. Metadata’yı FormData’ya ekle.
6. Kaydetme sırasında loading state göster.
7. Başarıda kullanıcıya alert/toast göster.
8. Başarıdan sonra parent’a callback ile haber ver ki `JobDetailPage` kaydedilen teklifler listesini yenilesin.

`QuoteDocumentProps` genişletilebilir:

```ts
interface QuoteDocumentProps {
    quote: DtoJobQuote;
    includeDrawings?: boolean;
    companyInfo?: any;
    onQuoteSaved?: () => void;
}
```

FormData alanları:

```ts
formData.append('file', pdfBlob, fileName);
formData.append('jobId', String(quote.jobId));
formData.append('customerId', String(...)); // quote içinde varsa kullan, yoksa boş geç veya backend optional yapsın
formData.append('quoteTitle', `${quote.customerName} - ${quote.jobName}`);
formData.append('subtotal', String(subtotal));
formData.append('kdvAmount', String(kdvAmount));
formData.append('total', String(total));
formData.append('includeDrawings', String(Boolean(includeDrawings)));
formData.append('drawingScale', String(drawingScale));
formData.append('drawingsOnSeparatePage', String(drawingsOnSeparatePage));
```

`customerId` mevcut `DtoJobQuote` içinde yoksa backend alanını optional bırak. Bu durumda sadece `jobId` ile listeleme yeterli.

### Kaydedilen Teklifler Listesi

Dosya:

```text
ReactProject1/src/pages/JobDetailPage.tsx
```

Yapılacaklar:

1. `savedQuotes` state’i ekle.
2. `jobId` varsa sayfa yüklenirken `SavedQuoteService.getByJobId(jobId)` çağır.
3. `QuoteDocument` içine `onQuoteSaved={fetchSavedQuotes}` geç.
4. Sayfada `Kaydedilen Teklifler` bölümü göster.

Önerilen UI:

```text
Kaydedilen Teklifler

16.09.2026 14:30 | Toplam: 25.000,00 ₺ | Çizimli | [Aç/İndir] [Sil]
16.09.2026 15:10 | Toplam: 26.500,00 ₺ | Çizimsiz | [Aç/İndir] [Sil]
```

Eğer kayıt yoksa:

```text
Bu işe ait kaydedilmiş teklif bulunmuyor.
```

İndir/Aç davranışı:

- `SavedQuoteService.download(id)` blob döndürür.
- `URL.createObjectURL(blob)` ile yeni sekmede açılabilir.
- Alternatif olarak dosya indirilebilir.

Sil davranışı:

- `window.confirm` ile onay al.
- Backend delete çağır.
- Listeyi yenile.

### PDF Kaydetme Butonu UI

Buton sıralaması:

```text
[Çizim ölçeği] [Ayrı sayfada yazdır] [Bu Teklifi Kaydet] [PDF Olarak İndir/Yazdır]
```

`includeDrawings` false ise çizim ölçeği ve ayrı sayfa kontrolleri görünmeyebilir. Ancak `Bu Teklifi Kaydet` her durumda görünmeli.

Kaydetme sırasında:

```text
Kaydediliyor...
```

Başarı:

```text
Teklif başarıyla kaydedildi.
```

Hata:

```text
Teklif kaydedilirken hata oluştu.
```

## Uygulama Sırası

1. Backend mevcut entity/controller/service örneklerini oku.
2. `SavedQuote` entity oluştur.
3. `DtoSavedQuote` oluştur.
4. `SavedQuoteRepository` oluştur.
5. `ISavedQuoteService` oluştur.
6. `SavedQuoteServiceImpl` oluştur.
7. `ISavedQuoteController` oluştur.
8. `SavedQuoteControllerImpl` oluştur.
9. Dosya kaydetme klasörü için config ekle.
10. Backend derleme/test çalıştır.
11. Frontend `DtoSavedQuote` tipini ekle.
12. Frontend `SavedQuoteService` ekle.
13. PDF blob üretimi için gerekli kütüphaneyi ekle.
14. `QuoteDocument` içine `Bu Teklifi Kaydet` butonu ve save akışını ekle.
15. `JobDetailPage` içine kaydedilen teklifler listesini ekle.
16. Build çalıştır.
17. Manuel testleri yap.

## Test Senaryoları

Mutlaka şu senaryoları doğrula:

1. Çizimsiz teklif kaydediliyor.
2. Çizimli teklif kaydediliyor.
3. Çizimler fiyat listesinin altında iken PDF kaydediliyor.
4. Çizimler ayrı sayfada iken PDF kaydediliyor.
5. Çizim ölçeği küçükken kaydedilen PDF doğru görünüyor.
6. Çizim ölçeği büyükken kaydedilen PDF doğru görünüyor.
7. Kaydedilen teklif iş detay sayfasında listeleniyor.
8. Kaydedilen teklif açılıyor/indiriliyor.
9. Kaydedilen teklif siliniyor.
10. Silinen teklif listeden kalkıyor.
11. Silinen teklifin fiziksel PDF dosyası da siliniyor.
12. İşe yeni ölçü eklenince eski kaydedilmiş PDF değişmiyor.
13. Fiyat listesi değişince eski kaydedilmiş PDF değişmiyor.
14. Şirket bilgisi değişince eski kaydedilmiş PDF değişmiyor.

## Komutlar

Backend için:

```bash
cd PvcApp
./mvnw test
```

Eğer test yoksa veya testler proje dışı sebeple çalışmıyorsa en azından:

```bash
cd PvcApp
./mvnw compile
```

Frontend için:

```bash
cd ReactProject1
npm run build
```

## Dikkat Edilecekler

- Kullanıcının mevcut değişikliklerini geri alma.
- Mevcut endpoint ve dosya isimlendirme stiline uy.
- PDF snapshot mantığını bozma.
- Eski tekliflerin değişmezliğini veri modelinde ve frontend akışında koru.
- Fiziksel dosya path’ini frontend’e döndürme.
- Path traversal riskine dikkat et.
- Backend dosya adını kendisi üretmeli.
- PDF’e butonlar, slider veya kontrol çubukları dahil olmamalı.
- `QuoteDocument` içindeki `componentRef` sadece yazdırılacak belgeyi kapsamalı.
- Eğer yeni dependency eklenirse `package.json` ve `package-lock.json` birlikte güncellenmeli.

## İdeal Sonuç

İş detay sayfasında işletme sahibi:

1. Teklif oluşturur.
2. Ön izlemeyi kontrol eder.
3. İsterse çizim ölçeğini ve ayrı sayfa ayarını değiştirir.
4. `Bu Teklifi Kaydet` der.
5. Teklif PDF olarak arşive kaydedilir.
6. Daha sonra aynı iş sayfasındaki `Kaydedilen Teklifler` bölümünden bu PDF’e ulaşır.

Bu özellik tamamlandığında teklif arşivi güvenilir, değişmez ve kullanıcı için pratik olmalıdır.
