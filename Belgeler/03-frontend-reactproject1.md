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
    index.css                 tema değişkenleri, mobil düzen
    context/ThemeContext.tsx  açık/koyu tema
    services/auth.ts          oturum: giriş, yenileme, çıkış, sekmeler arası eşitleme
    services/api.ts           axios örneği ve API çağrıları
    utils/money.ts            tutar okuma, kuruş yuvarlama, KDV hesabı
    utils/resizeWindow.ts     çizimi bozmadan dış ölçüyü değiştirme
    components/, pages/
  tests/ui/                   çizim ve teklif testleri, sahte API
```

## Sayfalar

| Rota | Sayfa | Ne yapar |
|---|---|---|
| `/login` | `LoginPage` | Giriş; herkese açık tek sayfa |
| `/` | `CustomerListPage` | Müşteri ve iş sekmeleri, arama, durum süzgeci, yeni müşteri, firma bilgisi, profil menüsü |
| `/customer/:id` | `CustomerDetailPage` | Müşterinin işleri, yeni iş |
| `/job/:id` | `JobDetailPage` | Ölçüler, adetler, iş durumu, teklif oluşturma |
| `/job/:id/saved-quotes` | `SavedQuotesPage` | Kayıtlı teklif PDF'lerini açma, indirme, silme |
| `/drawing/:jobId/:measureId?` | `DrawingPage` | Çizim editörü; `measureId` varsa kayıtlı ölçüyü açar |
| `/price-list` | `PriceListPage` | Fiyat listesini görme, sıralama, topluca düzenleme |
| `/finance` | `FinanceManagementPage` | Gelir-gider kaydı, aylık ve yıllık özet |

`/login` dışındaki rotalar `ProtectedRoute` ile korunur: oturum yoksa girişe yönlendirir, parola değişimi zorunluysa önce `PasswordChangeForm`'u gösterir.

### Çizim editörü (`DrawingPage`)

- Yeni çizim ölçü penceresiyle başlar: en, boy, profil serisi, kasa tipi, renk. **Değiştir** düğmesi aynı pencereyi açar; bölme, kanat ve camlar korunur, bölmeler yeni ölçüye oranlanır.
- Bir dolguya tıklanınca sağ panelde yatay/dikey bölme, pencere veya kapı kanadı ekleme ve dolgu değiştirme seçenekleri açılır.
- Sol paneldeki **hızlı dolgu** seçiliyken tıklanan alan doğrudan o dolguya çevrilir.
- **Geri Al / İleri Al** çizimin bütün sürümleri arasında gezer.
- Yakınlaştırma sağ alttaki düğmelerle yapılır.
- Editör her zaman açık temada görünür.

### Teklif (`JobDetailPage` ve `QuoteDocument`)

1. Ekrandaki adetler, hesaptan önce kaydedilir.
2. Backend yalnızca miktarları döndürür. Birim fiyatlar firmanın fiyat listesinden arayüzde uygulanır.
3. Mermer ve sıva tamiri isteğe bağlı olarak m² ile eklenir.
4. KDV oranı belgenin üstünden seçilir: %0, %1, %10 veya %20.
5. Birim fiyat ve genel toplam belge üzerinde düzenlenebilir. Toplam elle değişirse ara toplam ve KDV geriye doğru hesaplanır; belgeye ek satır yazılmaz.
6. Fiyatı olmayan ürün için ekranda uyarı çıkar, uyarı belgeye basılmaz.
7. Çizimler belgeye istenen ölçekte, istenirse ayrı sayfada eklenir.
8. **Bu Teklifi Kaydet** PDF'i üretip sunucuya yükler. **PDF Olarak İndir/Yazdır** tarayıcının yazdırma penceresini açar.

## Bileşenler

| Bileşen | Görevi |
|---|---|
| `WindowRenderer` | Çizim ağacını Konva şekillerine dönüştürür ([04](04-cizim-motoru.md)) |
| `DimensionArrows` | Toplam ve bölme ölçü okları |
| `DrawingThumbnail` | Çizimi teklif için resme çevirir |
| `LeftSidebar` | Hızlı dolgu seçimi |
| `RightSidePanel` | Seçili alanın işlemleri ve formları |
| `DimensionInputModal` | Ölçü ve profil penceresi |
| `QuoteDocument` | A4 teklif belgesi |
| `EditableAmount` | Tıklanınca düzenlenen tutar |
| `ProtectedRoute`, `PasswordChangeForm` | Oturum denetimi ve parola değişimi |
| `ThemeToggle` | Tema düğmesi |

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
| `npm run test:ui` | Çizim ve teklif testleri; backend gerekmez |
| `npm run test:security` | Gerçek ve **geçici** bir backend'e karşı güvenlik testi ([06](06-guvenlik-ve-gecis.md)) |
| `npm run build` | Üretim derlemesi |
