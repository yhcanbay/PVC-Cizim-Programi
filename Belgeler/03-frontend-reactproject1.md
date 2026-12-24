# 03 - Frontend: ReactProject1 (React + Vite)

Önceki: [02 - Backend](02-backend-pvcapp.md) | Sonraki: [04 - Çizim motoru](04-cizim-motoru.md)

## Klasör yapısı

```
ReactProject1/
  vite.config.js              geliştirme sunucusu, /api vekili, localhost yönlendirmesi
  playwright.ui.config.ts     arayüz testleri (backend gerektirmez)
  playwright.config.ts        güvenlik testi (gerçek backend ister)
  src/
    main.tsx, App.tsx         giriş noktası ve rotalar
    types.ts                  çizim ağacı ve API tipleri
    index.css                 tema değişkenleri ve sayfaların ortak düzeni
    pages/                    her rota için bir sayfa
    components/ui/            düğme, pencere, form alanı, sayfa başlığı, bildirim
    components/customer/, job/, quote/, drawing/, finance/
                              konu başına bileşenler ve CSS dosyaları
    hooks/                    teklif, ölçüler, çizim geçmişi, ekran genişliği
    context/ThemeContext.tsx  açık/koyu tema
    services/auth.ts          oturum: giriş, yenileme, çıkış, sekmeler arası eşitleme
    services/api.ts           axios örneği ve API çağrıları
    utils/                    tutar, tarih, arama, ürün ve birim adları, çizim ağacı, PDF
  tests/ui/                   arayüz testleri, sahte API
```

## Sayfalar

| Rota | Sayfa | Ne yapar |
|---|---|---|
| `/login` | `LoginPage` | Giriş; herkese açık tek sayfa |
| `/` | `CustomerListPage` | Müşteri ve iş sekmeleri, durum süzgeci, yeni müşteri, firma bilgisi, profil menüsü. Arama ad, soyad, telefon, iş adı ve adrese bakar; büyük harf ve Türkçe karakter ayırmaz |
| `/customer/:id` | `CustomerDetailPage` | Müşterinin işleri, yeni iş, müşteriyi düzenleme ve silme |
| `/job/:id` | `JobDetailPage` | Ölçüler ve çizimlerin küçük resimleri, adetler, iş durumu, teklif seçenekleri, işi düzenleme ve silme |
| `/job/:id/quote` | `QuotePage` | İşin fiyat teklifi |
| `/job/:id/saved-quotes` | `SavedQuotesPage` | Kayıtlı teklif PDF'lerini açma, indirme, silme |
| `/drawing/:jobId/:measureId?` | `DrawingPage` | Çizim editörü; `measureId` varsa kayıtlı ölçüyü açar |
| `/price-list` | `PriceListPage` | Fiyat listesini görme, sıralama, topluca düzenleme |
| `/finance` | `FinanceManagementPage` | Gelir-gider kaydı ekleme, düzenleme, silme; seçilen ayın özeti ve yılın aylara göre grafiği |

Her sayfa ayrı bir dosyadır ve ilk açıldığında yüklenir; çizim ve PDF kitaplıkları da yalnızca gerektiğinde iner. Yüklenemeyen sayfanın yerinde `ErrorBoundary` yeniden yükleme düğmesi gösterir.

`/login` dışındaki rotalar `ProtectedRoute` ile korunur: oturum yoksa girişe yönlendirir, parola değişimi zorunluysa önce `PasswordChangeForm`'u gösterir.

### Çizim editörü (`DrawingPage`)

- Yeni çizim ölçü penceresiyle başlar: en, boy, profil serisi, kasa tipi, renk. **Değiştir** düğmesi aynı pencereyi açar; bölme, kanat ve camlar korunur, bölmeler yeni ölçüye oranlanır.
- Tıklanan parça mavi çerçeveyle gösterilir ve işlem panelinde ne olduğu yazar.
  - Dolgu: yatay/dikey bölme, pencere veya kapı kanadı ekleme, dolguyu değiştirme.
  - Kayıt: **Kaydı Sil** iki yanını birleştirir. İki yan aynı dolguysa dolgu kalır, değilse alan boş kalır. Yandaki paralel kayıtlar yerinde durur.
  - Kanat: profiline tıklanarak veya içindeki parçanın panelindeki **Bağlı olduğu parça** düğmesiyle seçilir. **Kanadı Sil** içindekini yerinde bırakır.
- **Hızlı dolgu** seçiliyken tıklanan alan doğrudan o dolguya çevrilir.
- **Geri Al / İleri Al** çizimin bütün sürümleri arasında gezer.
- Yakınlaştırma sağ alttaki düğmelerle yapılır.
- Kaydedilmemiş değişiklik varken sayfadan çıkılmak istenirse sorulur.
- Editör her zaman açık temada görünür.

### Teklif (`QuotePage` ve `QuoteDocument`)

1. İş sayfasında adet değişince kendiliğinden kaydedilir. **Fiyat Hazırla** seçenekleri sorar ve teklif sayfasını açar. Seçenekler ve KDV oranı, sekme kapanana kadar o iş için hatırlanır; sayfadaki **Seçenekleri Değiştir** ile değiştirilir.
2. Miktarları ve bütün tutarları backend hesaplar. Belgede yapılan her değişiklik yeniden hesaplanması için gönderilir; hesaplanamazsa geri alınır.
3. Mermer ve sıva tamiri isteğe bağlı olarak m² ile eklenir.
4. KDV oranı belgenin üstünden seçilir: %0, %1, %10 veya %20.
5. Birim fiyat ve genel toplam belge üzerinde düzenlenebilir; ekranda mavi çerçeveyle belli olur, çerçeve belgeye basılmaz. Toplam elle değişirse ara toplam ve KDV geriye doğru hesaplanır; belgeye ek satır yazılmaz.
6. Fiyatı olmayan ürün için ekranda uyarı çıkar, uyarı belgeye basılmaz.
7. Çizimler belgeye istenen ölçekte, istenirse ayrı sayfada eklenir.
8. **Bu Teklifi Kaydet** PDF'i üretip sunucuya yükler. **PDF Olarak İndir/Yazdır** tarayıcının yazdırma penceresini açar.
9. Elle değiştirilmiş teklif kaydedilmeden veya yazdırılmadan sayfadan çıkılmak istenirse sorulur.

## Bileşenler

| Bileşen | Görevi |
|---|---|
| `Button`, `Modal`, `FormField`, `PageHeader`, `EmptyState` | Bütün sayfaların ortak parçaları; yeni ekranlarda bunlar kullanılır |
| `ConfirmModal` | Silmeden önce sorulan onay penceresi |
| `UnsavedWarning` | Kaydedilmemiş değişiklik varken sayfadan çıkışı sorar |
| `useToast` | Ekranın üstündeki bildirimler; hatalar kapatılana kadar kalır |
| `StatusBadge`, `JobFilter` | İş durumu etiketi ve durum süzgeci |
| `WindowRenderer`, `DimensionArrows` | Çizimi ve ölçü oklarını çizer ([04](04-cizim-motoru.md)) |
| `DrawingCanvas`, `DrawingToolbar`, `EditPanel`, `FillPalette` | Çizim ekranının bölümleri |
| `DimensionInputModal` | Ölçü ve profil penceresi |
| `DrawingThumbnail` | Çizimi teklif için resme çevirir |
| `DrawingPreview` | Ölçü kartındaki küçük çizim |
| `useMeasures` | İşin ölçüleri; değişen adetleri sırayla kaydeder |
| `useQuote` | Ekrandaki teklif ve backend'e yaptırılan hesaplar |
| `QuoteDocument` | Teklifin düğmeleri, A4 belge (`QuoteSheet`), kaydetme ve yazdırma |
| `EditableAmount` | Tıklanınca düzenlenen tutar |
| `MonthlyBars` | Yılın aylık gelir ve gider grafiği; tıklanan ay seçilir |
| `ProtectedRoute`, `PasswordChangeForm` | Oturum denetimi ve parola değişimi |
| `ThemeToggle` | Tema düğmesi |

### Yazı ve düğme kuralları

- Kodlar ekranda ham hâliyle gösterilmez: ürün ve birim adları `utils/products.ts`, iş durumları `utils/jobStates.ts` içindedir.
- Tutarlar `formatLira` ile (`1.250,50 ₺`), tarihler `formatDate` ile (`24.12.2026`) yazılır.
- Her ekranda bir ana düğme (`primary`) vardır; diğerleri `outline` veya `neutral`, silme `danger` olur.
- Tarayıcının `alert` ve `confirm` pencereleri kullanılmaz; bildirim için `useToast`, onay için `ConfirmModal` vardır.

### CSS kuralları

- Bir sayfanın CSS dosyası sayfadan çıkıldıktan sonra da yüklü kalır. Sayfa ve bileşen dosyaları bu yüzden kendi sınıf adlarını kullanır, ortak sınıfları yeniden tanımlamaz.
- Renkler `index.css` içindeki değişkenlerden alınır; koyu tema bu değişkenleri değiştirir.

## Oturum ve API

- Access token yalnızca bellekte tutulur; `localStorage` veya `sessionStorage`'a yazılmaz. Sayfa yenilenince oturum HttpOnly çerezle yeniden kurulur.
- `api.ts` bütün istekleri `/api` üzerinden gönderir, yazma isteklerine CSRF başlığını ekler. 401 gelirse oturumu bir kez yeniler ve isteği tekrarlar.
- Açık sekmeler oturumu `BroadcastChannel` ile paylaşır. Web Locks destekleyen güncel bir tarayıcı gerekir.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu, `http://127.0.0.1:5173` |
| `npm run typecheck` | Uygulama ve test tiplerini denetler |
| `npm run lint` | ESLint |
| `npm run test:ui` | Arayüz testleri; backend gerekmez |
| `npm run test:security` | Gerçek ve **geçici** bir backend'e karşı güvenlik testi ([06](06-guvenlik-ve-gecis.md)) |
| `npm run build` | Üretim derlemesi |
