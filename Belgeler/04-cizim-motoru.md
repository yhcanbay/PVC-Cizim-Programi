# 04 - Cizim Motoru (Composite Pattern)

Onceki: 03-frontend-reactproject1.md
Sonraki: 05-is-mantigi-ve-api.md

Bu dosya, projenin en karmasik ve en ozgun bolumunu aciklar:
Gorsel cizim editoru ile backend hesaplama motorunun nasil calıstigini.

---

## Composite Pattern - Genel Bakis

Her iki katmanda (frontend TypeScript + backend Java) ayni agac yapisi kullanilir.
Frontend JSON olarak serialize eder, backend ayni yapiyi deserialize edip recursive hesaplama yapar.

Frontend (TypeScript):
```
ICizimParcasi (Interface)
  Kasa  -> icerik: ICizimParcasi        (1 cocuk)
  Kayit -> parca1: ICizimParcasi        (2 cocuk)
           parca2: ICizimParcasi
  Kanat -> icerik: ICizimParcasi        (1 cocuk)
  Dolgu                                 (yaprak - alt eleman yok)
```

Backend (Java):
```
IObject (Interface - hesapla() metodu)
  Frame   -> contents: IObject          (1 cocuk)
  Slat    -> part1: IObject             (2 cocuk)
             part2: IObject
  Sash    -> contents: IObject          (1 cocuk)
  Filling                               (yaprak - alt eleman yok)
```

Frontend-Backend eslesme tablosu:
| Frontend (TS)  | Backend (Java) | Aciklama                      |
|----------------|----------------|-------------------------------|
| Kasa           | Frame          | Ana cerceve                   |
| Kayit          | Slat           | Yatay/dikey bolme profili     |
| Kanat          | Sash           | Pencere/kapi kanadi           |
| Dolgu          | Filling        | Cam / lambiri alani           |
| icerik         | contents       | Tek cocuk referansi           |
| parca1/parca2  | part1/part2    | Slat'in iki tarafi            |

---

## Veritabaninda Saklanan JSON Yapisi

pvc_measure.drawing_data alani TEXT tipindedir ve asagidaki gibi JSON icerir:

```json
{
  "id": "550e8400-...",
  "tip": "KASA",
  "genislik": 1200,
  "yukseklik": 1500,
  "profilSerisi": "WINAS_60",
  "profilTipi": "L_KASA",
  "profilRengi": "BEYAZ",
  "icerik": {
    "id": "...",
    "tip": "KAYIT",
    "yon": "DIKEY",
    "oran": 0.5,
    "splitOffset": 600,
    "genislik": 1200,
    "yukseklik": 1500,
    "parca1": {
      "id": "...",
      "tip": "KANAT",
      "kanatTipi": "PENCERE",
      "pencereAcilimTipi": "SOLA_TEK",
      "genislik": 600,
      "yukseklik": 1500,
      "icerik": {
        "id": "...",
        "tip": "DOLGU",
        "dolguTipi": "ISICAM",
        "genislik": 600,
        "yukseklik": 1500
      }
    },
    "parca2": {
      "id": "...",
      "tip": "KANAT",
      "kanatTipi": "PENCERE",
      "pencereAcilimTipi": "SAGA_TEK",
      ...
    }
  }
}
```

Onemli notlar:
- Tum genislik/yukseklik degerleri milimetre cinsindendir
- Her bilesenin benzersiz UUID'si vardir (secim mekanizmasi icin)
- splitOffset varsa oran'a gore oncelik tasiır
- Backend Jackson ile frontend'in ayni alan adlarini kullanir (tip, genislik, yukseklik, icerik...)
- Kanat ve dolgu, icinde bulundugu alanin tam olcusunu tasir; profil payi bilincli olarak dusulmez

---

## Frontend: WindowRenderer.tsx Render Akisi

```
DrawingPage
  Stage (Konva)
    Layer (ana cizim)
      WindowRenderer parca={kasa} position={x,y,w,h}
        renderParca(parca, position)
          eger tip === 'KASA'  -> renderKasa()
            Hollow rect path (cerceve profili - ic dolu, dis seffaf)
            Renk bazli profil dolgusu
            Ic alan kucultulerek renderParca(icerik) tekrar cagirilir
          eger tip === 'KAYIT' -> renderKayit()
            Dikey veya yatay bolme cizgisi
            parca1 icin renderParca() cagirilir
            parca2 icin renderParca() cagirilir
          eger tip === 'KANAT' -> renderKanat()
            Kanat profili (hollow rect)
            Pencere ise: acilim yonu cizgileri (diyagonal)
            Kapi ise: farkli cizim deseni
            Mentese ikonlari (sol veya sag kenarda)
            Kol ikonu (pencere kolu / kapi kolu)
            Ic icin renderParca(icerik) cagirilir
          eger tip === 'DOLGU' -> renderDolgu()
            Dolgu tipine gore renk ve desen, uzerinde tipin adi
            Tiklaninca onFillClick

    Layer (boyut oklari)
      DimensionArrows
        Dis ok: toplam en ve yukseklik
        Ic oklar: her kayit parcasinin boyutu
```

Cizim en fazla 480x384 piksele sigdirilir. Ornek: 1200x1500 mm pencere -> 307x384 px

---

## Backend: Hesaplama Motoru

### IObject Arayuzu
```java
public interface IObject {
    DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult);
}
```

Her sinif hesapla() metodunu implement eder ve sonucu bir sonraki seviyeye aktarir.

### Frame.hesapla() - Kasa Hesabi

```
1. Cerce çevresi = (genislik * 2 + yukseklik * 2) / 1000  -> metre
2. profileKey = profilSerisi + "_" + profilRengi
   Ornek: "WINAS_60" + "_" + "BEYAZ"  ->  "WIN60_BEYAZ"
3. Uygun alana ekler:
   result.WIN60_BEYAZ += framePerimeter
4. Context ayarlar (child hesaplamalari icin):
   result.setCurrentProfileType(profileToUse)
   result.setCurrentProfileColor(profileColor)
5. contents.hesapla(result)  ->  ic elemanı hesapla
```

Profil serisi mapping:
- WINAS_60   -> WIN60
- WINAS_70   -> WIN70
- SURME_SERISI -> SURME

### Sash.hesapla() - Kanat Hesabi

Pencere ise:
```
windowOpeningType.calculateAccessories(result):
  SAGA_TEK / SOLA_TEK  -> ispanyolet sayisi++
  SAGA_CIFT / SOLA_CIFT -> cift acilim aksesuari sayisi++
  VASISTAS             -> vasistas aksesuari sayisi++
Kanat profil cevresi kasanin serisi ve rengine gore eklenir:
  result.<SERI>_<RENK> += (en*2+yuk*2)/1000
```

Kapi ise:
```
doorOpeningType.calculateAccessories(result):
  BALKON_SAGA / BALKON_SOLA   -> balkon kilidi sayisi++
  KILITLI_SAGA / KILITLI_SOLA -> kilitli kapi kilidi sayisi++
  WC_SAGA / WC_SOLA           -> WC kilidi sayisi++
  IC_SAGA / IC_SOLA           -> ic kapi kilidi sayisi++
Kapi profil cevresi kasanin rengine gore hesaplanir:
  result.KAPI_PROFILI_<RENK> += (en*2+yuk*2)/1000   (BEYAZ, KAHVERENGI, ANTRASIT)
```

Her durumda: contents.hesapla(result)

### Slat.hesapla() - Kayit (Bolme) Hesabi

```
Yatay bolme: uzunluk = genislik / 1000 (metre)
Dikey bolme : uzunluk = yukseklik / 1000 (metre)
Uygun profil alanina eklenir (profil serisi + rengi)
parca1.hesapla(result)
parca2.hesapla(result)
```

### Filling.hesapla() - Dolgu (Cam) Hesabi

```
alan = (genislik * yukseklik) / 1_000_000  -> m2

dolguTipi'ne gore:
  TEK_CAM        -> result.TEK_CAM += alan
  CIFT_CAM       -> result.CIFT_CAM += alan
  ISICAM         -> result.ISI_CAM += alan
  SINERJI_ISICAM -> result.SINERJI_CAM += alan
  BUZLU_ISICAM   -> result.BUZLU_ISI_CAM += alan
  BUZLU_TEK_CAM  -> result.BUZLU_TEK_CAM += alan
  BUZLU_CIFT_CAM -> result.BUZLU_CIFT_CAM += alan
  LAMBIRI        -> result.LAMBIRI += alan
  BOS            -> hicbir seye eklenmez (yeni alanlar bos baslar)
  CAM            -> eski, turu belirsiz dolgu; fiyatlanmaz
```

---

## Is Seviyesi Hesaplama (calculateJobQuote)

```
PvcMeasureServiceImpl.calculateJobQuote(jobId):

1. Ise ait tum PvcMeasure kayitlari cekilir
2. Her olcu icin:
   a. calculatePvcMeasure(measureId) -> DtoCalculatingResult
      (JSON parse -> Frame agaci -> recursive hesapla())
   b. Her deger olcunun quantity (adet) ile carpilir
   c. totalQuantities Map'e eklenir (Map<String, Float>)

3. MONTAJ_MALZEMESI = toplam profil uzunlugu / 10 (yuvarlanir), NAKLIYE = 1

4. Miktari sifirdan buyuk her urun icin DtoQuoteItem olusturulur:
   urun kodu, miktar ve fiyat listesindeki birim. Fiyat alanlari 0 gider.

5. DtoJobQuote olusturulur:
   - jobId, jobName, customerName, items, quoteDate
   - kdvRate = 20 (baslangic degeri)
   - subtotal, kdvAmount ve total 0 gider
```

Birim fiyatlari, mermer ve siva tamirini, KDV'yi ve toplamlari arayuz hesaplar
(JobDetailPage, src/utils/money.ts). Kurallar: 05-is-mantigi-ve-api.md

---

## DtoCalculatingResult Yapisi

Hesaplama sonucunu tutan DTO (tum alanlar float):

Profil alanlari (metre):
- WIN60_BEYAZ, WIN60_KAHVERENGI, WIN60_ANTRASIT
- WIN70_BEYAZ, WIN70_KAHVERENGI, WIN70_ANTRASIT
- SURME_BEYAZ, SURME_KAHVERENGI, SURME_ANTRASIT
- KAPI_PROFILI_BEYAZ, KAPI_PROFILI_KAHVERENGI, KAPI_PROFILI_ANTRASIT

Cam alanlari (m2):
- TEK_CAM, CIFT_CAM, ISI_CAM
- BUZLU_ISI_CAM, BUZLU_TEK_CAM, BUZLU_CIFT_CAM
- LAMBIRI, SINERJI_CAM (teklifte ve fiyat listesinde kodu SINERJI)

Aksesuar alanlari (adet):
- TEK_ACILIM_ISPANYOLET, CIFT_ACILIM_AKSESUARI
- VASISTAS_AKSESUARI
- KILITLI_KAPI_KILIDI, BALKON_KILIDI, WC_KILIDI, IC_KAPI_KILIDI

Diger:
- MONTAJ_MALZEMESI, SIVA_TAMIRI, MERMER, NAKLIYE (cizimden hesaplanmaz, burada hep 0)

Context alanlari (ic kullanim):
- currentProfileType  -> mevcut hesaplama profilini gectirmek icin
- currentProfileColor -> mevcut hesaplama rengini gectirmek icin

---

## DrawingPage'de Cizim Agaci Yonetimi

### Yeni bilesenler oluşturma (helper functions)
```typescript
createDolgu(width, height, dolguTipi?)  -> Dolgu
createPencereKanati(width, height, acilimTipi, icerik) -> Kanat
createKapiKanati(width, height, kapiTipi, icerik)      -> Kanat
createKayit(width, height, yon, oran, p1, p2, splitOffset?) -> Kayit
createSampleWindow(width, height, color, profilSerisi, profilTipi) -> Kasa
```

### Recursive ID bulma ve degistirme
```typescript
replaceComponentById(root, targetId, newComponent) -> ICizimParcasi
  // root.id === targetId ise newComponent doner
  // Degilse; Kasa'da icerik'te, Kayit'ta parca1/parca2'de, Kanat'ta icerik'te arar
```

### Secim mekanizmasi
- selectedArea state'i secili dolgunun UUID'sini ve olcusunu tutar
- WindowRenderer'da her Dolgu'ya tiklama onFillClick callback'ini cagirir
- Yalnizca dolgular secilebilir; hizli dolgu modu aciksa tiklanan alan dogrudan degisir
- RightSidePanel secili alana gore farkli aksiyonlar gosterir

### Kayit (Bolme) ekleme
```
Kullanici "Yatay Bol" -> RightSidePanel'den mesafe girer (mm)
onSplitSubmit(distance):
  1. Secili alan Dolgu olmali
  2. splitOffset = distance (mm)
  3. oran = distance / toplam_boyut  (fallback)
  4. parca1 = yeni Dolgu (yukari/sola)
  5. parca2 = yeni Dolgu (asagi/saga)
  6. createKayit(yon, oran, p1, p2, splitOffset)
  7. replaceComponentById(root, selectedId, kayit)
  8. commitDrawing(yeniCizim) cizimi gecmise ekler (Geri Al / Ileri Al)
```

