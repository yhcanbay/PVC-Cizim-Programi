# Güvenlik, kurulum ve veri geçişi

Her kullanıcı bağımsız bir firmadır. `SYSTEM_ADMIN` yalnız hesapları listeler, oluşturur ve devre dışı bırakır; başka firmaların iş verilerine erişemez. Kullanıcı adı değiştirilemez. Hesap kapatmak verileri silmez.

## Yapılandırma

`.env.example` dosyasını özel `.env` dosyasına kopyalayın. `.env` sürüm kontrolüne eklenmez. `DB_PASSWORD` için en az 12 karakterlik yeni bir parola; `JWT_SECRET` için kriptografik olarak rastgele en az 32 baytın Base64 karşılığını kullanın. Örnek/eksik sırlar uygulamanın başlamasını engeller. Eski JWT anahtarını ve yayımlanmış parolaları tekrar kullanmayın. Git geçmişini yeniden yazmak yerine önce sırları döndürün; geçmişi ayrıca gizli bilgi taramasından geçirin.

Önceki sürümde depoda yayımlanmış JWT anahtarı, ham değeri tekrar kaynak koda konmadan SHA-256 parmak iziyle ayrıca engellenir; `.env` içinde bırakılmış olsa da yeni sürüm bu anahtarla başlamaz.

PowerShell ile yalnız terminalde bir JWT anahtarı üretme örneği:

```powershell
$bytes = New-Object byte[] 48
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Üretimde `PUBLIC_APP_ORIGIN=https://uygulama.alanadiniz` ve `ACME_EMAIL` ayarlayın; DNS sunucuya yönelmeli, 80/443 erişilebilir olmalıdır. Caddy HTTP'yi HTTPS'e yönlendirir, sertifika alır ve yeniler. Frontend, backend ve PostgreSQL'e doğrudan host portu açılmaz. Aynı origin `/api` vekili kullanılır. Caddy ve Nginx arasına güvenilmeyen bir istemci yerleştirmeyin; iletilen protokol/IP başlıkları bu özel ağdan kabul edilir.

İlk boş kurulumda `INITIAL_ADMIN_USERNAME` ve güçlü `INITIAL_ADMIN_PASSWORD` gerekir. Başlangıç hesabı her yeniden başlatmada yeniden oluşturulmaz. İlk girişte parola değiştirilir; ardından başlangıç parolasını ortamdan kaldırabilirsiniz. İmajlar digest ile, npm paketleri lock dosyasıyla sabitlenmiştir; güvenlik güncellemelerinde bu sabitlemeler de yenilenmelidir.

## Mevcut kurulumun geçişi

Bu değişiklik uygulanırken gerçek veritabanı otomatik olarak taşınmaz. Eski, Flyway geçmişi olmayan bir veritabanı varsayılan olarak reddedilir. Güvenlik sürümünün backend/frontend bileşenleri birlikte dağıtılmalıdır; eski frontend desteklenmez.

1. Uygulamayı bakım moduna alın. PostgreSQL'in tam yedeğini ve **PDF volume/dizinini birlikte** yedekleyin. Dosya sayısını ve SHA-256 özetlerini kaydedin; geri yüklemeyi ayrı bir veritabanında deneyin. `docker compose down -v` kullanmayın.
2. Veritabanı rolünün parolasını PostgreSQL'de değiştirin ve `.env` dosyasını güncelleyin. Kalıcı PostgreSQL volume varken yalnız `POSTGRES_PASSWORD` ortamını değiştirmek mevcut rolün parolasını değiştirmez. Parolayı komut satırına koymadan etkileşimli `psql` içindeki `\password` komutunu kullanın.
3. Mevcut veritabanında ID 1'in `admin` hesabı olduğunu doğrulayın. Yalnız sahipsiz müşteri ID 7/8/9 bu hesaba bağlanır. Başka sahipsiz/çelişkili kayıt veya normalize edildiğinde çakışan kullanıcı adı varsa geçiş durur; otomatik birleştirme/silme yapılmaz.
4. Eski PDF'ler `SAVED_QUOTES_DIR` altında `job-{id}/{fileName}` olarak bulunmalıdır. Aynı yerde geçişte bu kökü kullanın. Test kopyasında `LEGACY_SAVED_QUOTES_DIR` kaynak kökü, `SAVED_QUOTES_DIR` kopyanın kökü olabilir; iki dosyanın özetleri eşleşmelidir. Kaynak dosyalar değiştirilmez.
5. Windows'tan Linux'a geçişte önce kaynak platformda migration'ı tamamlayıp ardından veritabanı ve PDF'leri birlikte taşıyın. Eski mutlak Windows yollarını Linux üzerinde tahmin ederek dönüştürmeyin. Migration sonrası yollar göreli olduğu için taşınabilir.
6. Eski Docker PDF volume'ü root tarafından oluşturulduysa backend'i başlatmadan önce yalnız bu volume'ün erişimini hazırlayın: `docker compose run --rm --no-deps --user 0 backend chown -R 10001:10001 /app/pvc-app-data/saved-quotes`. PDF içeriği değiştirilmez; backend UID 10001 ile çalışır.
7. Yedek kopyadaki deneme başarılı olduktan sonra ilk gerçek yükseltmede `LEGACY_BASELINE_APPROVED=true` ayarlayın. Uygulama sahiplik ve dosya kontrollerini **baseline'dan önce** çalıştırır; sonra Flyway V1 baseline ve sonraki migration'ları uygular. Otomatik `baseline-on-migrate` ve Flyway clean kapalıdır. Başarılı başlangıçtan sonra bayrağı tekrar `false` yapın.
8. Kayıt sayıları, ilişkiler ve PDF özetlerini yedekle karşılaştırın. İncelenen kaynak veriler: 9 müşteri, 14 iş, 21 ölçü, 1 finans kaydı ve 1 PDF. Admin'in 33 fiyatı korunur; diğer mevcut hesap kendi 33 başlangıç fiyatını alır. Bütün eski oturumlar iptal olur; mevcut hesaplar ilk girişte parolalarını değiştirir.
9. İki farklı firmayla erişim reddi, giriş, parola değişimi, çıkış ve PDF akışını HTTPS üzerinde doğrulayıp bakımı kaldırın.

Migration'lar eski şemayı SQL ile sürümlendirir; Hibernate yalnız doğrular. Mevcut kayıtların içeriği ve PDF baytları korunur. Şema uyumsuzluğu veya yeni bütünlük kısıtına aykırı eski kayıtlar varsa hatayı giderene kadar bakım sürer. Geri dönüşte eşleşen uygulama sürümü, veritabanı ve PDF yedeği birlikte geri yüklenir; eski uygulama yeni şemaya bağlanmaz.

## Yerel geliştirme

`dev` profili yalnız localhost HTTP ve Secure olmayan geliştirme refresh çerezine izin verir. DB parolası ve JWT anahtarı için üretimle aynı kalite kontrolleri geçerlidir. `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `SAVED_QUOTES_DIR` ve `PUBLIC_APP_ORIGIN=http://127.0.0.1:5173` ortam değişkenlerini ayarlayın. Ardından backend'i `--spring.profiles.active=dev`, React'i `npm run dev -- --host 127.0.0.1` ile çalıştırın. Üretim veritabanını test veritabanı olarak kullanmayın.

VS Code'da **Run and Debug → PvcApp - Local Development → F5** kullanın. Bu yapılandırma `.env.local` dosyasını Java sürecine yükler ve `dev` profilini etkinleştirir. Spring Boot, proje kökündeki `.env` dosyasını doğrudan Java ile çalıştırıldığında kendiliğinden yüklemez; Docker Compose'un `.env` dosyası bu başlatma için kullanılmaz. `Could not resolve placeholder 'JWT_SECRET'` hatası Java sürecine bu değişkenin verilmediğini gösterir.

Bu çalışma alanında `pvc_local_dev` adlı ayrı PostgreSQL veritabanı/rolü ve `.env.local` hazırlanmıştır. Mevcut veriler bu geliştirme veritabanına kopyalanmış, geçiş yalnız kopyaya uygulanmıştır. Kaynak veritabanı bağlantısı kullanılmaz. PDF kopyaları `.local-dev/saved-quotes`, geçiş öncesi veritabanı/PDF yedeği ve özetleri `.local-dev/backups` altındadır. `.env.local` ve `.local-dev/` Git'e eklenmez. Mevcut hesapların kopyadaki ilk girişinde parola değiştirilmelidir; kaynak hesabın parolası bundan etkilenmez.

29 Ekim 2026 yerel başlatma kontrolü: JDK 21 ile `dev` profilinde uygulama açıldı; V1–V4 geçişleri kopyada tamamlandı. Sonrasında `LEGACY_BASELINE_APPROVED=false` ile yeniden başlatma da başarılı oldu. `/auth/csrf` 200, kimliksiz `/auth/me` 401 döndü. Kopyada 9 müşteri, 14 iş, 21 ölçü, 1 finans kaydı ve 1 PDF korundu; PDF özetleri kaynakla eşleşti. Kaynakta Flyway geçmişi oluşmadığı ayrıca doğrulandı.

Başka bir makinede `.env.local.example` dosyasını `.env.local` olarak kopyalayın; ayrı yerel veritabanını/rolünü hazırlayıp gerçek bağlantı bilgilerini ve yeni JWT anahtarını girin. `DB_PASSWORD` veritabanındaki rolün gerçek, en az 12 karakterlik parolası olmalıdır. Yalnız dosyada değiştirmek PostgreSQL parolasını değiştirmez. Eksik/zayıf değerler için güvenlik doğrulamasını kapatmayın. Boş veritabanıyla ilk kurulumda güçlü `INITIAL_ADMIN_PASSWORD` da gerekir; mevcut veritabanı için geçiş adımlarını izleyin. Komut satırıyla başlatmada `.env.local` değişkenlerini Java/Maven sürecine ayrıca aktarın.

## Hesap yönetimi

Parolalar/tokenlar komut satırına veya dosyaya yazılmadan yönetim için:

```powershell
./tools/AdminAccount.ps1 -Origin https://uygulama.alanadiniz -Action List
./tools/AdminAccount.ps1 -Origin https://uygulama.alanadiniz -Action Create -AccountName yeni_firma
./tools/AdminAccount.ps1 -Origin https://uygulama.alanadiniz -Action Disable -AccountId 4
./tools/AdminAccount.ps1 -Origin https://uygulama.alanadiniz -Action Enable -AccountId 4
```

Komut yönetici bilgisini gizli istemle alır, CSRF çereziyle giriş yapar, yalnız hesap metadata'sını gösterir ve sonunda kendi oturumunu kapatır. Yerel denemede ayrıca `-DevelopmentLocalhost` gerekir. Yöneticinin kendisini kapatması engellenir. Diğer kullanıcıların parolasını değiştirme/kimliğine bürünme API'si yoktur; yeni kullanıcı başlangıç parolasını ilk girişte değiştirmek zorundadır.

## Oturum ve API değişiklikleri

- Access JWT yalnız bellekte; 15 dakika geçerli. İmza HS256, issuer `pvc-app`, audience `pvc-web`, subject kullanıcı ID'si ve `sid` aktif oturum ID'sidir. Her istekte hesap/oturum durumu kontrol edilir.
- Refresh cookie üretimde `__Host-pvc_refresh`, localhost dev'de `pvc_refresh`; HttpOnly, üretimde Secure, SameSite=Lax, Path=/, Domain yoktur. Refresh token JSON'da dönmez, veritabanında yalnız SHA-256 özeti bulunur. Tekrar kullanım ilgili oturumu iptal eder. Mutlak sınır 24 saattir; yenileme bunu uzatmaz.
- `GET /api/auth/csrf` token verir; bütün yazma istekleri `X-XSRF-TOKEN` taşır. Login/refresh/logout da korunur. `POST /api/refresh` tokenı yalnız çerezden alır. `POST /api/logout` kullanıcı adı almaz. `GET /api/auth/me`, `PUT /api/auth/password` ve `/api/admin/company-users` yeni uçlardır.
- Kullanıcı oluşturma: `POST /api/admin/company-users`, JSON `{username,password}`; durum: `PATCH /api/admin/company-users/{id}/status`, JSON `{enabled}`. Yeni hesap rolü istemci tarafından seçilemez.
- Eski `/register`, `/companyUser/**`, `/logout/{username}` uçları 410 döner. Firma sahipliği yazma DTO'larından çıkarılmıştır; `companyUserId` göndermek 400 üretir. Okuma DTO'larıyla yazma DTO'ları ayrıdır.
- Hata gövdesi `{status,code}`; beklenmeyen sunucu hatalarında ayrıca `requestId`. 400 girdi, 401 oturum, 403 rol/CSRF, 404 bulunmayan veya başka firmanın kaydı, 409 çakışma, 413 boyut, 415 PDF türü, 429 hız sınırı. 429 için Retry-After bulunur.
- Tek backend örneği için giriş sınırlayıcısı bellekte tutulur: hesapta 15 dakikada 5 başarısız giriş; IP'de 15 dakikada 30 deneme. Birden fazla backend'e geçmeden bu sayaçlar ortak bir depoya taşınmalıdır. Oturum/yenileme iptalleri PostgreSQL'de kalıcıdır.
- Parola değişimi bütün kullanıcı oturumlarını iptal eder. Çıkış yalnız mevcut oturumu, hesap kapatma bütün hesap oturumlarını iptal eder. Süresi biten oturum kayıtları bir günlük güvenlik payıyla temizlenir. Güncel Web Locks/BroadcastChannel destekleyen tarayıcı gerekir.
- PDF yüklemesi 25 MiB, multipart toplamı 26 MiB; JSON istekleri 1 MiB, çizim JSON'u 256 KiB / 32 derinlik / 1024 düğüm sınırındadır. PDF dosya yapısı ve aktif içerik kontrol edilir; indirmede SHA-256 bütünlüğü doğrulanır. Fiziksel silme transaction commit sonrasında yapılır.
- Eski çizimlerde eksik `profilTipi`, editörün mevcut `L_KASA` varsayımıyla uyumludur. `CAM` eski, türü belirtilmemiş dolgu olarak tanınır ve önceki fiyatlandırılmayan davranışı korunur; otomatik olarak tek/çift cama çevrilmez. Tanımlı eski cam adları dışında bilinmeyen tipler reddedilir. Çizim JSON'ları migration sırasında yeniden yazılmaz.

## Testler ve sürüm kontrolü

`mvn test` bağımsız doğrulama testlerini çalıştırır. PostgreSQL entegrasyon testleri için yeni, boş ve adında `security` veya `test` geçen ayrı bir veritabanı oluşturun; `TEST_DB_URL` ile `DB_*`, `JWT_SECRET` ve `SAVED_QUOTES_DIR` ayarlarını sağlayıp `mvn verify` çalıştırın. Testler verilere ekleme yapar; gerçek veritabanı URL'sini vermeyin. Test veritabanını her tam koşudan önce yeniden oluşturun. CI PostgreSQL 16 üzerinde bu koşulları zorunlu sağlar.

Frontend kontrolleri: `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm audit --audit-level=high`. ESLint artık TypeScript dosyalarını da kapsar. Güvenlik iş akışı iki firma, yönetici sınırları, CSRF/origin, token tekrar kullanımı/yarış, çıkış/hesap kapatma, negatif/sahte girdiler, PDF içeriği ve dosya boyutu senaryolarını kapsar. Görsel tasarım ve performans paketi bölme ayrı aşamadadır.

Java için `PvcApp` dizininde `mvn dependency:tree -DoutputType=json -DoutputFile=target/dependencies.json` ve `node ../tools/scan-java-dependencies.mjs target/dependencies.json target/security-advisories.json` çalıştırılır. PowerShell'de `-DoutputType=json` ve `-DoutputFile=target/dependencies.json` argümanlarını tek tırnak içine alın. Tarayıcı yalnız Maven paket adlarını/sürümlerini OSV'ye gönderir; kaynak kod veya sır göndermez. Bilinen runtime uyarısında ya da hizmete erişilemediğinde kontrol başarısız olur. Test/provided bağımlılıkları bu runtime taramasının dışında kalır.

HTTPS gateway ve sertifika edinimi gerçek DNS/üretim ortamında ayrıca doğrulanmalıdır. Docker imajlarının işletim sistemi paket taraması, bağımlılık güncellemeleri ve gizli bilgi taraması düzenli sürüm sürecinin parçasıdır; yerel API testleri bunların yerine geçmez.

Tarayıcı regresyonu için ayrı test backend'ini localhost:8080 üzerinde çalıştırın, frontend'de `npm run build` sonrası `E2E_ADMIN_USERNAME` / `E2E_ADMIN_PASSWORD` değişkenlerini bu geçici veritabanının yönetici bilgileriyle ayarlayıp `npm run test:security` çalıştırın. Bu test yeni firma hesapları, müşteri, iş, ölçü ve PDF oluşturur; gerçek veritabanına karşı çalıştırmayın. İlk parola değişikliği gerekiyorsa test hesabının parolasını değiştirir. Yerel koşu yüklü Chrome'u, CI indirilen Chromium'u kullanır. 5173 portu boş olmalıdır; test kendi üretim önizleme sunucusunu açar. CSP başlığı sunucu cevabından ayrıca doğrulanır; yerel güvenlik yazılımlarının tarayıcıya eklediği başlıklar uygulama politikasına eklenmez.
