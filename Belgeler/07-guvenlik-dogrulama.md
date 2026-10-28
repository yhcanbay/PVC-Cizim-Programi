# Güvenlik uygulaması doğrulama raporu

Tarih: 29 Ekim 2026. Kapsam: firma izolasyonu, kimlik/oturum yönetimi, istek ve PDF güvenliği, veri geçişi ve dağıtım yapılandırması. Görsel tasarım bu aşamada değiştirilmedi; yalnız zorunlu parola değişimi formu eklendi.

## Otomatik kontroller

| Kontrol | Sonuç |
|---|---|
| Backend `mvn verify`, gerçek PostgreSQL | 10 test, 0 hata, 0 atlanan test |
| Tarayıcı `npm run test:security` | 1 kapsamlı senaryo başarılı |
| Frontend `npm run typecheck` | Başarılı; uygulama ve tarayıcı testleri dahil |
| Frontend `npm run lint` | 0 hata, mevcut 3 hook bağımlılığı uyarısı |
| Frontend `npm run build` | Başarılı; büyük JavaScript paketi uyarısı mevcut |
| `npm audit --audit-level=high` | Toplam 0 bilinen güvenlik uyarısı |
| Java runtime bağımlılıkları / OSV | 85 paket, 0 bilinen güvenlik duyurusu |
| `docker compose config --quiet` | Yapılandırma geçerli |
| Caddy 2.11.7 `validate` | HTTPS gateway yapılandırması geçerli |
| `git diff --check` | Boşluk hatası yok |

Backend testlerinde farklı firmaların müşteri, iş, ölçü, fiyat, şirket bilgisi, finans ve PDF işlemleri; hesap yönetimi sınırları; sahte sahiplik alanları; CSRF/origin kontrolleri; geçersiz JWT; refresh tekrar kullanımı ve eşzamanlı yenileme; parola değişimiyle eşzamanlı giriş; oturumun mutlak süresi; çıkış ve hesap kapatma sonrası erişim; eşzamanlı kullanıcı adı çakışması; giriş hızı; negatif değerler; çizim sınırları ve PDF içerik/boyut kontrolleri doğrulandı. Her test metodu birden fazla istek ve güvenlik doğrulaması içerir.

Tarayıcı testi gerçek arayüz üzerinden giriş, ilk parola değişimi, müşteri/iş/ölçü oluşturma, sayfa yenileme, çoklu sekme, PDF oluşturma/kaydetme/indirme ve iki sekmede çıkış akışını kapsar. Diğer firmanın kaydına erişim reddi, eski access tokenın çıkıştan sonra kullanılamaması, refresh çerezinin HttpOnly olması ve kimlik bilgilerinin kalıcı tarayıcı depolarında bulunmaması kontrol edildi.

Önceki sürümde kaynak kodda bulunan JWT anahtarıyla uygulamanın başlamayı reddettiği ayrıca denendi. Testlerde yeni rastgele anahtar ve ayrı veritabanı kimlik bilgileri kullanıldı.

## Mevcut verilerin geçiş provası

Gerçek PostgreSQL veritabanının yedeği ayrı bir veritabanına geri yüklendi; PDF'ler ayrı dizine kopyalandı. V1 başlangıç sürümü ve V2–V4 migration'ları bu kopyada başarıyla tamamlandı. Tarayıcı testinin ürettiği yeni kayıtlar aşağıdaki eski kayıt karşılaştırmasına dahil edilmedi.

| Veri | Korunan eski kayıt sayısı | Doğrulama |
|---|---:|---|
| Müşteri | 9 | Alanlar aynı; yalnız onaylanan 7/8/9 sahipliği ID 1'e bağlandı |
| İş | 14 | Bütün eski kayıt alanları aynı |
| Ölçü | 21 | Bütün eski kayıt alanları, çizim JSON'ları dahil, aynı |
| Finans | 1 | Bütün eski kayıt alanları aynı |
| PDF | 1 | Baytlar ve SHA-256 aynı; yol göreli hale getirildi |
| Admin fiyatları | 33 | Ürün kodu, fiyat ve birim değerleri aynı |

Mevcut diğer hesap kendi 33 başlangıç fiyatını aldı. Admin'in güncel fiyatları başka hesaba kopyalanmadı. PDF'nin doğrulanan SHA-256 özeti: `915cd7b83a25bf4f26099c942923814a164d6acc4c68e4ba8b34bfc88d43691b`.

Kopyadaki mevcut 21 ölçünün ve 14 işin hesaplama uçlarına toplam 35 istek yapıldı; tamamı 200 döndü. Eski dört çizimdeki eksik profil veya `CAM` değeri için önceki hesaplama davranışı korundu; kayıtlar yeniden yazılmadı.

Gerçek veritabanında son kontrolde hâlâ 9 müşteri, 14 iş, 21 ölçü, 1 finans kaydı ve 1 PDF vardı; onaylanan üç müşteri kaynakta hâlâ sahipsizdi ve `flyway_schema_history` bulunmuyordu. Gerçek veritabanına veya PDF'lerine migration/yazma uygulanmadı. Test backend'i ve geçici veritabanları doğrulama sonrasında kaldırıldı.

## Yayın öncesi kalan ortam kontrolleri

- Canlı dağıtım yapılmadı. Gerçek sırların değiştirilmesi, DNS/HTTPS sertifikası edinimi, bakım aralığı ve gerçek migration, [geçiş belgesindeki](06-guvenlik-ve-gecis.md) sırayla uygulanmalıdır.
- Docker daemon bu ortamda çalışmadığı için tam Docker derleme/çalıştırma ve işletim sistemi paket taraması burada yapılmadı. İmajlar digest ile sabitlendi; Caddy ve Compose yapılandırmaları doğrulandı. Gerçek HTTPS üzerinden son akış kontrolü yayın ortamında yapılmalıdır.
- Yerel güvenlik yazılımı tarayıcı cevap başlıklarını değiştirebildiğinden, uygulamanın CSP başlığı ayrıca doğrudan HTTP cevabından ve Caddy dosyasıyla karşılaştırılarak doğrulandı. Güvenlik yazılımı kapatılmadı; uygulamanın CSP'si bu yazılım için gevşetilmedi.
- Giriş sınırlayıcısı mevcut tek backend dağıtımı için bellektedir; birden fazla backend kullanılırsa ortak sayaç deposu gerekir.
- Üç lint uyarısı ve paket boyutu uyarısı güvenlik testlerini engellemiyor. Bunlar tasarım/performans aşamasında ele alınabilir. Bağımlılık taraması tarihli bir kontroldür; sonraki sürümlerde CI yeniden çalışmalıdır.

GitHub Actions iş akışı backend/PostgreSQL, bağımlılık, TypeScript, lint, derleme, tarayıcı ve gateway kontrollerini tekrarlar. Yereldeki başarılı sonuçlar CI veya canlı ortamda çalıştırılmış bir dağıtım olarak değerlendirilmemelidir.
