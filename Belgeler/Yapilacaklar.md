# PVC Pencere Çizim Uygulaması - Yapılacaklar Listesi

## 📋 Genel Bakış

Bu doküman, mevcut React uygulamasını Screenshots klasöründeki hedef uygulamaya benzetmek için yapılması gereken değişiklikleri içerir.

---

## 🎯 ÖNCELİK 1 - ÖLÇÜ ÇİZGİLERİ (Kotlama Sistemi) ✅ TAMAMLANDI

### Gereksinimler
- [x] Pencere çevresinde boyut okları ekle
- [x] Genişlik ölçüsü (üstte, yatay ok)
- [x] Yükseklik ölçüsü (solda, dikey ok)
- [x] Ok uçları ile profesyonel kotlama çizgileri
- [x] Ölçü değerlerini metin olarak göster (örn: "1500", "1200")
- [x] Kırmızı renk kullan (hedef uygulamadaki gibi)

### Teknik Detaylar
- ✅ Konva Line ve Arrow kullanıldı
- ✅ Ölçü çizgileri canvas dışına taşmıyor
- ✅ Dinamik olarak windowDimensions'a göre değerler gösteriliyor
- ✅ **Her bölünme/kayıt için iç ölçüler eklendi** - Recursive rendering ile dinamik ölçü gösterimi

### Dosyalar
- `src/components/DimensionArrows.tsx` (yeni component)
- `src/components/WindowRenderer.tsx` (güncelleme)

---

## 🎯 ÖNCELİK 2 - SOL PANEL (Kontrol Paneli)

### Ana Bölümler
- [ ] Sol panel container oluştur
- [ ] Sarı/turuncu arka plan rengi
- [ ] Scroll edilebilir yapı

### Bölüm 1: Boyut Girişleri
- [ ] "Genişlik" input (yeşil arka plan)
- [ ] "Yükseklik" input (yeşil arka plan)
- [ ] Real-time güncelleme
- [ ] Min/max validasyonu

### Bölüm 2: Kasa Profiller Dropdown
- [ ] Dropdown component
- [ ] Profil seçenekleri listesi
- [ ] Seçili profil gösterimi

### Bölüm 3: Kanat Profiller Dropdown
- [ ] Dropdown component
- [ ] Kanat profil seçenekleri
- [ ] Seçili profil gösterimi

### Bölüm 4: Hesaplama Alanı
- [ ] Textarea veya read-only alan
- [ ] Anlık hesaplamaları göster
- [ ] Alan hesaplamaları
- [ ] Malzeme listesi (opsiyonel)

### Teknik Detaylar
- Panel genişliği: ~200-250px
- Position: absolute veya flexbox ile solda
- Canvas alanı sağa kaydırılmalı

### Dosyalar
- `src/components/LeftPanel.tsx` (yeni component)
- `src/App.tsx` (layout güncelleme)
- `src/App.css` (stil güncellemeleri)

---

## 🎯 ÖNCELİK 3 - ÇİZİM STİLİ İYİLEŞTİRMELERİ

### Profil Çizimi
- [ ] Kahverengi profiller yerine ince siyah çizgiler
- [ ] Stroke width: 1-2px
- [ ] Fill: beyaz veya açık gri

### Cam Alanları
- [ ] Mevcut açık mavi yerine daha açık ton
- [ ] Veya tamamen beyaz/transparan

### Kanat Gösterimi
- [ ] Kesikli çizgiler daha ince olmalı
- [ ] Açılım yönü daha belirgin

### Lambiri Deseni
- [ ] Dikey çizgilerle lambiri deseni ekle
- [ ] Çizgi aralığı: 5-10px

### Teknik Detaylar
- `WindowRenderer.tsx` içinde stil konstantları güncelle
- Renk değerlerini değişkenlere al
- Tema desteği (opsiyonel)

### Dosyalar
- `src/components/WindowRenderer.tsx` (güncelleme)
- `src/styles/theme.ts` (yeni - opsiyonel)

---

## 🎯 ÖNCELİK 4 - ÜST TOOLBAR / MENÜ

### Menü Yapısı
- [ ] Dosya menüsü
  - [ ] Yeni
  - [ ] Aç
  - [ ] Kaydet
  - [ ] Dışa Aktar (PNG, PDF)
- [ ] Düzenle menüsü
  - [ ] Geri Al
  - [ ] İleri Al
  - [ ] Temizle
- [ ] Görünüm menüsü
  - [ ] Yakınlaştır
  - [ ] Uzaklaştır
  - [ ] Sığdır

### Toolbar İkonları
- [ ] Kaydet ikonu
- [ ] Yazdır ikonu
- [ ] Zoom ikonları
- [ ] Yardım ikonu

### Teknik Detaylar
- React component olarak Toolbar/MenuBar
- Icon library kullan (react-icons veya heroicons)
- Keyboard shortcuts (Ctrl+S, Ctrl+Z, vb.)

### Dosyalar
- `src/components/Toolbar.tsx` (yeni)
- `src/components/MenuBar.tsx` (yeni)
- `src/App.tsx` (entegrasyon)

---

## 🎯 ÖNCELİK 5 - EK ÖZELLİKLER

### Veri Saklama
- [ ] LocalStorage desteği (otomatik kaydetme)
- [ ] JSON Export/Import
- [ ] PNG/PDF export

### Hesaplama Motoru
- [ ] Alan hesaplamaları
- [ ] Profil uzunluk hesaplamaları
- [ ] Malzeme listesi oluşturma

### Kullanıcı Deneyimi
- [ ] Undo/Redo sistemi
- [ ] Drag & drop ile bölüm taşıma (gelecek)
- [ ] Keyboard kısayolları
- [ ] Tooltip'ler

### Dosyalar
- `src/utils/calculations.ts` (yeni)
- `src/utils/export.ts` (yeni)
- `src/hooks/useUndoRedo.ts` (yeni)

---

## 📦 COMPONENT YAPISI (Hedef)

```
src/
├── components/
│   ├── DimensionInputModal.tsx      ✅ Mevcut
│   ├── WindowRenderer.tsx           ✅ Mevcut (güncellenecek)
│   ├── ContextMenu.tsx              ✅ Mevcut
│   ├── DimensionArrows.tsx          ✅ EKLENDI
│   ├── LeftPanel.tsx                ❌ Eklenecek
│   ├── Toolbar.tsx                  ❌ Eklenecek
│   ├── MenuBar.tsx                  ❌ Eklenecek
│   └── ProfileDropdown.tsx          ❌ Eklenecek
├── utils/
│   ├── calculations.ts              ❌ Eklenecek
│   └── export.ts                    ❌ Eklenecek
├── types.ts                         ✅ Mevcut (güncellenebilir)
└── App.tsx                          ✅ Mevcut (güncellenecek)
```

---

## 🗓️ UYGULAMA PLANI

### Faz 1: Temel İyileştirmeler (1-2 saat)
1. Ölçü çizgileri (kotlama)
2. Çizim stili iyileştirmeleri

### Faz 2: Sol Panel (2-3 saat)
1. Panel yapısı
2. Input alanları
3. Dropdown'lar
4. Hesaplama alanı

### Faz 3: Toolbar ve Menüler (1-2 saat)
1. Üst menü
2. Toolbar ikonları
3. Menü aksiyonları

### Faz 4: Ekstra Özellikler (Değişken)
1. Export/Import
2. Hesaplama motoru
3. Kullanıcı deneyimi iyileştirmeleri

---

## 📝 NOTLAR

- Her özellik için ayrı branch açılabilir (git kullanılıyorsa)
- Test senaryoları planlanmalı
- Responsive tasarım düşünülmeli (tablet/desktop)
- Performance optimizasyonları (büyük pencereler için)

---

## ✅ TAMAMLANAN ÖZELLİKLER

- ✅ Smart split (mm bazlı bölme)
- ✅ Profesyonel modal ile boyut girişi (başlangıç)
- ✅ **Profesyonel Split Modal** - window.prompt yerine şeffaf overlay ile bölme girişi
- ✅ Canvas dinamik boyutlandırma
- ✅ SessionStorage ile veri saklama
- ✅ Context menu ile bölme/kanat ekleme
- ✅ Composite pattern veri yapısı
- ✅ React-Konva entegrasyonu
- ✅ **Ölçü çizgileri (Kotlama sistemi)** - Ana boyutlar + dinamik iç ölçüler
- ✅ **İç ölçü çizgileri** - Her bölme noktasında otomatik ölçü gösterimi
