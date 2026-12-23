# 03 - Frontend: ReactProject1 (React + Vite)

Onceki: 02-backend-pvcapp.md
Sonraki: 04-cizim-motoru.md

---

## Klasor ve Dosya Yapisi

```
ReactProject1/
  index.html          <- SPA giris noktasi
  vite.config.js      <- Vite yapılandirmasi
  tsconfig.json       <- TypeScript yapılandirmasi
  package.json        <- Bagimliliklar ve script'ler
  src/
    main.tsx          <- React uygulamasinin baslangic noktasi
    App.tsx           <- Router + ThemeProvider wrapper
    index.css         <- Global CSS + CSS degiskenleri (light/dark)
    types.ts          <- Tum TypeScript tip tanimlari
    assets/
      mentese.png     <- Mentese ikonu (cizimde kullanilir)
      kapi_kolu.png   <- Kapi kolu ikonu
      pencere_kolu.png<- Pencere kolu ikonu
    context/
      ThemeContext.tsx <- Light/Dark mode Context API
    services/
      api.ts          <- Axios instance + tum API servisleri
    components/       <- Yeniden kullanilabilir bilesенler (15 dosya)
    pages/            <- Sayfa bilesenleri (7 dosya)
```

---

## Sayfalar (Pages)

### LoginPage.tsx  ->  /login  (Herkese acik)
- username / password formu
- AuthService.login() ile JWT token alinir
- Basarida: accessToken, refreshToken, username -> localStorage
- Basarisizlikta Turkce hata mesaji

### CustomerListPage.tsx  ->  /  (Ana Sayfa, Korumal i)
Iki sekmeli gorunum: MUSTERI | IS

Ozellikler:
- 500ms debounce ile musteri/is adi araması
- Is filtresi: Tumu / TEKLIF_VERILDI / ONAYLANDI
- Sirket bilgisi yonetimi (modal: ad, telefon, adres)
- Profil menusu (kullanici adi, cikis)
- Yeni musteri ekleme (modal: ad, soyad, telefon)
- Musteri/is karti tiklaninca detay sayfasina gidon

### CustomerDetailPage.tsx  ->  /customer/:id  (Korumal i)
- Musterinin bilgileri
- Musteriye ait isler listesi
- Yeni is olusturma modal (is adi, adresi)
- Is filtresi: Tumu / TEKLIF_VERILDI / ONAYLANDI
- Is karti tiklaninca JobDetailPage'e gidon

### JobDetailPage.tsx  ->  /job/:id  (Korumal i)
Ise ait tum olculer listesi. Ana is merkezi.

Ozellikler:
- Yeni olcu ekleme -> DrawingPage'e yonlendirme
- Olcu silme (onay dialogu)
- Her olcuye +/- butonuyla adet ayarlama (MeasureService.update)
- Teklif olusturma akisi:
  1. calculateJobQuote(jobId) API cagrisi -> DtoJobQuote
  2. Mermer ekleme (adet + m2) ve siva tamiri secenegi
  3. Ekrandaki adetler hesaptan once kaydedilir
  4. Not alani
  5. QuoteDocument bileseniyle goruntuleme; KDV orani burada secilir (%0, %1, %10, %20)
  6. PDF kaydet -> SavedQuoteService.save (multipart)
  7. Kaydedilen teklifler sayfasina link

### DrawingPage.tsx  ->  /drawing/:jobId/:measureId?  (Korumal i)
En buyuk ve en karmasik sayfa (935 satirlik). Gorsel cizim editoru.

measureId varsa mevcut olcuyu yukler, yoksa yeni olusturur.

Baslangic: Boyut giris modali (en x boy mm cinsinden)

Canvas boyutlamasi:
- Maksimum canvas: 480 x 384 piksel
- Aspect ratio korunur
- Pencere boyutuna gore olceklenir

Kullanici etkilesimleri:
- Canvas'taki alana tiklama -> secim (sari vurgulama)
- Sag tik -> bagiam menusu (ContextMenu)
- Sag panel aksiyonlari:
    Yatay Bol    -> Kayit (YATAY)
    Dikey Bol    -> Kayit (DIKEY)
    Pencere Kanati Ekle -> Kanat (PENCERE) + acilim tipi seciyor
    Kapi Kanati Ekle    -> Kanat (KAPI) + kapi tipi seciyor
    Dolgu Degistir      -> Dolgu tipini degistir
    Sil                 -> Secili alani sil, ust alana git
- Profil secici: Seri (WIN60/WIN70/SURME), Tip (L_KASA/ORTA_KASA/PERVAZLI_KASA), Renk (BEYAZ/KAHVERENGI/ANTRASIT)
- Zoom: Mouse scroll ile zoom in/out

Kaydetme:
- MeasureService.save() -> drawingData JSON olarak veritabanina

Boyut oklari: DimensionArrows bileseni -> toplam + ic bolme boyutlari kirmizi ok ile

Ozel davranis: DrawingPage her zaman light mode'da render edilir (forceLightMode).

### PriceListPage.tsx  ->  /price-list  (Korumal i)
- Tum urun kodlari ve fiyatlari tablo halinde
- Duzenleme modu: tum fiyatlari ayni anda duzenle + kaydet
- Siralama: urun adi veya birim baz alarak artan/azalan

### SavedQuotesPage.tsx  ->  /job/:id/saved-quotes  (Korumal i)
- Ise ait kaydedilen PDF teklifleri listesi
- PDF goruntuleme: SavedQuoteService.download() -> blob -> yeni pencerede iframe
- PDF indirme: a[download] elementi ile
- Teklif silme: SavedQuoteService.delete()

---

## Bilesенler (Components)

### WindowRenderer.tsx (1012 satirlik - ana cizim motoru)
ICizimParcasi agacini recursive olarak Konva canvas elemanlarına donusturur.
Detayli aciklama: 04-cizim-motoru.md dosyasinda.

Profil Renk Paleti:
| Profil Rengi | Fill Rengi     | Stroke Rengi |
|--------------|----------------|--------------|
| BEYAZ        | #F5F5F5        | #000000      |
| KAHVERENGI   | #8B4513        | #3E2723      |
| ANTRASIT     | #2F4F4F        | #000000      |

Cam alani rengi: seffaf (transparent)
Cam cerceve rengi: #4682B4 (steel blue)

### DimensionArrows.tsx
Konva Arrow + Text ile boyut olculeri gosterir.
- Dis ok: Toplam en ve yukseklik
- Ic oklar: Her bolme parcasinin boyutu (zincir olculer)
- Renk: #D32F2F (kirmizi), Arial font
- CHAIN_OFFSET = 30px, OVERALL_OFFSET = 60px

### QuoteDocument.tsx (570 satirlik)
A4 formatinda, baskiya hazir teklif belgesi.
- react-to-print ile tarayici baski dialogu
- html2pdf.js ile PDF uretimi
- Sirket basligi, musteri adi, is adi, tarih
- Kalemler tablosu: urun adi, miktar, birim, birim fiyat, toplam
- KDV satiri + genel toplam (tutarlar kurusa yuvarlanir, bkz. src/utils/money.ts)
- Fiyati olmayan urunler icin ekranda uyari (belgeye basilmaz)
- Istege bagli: cizim minyaturleri (DrawingThumbnail) A4'e gomulu
- Not alani

PDF Kaydetme Akisi:
1. html2pdf.js ile HTML -> PDF blob
2. FormData: file, jobId, customerId, quoteTitle, subtotal,
   kdvAmount, total, includeDrawings, drawingScale, drawingsOnSeparatePage, note
3. POST /saved-quote/save (multipart)
4. Basarida: onQuoteSaved callback -> SavedQuotesPage'e yonlendir

### DrawingThumbnail.tsx
Teklif belgesinde her olcu icin kucuk cizim onizlemesi:
- Ekran disi Konva Stage (left: -10000px)
- toDataURL() ile PNG'ye cevirme
- Ayarlanan olcekte img olarak gosterme

### RightSidePanel.tsx
DrawingPage'in sag tarafinda bagiam duyarli kontrol paneli.
Secili alana gore farkli aksiyonlar gosterir:
- DOLGU seciliyse: Yatay Bol, Dikey Bol, Pencere Kanati, Kapi Kanati, Dolgu Degistir, Sil
- KAYIT seciliyse: Sil
- KANAT seciliyse: Sil
- KASA seciliyse: sinirli aksiyon

Form durumlari:
- Split formu: mesafe girisi + mm validasyon
- Kanat formu: kanat tipi + acilim tipi secimi
- Dolgu formu: cam tipi secimi

### ContextMenu.tsx
Canvas uzerinde sag tiklandiginda acan yuzer menu.
Pozisyon: {x, y} koordinatlari.

### ProtectedRoute.tsx
JWT token kontrolu yapan rota koruyucu:
```
1. localStorage.getItem('accessToken') ceker
2. Token yoksa -> /login'e yonlendir
3. Token var ama suresi dolmussa -> localStorage temizle, /login'e yonlendir
4. Gecerliyse -> children render et
```
Token suresi JWT payload'indaki exp alani ile kontrol edilir (client-side).

### ThemeContext.tsx
Light/Dark mode yonetimi:
- toggleTheme() -> kullanici tercihini degistirir, localStorage'a kaydeder
- forceLightMode() -> DrawingPage'de cagrilir (canvas her zaman beyaz)
- restoreTheme() -> DrawingPage'den cikista kullanicinin tercihine geri doner

### ThemeToggle.tsx
Gunesik/Ay ikonu gosterir, toggleTheme() cagirır.
App.tsx'de global olarak eklenmistir (tum sayfalarda gorunur).

### LeftControlPanel.tsx
Daha eski bir versiyon (ActionPanel ile birlikte). RightSidePanel ile benzer islevi vardir.

### SplitInputModal.tsx / KanatInputModal.tsx / DolguInputModal.tsx / DimensionInputModal.tsx
Modal dialog bilesenleri. DrawingPage icindeki cesitli kullanici girisi ihtiyaclari icin.

---

## Tip Sistemi (types.ts)

### Cizim Bilesenleri (Composite Pattern)

```typescript
interface ICizimParcasi {   // Temel arayuz (kok)
    id: string;              // UUID
    genislik: number;        // mm
    yukseklik: number;       // mm
    tip: 'KASA' | 'KAYIT' | 'KANAT' | 'DOLGU';
}

interface Kasa extends ICizimParcasi {
    tip: 'KASA';
    profilSerisi: 'WINAS_60' | 'WINAS_70' | 'SURME_SERISI';
    profilTipi: 'L_KASA' | 'ORTA_KASA' | 'PERVAZLI_KASA';
    profilRengi: 'BEYAZ' | 'KAHVERENGI' | 'ANTRASIT';
    icerik: ICizimParcasi;
}

interface Kayit extends ICizimParcasi {
    tip: 'KAYIT';
    yon: 'YATAY' | 'DIKEY';
    oran: number;         // 0.0-1.0 (fallback - splitOffset yoksa kullanilir)
    splitOffset?: number; // mm cinsinden kenardan mesafe (oncelikli)
    parca1: ICizimParcasi;
    parca2: ICizimParcasi;
}

interface Kanat extends ICizimParcasi {
    tip: 'KANAT';
    kanatTipi: 'PENCERE' | 'KAPI';
    pencereAcilimTipi?: 'SAGA_TEK' | 'SOLA_TEK' | 'SAGA_CIFT' | 'SOLA_CIFT' | 'VASISTAS';
    kapiTipi?: 'BALKON_SAGA' | 'BALKON_SOLA' | 'KILITLI_SAGA' | 'KILITLI_SOLA'
             | 'IC_SAGA' | 'IC_SOLA' | 'WC_SAGA' | 'WC_SOLA';
    icerik: ICizimParcasi;
}

interface Dolgu extends ICizimParcasi {
    tip: 'DOLGU';
    dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM'
             | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';
}
```

### Backend DTO Tipleri (API yanitlari icin)

```typescript
DtoCustomer    : customerId, firstName, lastName, phoneNumber
DtoJob         : jobId, jobName, jobAddress, stateName, customerId
DtoMeasure     : measureId, jobId, quantity
DtoPvcMeasure  : +en, boy, drawingData (JSON string)
DtoPriceList   : value, price, unit, companyUserId
DtoJobQuote    : jobId, jobName, customerName, items[], subtotal, kdvRate, kdvAmount, total, quoteDate
DtoQuoteItem   : productName, quantity, unit, unitPrice, totalPrice
DtoSavedQuote  : savedQuoteId, jobId, fileName, createdAt, quoteTitle, subtotal, kdvAmount, total...
DtoCompanyInformation: companyInformationId, companyName, companyPhoneNumber, companyAddress
```

---

## Tema Sistemi (index.css)

CSS degiskenleri ile light/dark mod destegi:

Light mod (varsayilan):
- --primary-color: #2563eb
- --bg-color: #f3f4f6
- --card-bg: #ffffff
- --text-main: #1f2937

Dark mod (body.dark-mode sinifi ile):
- --primary-color: #3b82f6
- --bg-color: #111827
- --card-bg: #1f2937
- --text-main: #f9fafb

Teklif belgesi ozel siniflari:
- .quote-page        -> A4 boyutu (210mm x 297mm), baskiya hazir
- .drawing-card      -> Cizim karti (break-inside: avoid)
- .drawing-canvas    -> Ekran disi offscreen canvas (left: -10000px)

---

## API Servisi (services/api.ts)

Axios instance: baseURL = http://localhost:8080

Request interceptor: Her istege JWT Bearer token eklenir.

Response interceptor (401 durumunda):
1. refreshToken ile yeni accessToken istenir (POST /refresh)
2. Basarili olursa orjinal istek tekrar gonderilir
3. Basarisiz olursa localStorage temizlenir, /login'e yonlendirilir

Servis gruplari:
- AuthService          : login, register, logout
- CustomerService      : getAll, getById, getByFirstName, save, update, delete
- JobService           : getAll, getById, getByCustomerId, getByJobName, save, update, delete
- MeasureService       : getAll, save, delete, update, getByJobId, calculateJobQuote
- CompanyInformationService: getAll, save, update
- PriceListService     : getAll, update
- SavedQuoteService    : save(multipart), getByJobId, download(blob), delete

---

## Yonlendirme (App.tsx)

```
/login              -> LoginPage           (Public)
/                   -> CustomerListPage    (ProtectedRoute)
/customer/:id       -> CustomerDetailPage  (ProtectedRoute)
/job/:id            -> JobDetailPage       (ProtectedRoute)
/job/:id/saved-quotes -> SavedQuotesPage   (ProtectedRoute)
/drawing/:jobId/:measureId? -> DrawingPage (ProtectedRoute)
/price-list         -> PriceListPage       (ProtectedRoute)
*                   -> / (redirect)
```

ThemeProvider tum Router'i sarar, ThemeToggle her sayfada gorunur.

