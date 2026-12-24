# 04 - Çizim Motoru

Önceki: [03 - Frontend](03-frontend-reactproject1.md) | Sonraki: [05 - İş mantığı ve API](05-is-mantigi-ve-api.md)

Çizim bir ağaçtır. Arayüz bu ağacı düzenler ve ekrana çizer, backend aynı ağaçtan malzeme miktarını hesaplar. Aralarındaki tek bağ, `pvc_measure.drawing_data` alanında duran JSON'dur.

## Çizim ağacı

| JSON `tip` | Arayüz (`types.ts`) | Backend (`model/drawing/`) | İçinde ne var | Anlamı |
|---|---|---|---|---|
| `KASA` | `Kasa` | `Frame` | `icerik` | Dış çerçeve; seri, tip ve renk taşır |
| `KAYIT` | `Kayit` | `Slat` | `parca1`, `parca2` | Alanı yatay veya dikey bölen profil |
| `KANAT` | `Kanat` | `Sash` | `icerik` | Açılan pencere veya kapı kanadı |
| `DOLGU` | `Dolgu` | `Filling` | yok | Cam veya lambiri |

1200 × 1500 mm, ortadan bölünmüş, solu açılan bir pencere:

```json
{
  "id": "550e8400-...", "tip": "KASA", "genislik": 1200, "yukseklik": 1500,
  "profilSerisi": "WINAS_60", "profilTipi": "L_KASA", "profilRengi": "BEYAZ",
  "icerik": {
    "id": "...", "tip": "KAYIT", "genislik": 1200, "yukseklik": 1500,
    "yon": "DIKEY", "oran": 0.5, "splitOffset": 600,
    "parca1": {
      "id": "...", "tip": "KANAT", "genislik": 600, "yukseklik": 1500,
      "kanatTipi": "PENCERE", "pencereAcilimTipi": "SOLA_TEK",
      "icerik": { "id": "...", "tip": "DOLGU", "genislik": 600, "yukseklik": 1500, "dolguTipi": "ISICAM" }
    },
    "parca2": { "id": "...", "tip": "DOLGU", "genislik": 600, "yukseklik": 1500, "dolguTipi": "ISICAM" }
  }
}
```

- Ölçüler milimetredir ve tam sayıdır.
- `splitOffset`, bölmenin soldan veya üstten uzaklığıdır. Yoksa `oran` kullanılır.
- Kanat ve dolgu, içinde bulundukları alanın tam ölçüsünü taşır. Profil payı **bilinçli olarak** düşülmez.
- Backend her çizimi kaydetmeden ve hesaplamadan önce `DrawingValidator` ile denetler.

## Arayüz: düzenleme

`DrawingPage` ekranı bir araya getirir; işin kendisi şu dosyalardadır:

| Dosya | Görevi |
|---|---|
| `utils/drawingTree.ts` | Yeni çizim, bölme, kanat ekleme, dolgu değiştirme, kanat ve kayıt silme. Her işlem yeni bir ağaç döndürür |
| `utils/resizeWindow.ts` | Dış ölçü değişince bölmeleri oranlar; bölmeye yer kalmıyorsa `null` döndürür |
| `utils/drawingOptions.ts` | Seçilebilen dolgular, açılımlar ve kapı tipleri; seçili parçanın adı |
| `hooks/useDrawingHistory.ts` | Geri Al / İleri Al |
| `components/drawing/` | Tuval, araç çubuğu, işlem paneli, dolgu paleti, ölçü penceresi |

Dolgu, kayıt ve kanat tıklanarak seçilir; iç içe parçalarda en içteki seçilir. Hızlı dolgu açıkken tıklanan alan doğrudan o dolguya çevrilir.

## Arayüz: görüntüleme

`WindowRenderer` ağacı yukarıdan aşağı gezer ve her parçayı Konva şekillerine çevirir: kasa ve kanatta profil çerçevesi, kanatta ayrıca açılım çizgileri, menteşe ve kol, dolguda renk, desen ve ad. `DimensionArrows` toplam ölçüyü ve bölmelerin ölçüsünü yazar.

Çizim en fazla 480 × 384 piksele sığdırılır (`utils/canvasSize.ts`). İş sayfasında `DrawingPreview` aynı çizimi küçük gösterir. Teklifte `DrawingThumbnail` onu resme çevirir; kol ve menteşe resimleri yüklenene kadar bekler (`fittingImages.ts`).

## Backend: miktar hesabı

Her parça tek bir metot taşır: `measure(materials, profile)`. Kendi malzemesini `Materials`'a ekler, sonra içindekini çağırır.

| Parça | Eklediği malzeme |
|---|---|
| `Frame` | Çevre uzunluğu kadar kasa profili |
| `Slat` | Yatayda genişlik, dikeyde yükseklik kadar kasa profili |
| `Sash`, pencere | Çevre uzunluğu kadar kasa profili ve açılıma göre 1 aksesuar |
| `Sash`, kapı | Çevre uzunluğu kadar kapı profili ve kapı tipine göre 1 kilit |
| `Filling` | Genişlik × yükseklik kadar cam veya lambiri |

- **Profil kodu:** `Profile`, kasanın serisi ve renginden bulunur: `WINAS_60` + `BEYAZ` → `WIN60_BEYAZ`. Kapı kanadı `KAPI_PROFILI_<RENK>` kullanır.
- **Aksesuar ve kilit:** `WindowOpeningType` ve `DoorOpeningType` değerlerinin yanında yazar.
- **Dolgu:** `BOS` ve türü belirsiz eski `CAM` dolgusu malzeme eklemez.
- **Doğruluk:** `Materials` ürün → miktar tablosudur ve `BigDecimal` kullanır; ölçüler tam milimetre olduğu için yuvarlama hatası oluşmaz.

**Yeni ürün eklemek** için `Product`'a kodu, birimi ve başlangıç fiyatını; arayüzde `utils/products.ts`'e adını yazın. `Product` içindeki sıra, teklifteki satır sırasıdır. Var olan firmaların fiyat listesine kodu bir Flyway geçişi eklemelidir.

## Backend: işin teklifi

`PvcMeasureServiceImpl.calculateJobQuote`:

1. İşin her ölçüsünü hesaplar, adediyle çarpar ve toplar.
2. Montaj malzemesini (toplam profil uzunluğunun onda biri, tam sayıya yuvarlanır) ve 1 nakliyeyi ekler.
3. İstenmişse mermer ve sıva tamiri alanlarını ekler.
4. Firmanın fiyat listesinden birim fiyatları alır. Listede olmayan ürün 0 fiyatla kalır, arayüz uyarır.
5. `QuotePricing` satırları, ara toplamı, KDV'yi ve toplamı hesaplar.

Teklif ekranında fiyat, KDV veya toplam değişince arayüz satırları `/rest/pvc-measure/price-quote` ucuna gönderir; hesap yine `QuotePricing`'dedir. Kurallar [05](05-is-mantigi-ve-api.md) numaralı belgededir.
