# PVC Yonetim Sistemi - Proje Ozeti (Ana Dizin)

Gelistirici: yhcanbay | Tarih: Eylul 2026

Bu proje, PVC ve aluminyum dograma isletmeleri icin gelistirilmis tam yigin (full-stack)
musteri ve is takip + gorsel cizim editoru + teklif olusturma sistemidir.

---

## Belge Dizini

| No | Dosya | Icerik |
|----|-------|--------|
| 1 | Belgeler/01-genel-bakis-ve-mimari.md  | Projenin amaci, kullanim senaryosu, sistem mimarisi, teknoloji yigini |
| 2 | Belgeler/02-backend-pvcapp.md         | Spring Boot yapisi, entity modeli, guvenlik, servisler, veritabani |
| 3 | Belgeler/03-frontend-reactproject1.md | React/Vite yapisi, sayfalar, bilesенler, tip sistemi, tema |
| 4 | Belgeler/04-cizim-motoru.md           | Composite Pattern, JSON veri yapisi, render ve hesaplama akisi |
| 5 | Belgeler/05-is-mantigi-ve-api.md      | API endpointleri, fiyatlandirma, tasarim kararlari, kurulum |

---

## Hizli Baslangic

- Backend   : http://localhost:8080  (Spring Boot 4 + PostgreSQL)
- Frontend  : http://localhost:5173  (React 19 + Vite 7)
- Veritabani: pvc_app (PostgreSQL 14+, sifre: <DB_PASSWORD>)

## Proje Kok Yapisi

```
React_Ders/
  PvcApp/            <- Spring Boot Backend (Java 21, Maven)
  ReactProject1/     <- React 19 + Vite 7 + TypeScript Frontend
  pvc-app-data/      <- Kaydedilen PDF teklifleri (dosya sistemi)
  Belgeler/          <- Bu proje ozet belgeleri
  proje-ozet.md      <- bu dosya (ana dizin)
  database_migration_color_prices.sql  <- Fiyat verisi SQL migration
```

## Temel Kavramlar Sozlugu

| Turkce | Ingilizce | Aciklama |
|--------|-----------|----------|
| Kasa   | Frame     | Ana pencere/kapi cercevesi (profil tipi, seri, renk icerir) |
| Kayit  | Slat      | Yatay veya dikey bolme profili |
| Kanat  | Sash      | Acilir pencere veya kapi kanadi |
| Dolgu  | Filling   | Cam veya lambiri alani |
| Olcu   | Measure   | Bir pencere/kapi olcusu (en x boy mm + adet) |
| Is     | Job       | Musteriye ait proje/siparis |
| Teklif | Quote     | Hesaplanan malzeme + fiyat dokumani |

