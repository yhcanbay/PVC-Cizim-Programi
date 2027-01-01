# 08 - Jenkins pipeline ve yerel ortamlar

`main` dalına push yapılınca yerel Jenkins (`http://localhost:8081`) kökteki `Jenkinsfile` dosyasını çalıştırır. Bir aşama başarısız olursa sonrakiler çalışmaz ve asıl ortam eski sürümde kalır.

## Aşamalar

| Aşama | Ne yapar? |
|---|---|
| Checkout | Seçilen dalı alır, image etiketini belirler: commit'in ilk 7 karakteri + build numarası |
| Docker access | Jenkins'in Docker'a ulaştığını kontrol eder |
| Unit test | Veritabanı istemeyen testler |
| Integration test | `*IntegrationTests` sınıfları, geçici PostgreSQL ile (`docker-compose.integration.yml`, port 5483). JaCoCo raporu da burada oluşur |
| Image build | `pvc-backend` ve `pvc-frontend` image'larını derler |
| Test environment | `pvc-test` ortamını sıfırdan açar ve API'nin yanıt verdiğini kontrol eder. Build bitince ortam silinir |
| E2E test | `E2eTests` projesindeki Selenium testlerini `pvc-test` ortamına karşı çalıştırır |
| AI Agent test | JaCoCo raporunu OpsBridge'e gönderir. Kapsam hedefin altındaysa OpsBridge eksik testleri yazdırır |
| Security scan | Trivy ile kütüphaneleri ve iki image'ı, Gitleaks ile Git geçmişini tarar. Yalnız `main` build'inde çalışır |
| Deploy | **Aynı** image'larla `pvc-local` ortamını günceller. Kapsam hedefin altındaysa veya tarama durdurursa atlanır |
| Verify | Yayındaki arayüzü ve API'yi kontrol eder |

JaCoCo raporu build'in **Artifacts** bölümünde saklanır, satır kapsamı build açıklamasında yazar. Hedef `Jenkinsfile` içindeki `COVERAGE_TARGET` değeridir (%85). Hedefin altında kalan `main` build'i sarı biter ve yayın yapmaz.

`BRANCH=ai-tests` ile başlatılan build yalnız test aşamalarını çalıştırır, sonucu OpsBridge'e gönderir, image derlemez ve yayın yapmaz. Bu build'i OpsBridge başlatır. Testler geçer ve kapsam artarsa OpsBridge onları `main` dalına birleştirir, bu da yeni bir `main` build'i başlatır.

Build başarısız olursa OpsBridge'e JaCoCo raporu yerine Maven çıktısının sonu gider. OpsBridge kapalıysa yalnız `AI Agent test` aşaması sarı görünür. Rapor için Jenkins'te `opsbridge-report-key` kimliği (Secret text) gerekir.

## Güvenlik taraması

| Sonuç | Ne olur? |
|---|---|
| Git geçmişinde sır | Build kırmızı biter, deploy edilmez |
| Düzeltilmiş sürümü olan `CRITICAL` açık | Build kırmızı biter, deploy edilmez |
| Tarama çalışmadı | Build kırmızı biter, deploy edilmez |
| Düzeltilmiş sürümü olan `HIGH` açık | Yalnız `Security scan` aşaması sarı olur, deploy devam eder |
| Henüz düzeltmesi olmayan açık | Raporda görünür, build'i etkilemez |

Raporlar build'in **Artifacts** bölümünde, `security-reports` klasöründedir: `source.json` (`pom.xml` ve `package-lock.json` kütüphaneleri), `backend.json` ve `frontend.json` (image'ların işletim sistemi paketleri), `gitleaks.json`. Gitleaks bulduğu sırrın kendisini rapora yazmaz.

Bilinen ve artık kullanılmayan kayıtlar kökteki `.gitleaksignore` dosyasında gerekçesiyle durur. Her satır tek bir commit'teki tek bir kaydı gizler, yeni bir sır yine build'i durdurur.

Trivy kütüphanelerin `.pom` dosyalarını Maven Central'dan istemez, Jenkins'in Maven klasöründeki kopyalarını okur. Hepsini tek tek istediğinde Maven Central isteği engelliyor (HTTP 429).

Araçlar Docker image'ı olarak çalışır, ayrıca kurulmaz. Sürümler `Jenkinsfile` içinde digest ile sabittir. Mart 2026'da zararlı Trivy sürümleri yayımlandığı için `latest` kullanmayın, sürümü yükseltmeden önce [Trivy'nin duyurularına](https://github.com/aquasecurity/trivy/security/advisories) bakın.

## Ortamlar

İki ortam da `docker-compose.local.yml` dosyasını kullanır. Kökteki `docker-compose.yml` HTTPS'li gerçek yayın içindir ve pipeline ona dokunmaz.

| | `pvc-test` | `pvc-local` |
|---|---|---|
| Adres | `http://localhost:5183` | `http://localhost:5190` |
| Veri | Her build'de silinir | Kalıcı |
| Ayarlar | Build sırasında rastgele üretilir | Jenkins'teki `pvc-local-env` kimliği |

Adres tarayıcıda tam olarak bu biçimde yazılmalıdır. `127.0.0.1:5190` ile açılırsa giriş isteği 403 ile reddedilir.

## İlk kurulum

### 1. Ayar dosyası

Jenkins'te **Manage Jenkins → Credentials → System → Global → Add Credentials**:

- Kind: **Secret file**
- File: `.local-dev/pvc-local.env` (Git'e eklenmez)
- ID: `pvc-local-env`

Dosyada şu alanlar bulunur: `WEB_PORT=5190`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_PASSWORD`. İlk girişte admin hesabı `INITIAL_ADMIN_PASSWORD` ile açılır ve parola değiştirilir. PostgreSQL parolası veritabanı ilk oluşurken belirlenir, sonradan yalnız dosyada değiştirmek girişi bozar.

### 2. Jenkins job'ı

**New Item → Pipeline**, ad: `pvc-cicd`. Ardından:

- **Pipeline → Definition:** Pipeline script from SCM
- **SCM:** Git, **Repository URL:** `https://github.com/yhcanbay/PVC-Cizim-Programi.git`. Eski `React_Ders` adresini yazmayın: Jenkins webhook'u depo adına göre eşleştirir ve push build başlatmaz.
- **Branch Specifier:** `*/main`
- **Script Path:** `Jenkinsfile`
- **Lightweight checkout:** işareti **kaldır**. İşaretli kalırsa Jenkins `main` dalının son derlenen commit'ini kaydetmez ve push build başlatmaz.

Kaydedip bir kez **Build Now** ile başlatın. Webhook tetikleyicisi ve `BRANCH` parametresi ilk build'den sonra job'a eklenir.

### 3. Webhook

Jenkins bilgisayarda çalıştığı için GitHub ona ngrok üzerinden ulaşır:

```powershell
ngrok http 8081 --traffic-policy-file deploy/ngrok-webhook.yml
```

Ayar dosyası yalnız `/github-webhook/` adresini geçirir. Bu dosya olmadan Jenkins'in giriş sayfası da internete açılır.

GitHub'da **PVC-Cizim-Programi → Settings → Webhooks → Add webhook**:

- **Payload URL:** `https://<ngrok adresi>/github-webhook/` (sondaki `/` gerekli)
- **Content type:** `application/json`
- **Events:** Just the push event

ngrok açılınca adresi `Forwarding` satırında yazar. Bu adres GitHub'daki **Payload URL** ile farklıysa webhook'u güncelleyin.

ngrok kapalıyken yapılan push build başlatmaz. ngrok açıldıktan sonra GitHub'ın webhook sayfasındaki **Recent Deliveries → Redeliver** ile istek yeniden gönderilebilir.

## Tarayıcı testleri (Selenium)

`E2eTests/` ayrı bir Maven projesidir. Çalışan uygulamayı Chrome ile kullanır, bu yüzden backend testleri tarayıcı açmaz. Pipeline'da `E2E test` aşaması çalıştırır, bir test kalırsa deploy yapılmaz.

| Sınıf | Senaryo |
|---|---|
| `LoginTests` | Yeni hesap ilk girişte parolasını değiştirir ve girer. Yanlış parola reddedilir |
| `CustomerTests` | Eklenen müşteri listede görünür, sayfa yenilenince kaybolmaz |
| `QuoteTests` | Müşteri, iş, çizim, adet ve teklif. Satırlar, toplam ve KDV elle hesaplanmış tutarlarla karşılaştırılır, teklif kaydedilir |

`BrowserTest` tarayıcıyı açar ve ortak adımları tutar. `TestAccounts` her test için yönetici API'siyle yeni bir firma hesabı açar, çünkü uygulamada bunun ekranı yok.

Chrome ve JDK 21 gerekir. ChromeDriver'ı Selenium kendisi indirir. Çalışan bir `pvc-test` ortamına karşı, kök klasörde:

```powershell
PvcApp/mvnw.cmd -f E2eTests/pom.xml test
```

| Ortam değişkeni | Varsayılan |
|---|---|
| `E2E_BASE_URL` | `http://localhost:5183` |
| `E2E_ADMIN_USERNAME`, `E2E_ADMIN_PASSWORD` | `pvc-test` ortamının yöneticisi |
| `E2E_HEADLESS` | `false` verilirse Chrome penceresi görünür |

- Test kalırsa o anki ekran `E2eTests/target/screenshots` klasörüne kaydedilir. Jenkins'te build'in **Artifacts** bölümündedir.
- Testler yöneticinin parolasını değiştirir ve hesap açar. **`pvc-local` ortamına karşı çalıştırmayın.**
- Uygulama 15 dakikada 30 girişe izin verir. Bütün testler 10 giriş yapar, bu sürede dördüncü çalıştırma reddedilir.

## Bütün testleri ve kapsamı elle çalıştırma

JDK 21 gerekir. Kök klasörde, PowerShell ile:

```powershell
docker compose -p pvc-integration -f docker-compose.integration.yml up -d --wait
$env:TEST_DB_URL = 'jdbc:postgresql://localhost:5483/pvc_security_test'
$env:DB_URL = $env:TEST_DB_URL
$env:DB_USERNAME = 'pvc_test'
$env:DB_PASSWORD = 'DisposableCiDatabase123!'
$env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:SAVED_QUOTES_DIR = "$PWD\PvcApp\target\test-quotes"
$env:PUBLIC_APP_ORIGIN = 'http://127.0.0.1:5173'
cd PvcApp; ./mvnw.cmd clean verify; cd ..
docker compose -p pvc-integration -f docker-compose.integration.yml down -v
```

`down -v` verileri siler. `pvc-local` için kullanmayın.
