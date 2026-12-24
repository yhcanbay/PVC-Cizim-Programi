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
| Deploy | **Aynı** image'larla `pvc-local` ortamını günceller |
| Verify | Yayındaki arayüzü ve API'yi kontrol eder |

JaCoCo raporu build'in **Artifacts** bölümünde saklanır, satır kapsamı build açıklamasında yazar. Hedef `Jenkinsfile` içindeki `COVERAGE_TARGET` değeridir (%85). Hedefin altında kalmak şimdilik build'i durdurmaz.

`BRANCH=ai-tests` ile başlatılan build yalnız test aşamalarını çalıştırır, image derlemez ve yayın yapmaz.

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
