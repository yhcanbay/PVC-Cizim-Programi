VC Yönetim Sistemi — İlk Build'den Şirket Ağında Çalışan Sisteme
Bu rehber, projenin mevcut haliyle (hiç build alınmamış durumda) sıfırdan şirket bilgisayarında Docker ile otomatik çalışan bir sisteme dönüşene kadar izlenecek yolu anlatır. Dokümanlarını inceledim; aşağıda projenin şu anki haliyle deploy'u zorlaştıracak 4 spesifik nokta var — bunları çözmeden Docker'a geçmenin bir anlamı yok, o yüzden önce onlarla başlıyoruz.

Bölüm 0 — Projende Deploy'u Engelleyecek 4 Nokta
05-is-mantigi-ve-api.md dosyanda zaten "Bilinen Kısıtlamalar" olarak listelemişsin, aynen doğru tespit etmişsin:

#	Sorun	Şu anki hali	Neden sorun
1	CORS	Sadece localhost:5173, 127.0.0.1:5173, localhost:3000	Şirket ağındaki başka bir bilgisayardan 192.168.1.x ile geldiğinde backend reddedecek
2	JWT Secret	application.properties içinde hardcoded	Prod'da environment variable'a taşınmalı
3	Axios baseURL	Frontend'de http://localhost:8080 hardcoded	Başka bir bilgisayardan açan kullanıcı için localhost kendi bilgisayarı demek, backend'e hiç ulaşamaz
4	PDF yolu	pvc-app-data/saved-quotes göreli yol	Docker container yeniden oluşturulursa (rebuild) PDF'ler silinir, kalıcı volume gerekir
Bunlara ek olarak fark ettiğim, dokümanlarında geçmeyen bir 5. nokta var: Spring Boot'ta multipart dosya yükleme varsayılan limiti 1 MB'dır. SavedQuoteServiceImpl PDF'leri multipart ile yüklüyor; çizim eklenmiş bir teklif PDF'i kolayca 1 MB'ı geçebilir. Bunu da şimdi ekleyeceğiz, yoksa "teklif kaydet" butonu üretimde aniden 500 hatası verir ve sebebini bulmak saatler alır.

Şimdi bunları tek tek, en baştan çözelim.

Bölüm 1 — Backend'i Prod'a Hazırlama (Kod Değişikliği)
1.1 — Prod profili oluştur
PvcApp/src/main/resources/application.properties dosyasını değiştirme, olduğu gibi bırak (local geliştirmede işine yarıyor). Bunun yanına yeni bir dosya oluştur:

PvcApp/src/main/resources/application-prod.properties

# Veritabanı - Docker Compose içindeki servis adı "db" olacak (Bölüm 4'te göreceksin)
spring.datasource.url=jdbc:postgresql://db:5432/pvc_app
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false

spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.maximum-pool-size=20

jwt.secret=${JWT_SECRET}
jwt.expiration=900000
jwt.refresh.expiration=86400000

app.saved-quotes-dir=/app/pvc-app-data/saved-quotes

# 1 MB varsayilanini asip, PDF + gomulu cizimler icin yer aciyoruz
spring.servlet.multipart.max-file-size=25MB
spring.servlet.multipart.max-request-size=25MB
${DB_USERNAME} gibi ifadeler Spring'in ortam değişkeninden okuma sözdizimidir — değerleri koda yazmıyoruz, Docker Compose çalıştırırken enjekte edecek (Bölüm 4).

1.2 — CORS'u genişlet
WebConfig.java içinde şu an muhtemelen şöyle bir liste var:

.allowedOrigins("http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000")
Senin mimarinde (Bölüm 3'te göreceğin gibi) frontend'i nginx üzerinden aynı origin'den (/api proxy ile) servis edeceğiz — bu sayede CORS sorunu büyük ölçüde ortadan kalkıyor, çünkü tarayıcı için istek hep aynı adrese gidiyormuş gibi görünecek. Yine de ekstra güvenlik payı için CORS'u tamamen kaldırmak yerine ortam değişkeninden okunacak şekilde bırakmak iyi bir pratik:

@Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
private String allowedOrigins;

// registry.addMapping("/**").allowedOrigins(allowedOrigins.split(","))...
application-prod.properties'e de ekle:

app.cors.allowed-origins=http://localhost,http://SIRKET_BILGISAYARI_IP
(IP'yi Bölüm 6'da öğreneceğiz, şimdilik placeholder bırak.)

Bölüm 2 — Frontend'i Prod'a Hazırlama (Kod Değişikliği)
Bu en kritik adım — çünkü Vite ile React build aldığında, kod tarayıcıda çalışan saf JavaScript/HTML/CSS dosyalarına dönüşür. Yani npm run build anında services/api.ts içindeki baseURL değeri dosyaların içine gömülür. Sonradan değiştiremezsin, yeniden build almak gerekir. Bu yüzden build almadan önce bunu doğru kurgulamalısın.

2.1 — api.ts'i relative path'e çevir
ReactProject1/src/services/api.ts içinde şu an muhtemelen:

const api = axios.create({
  baseURL: "http://localhost:8080",
  ...
});
Bunu şöyle değiştir:

const api = axios.create({
  baseURL: "/api",
  ...
});
Artık frontend, backend'in nerede çalıştığını bilmek zorunda değil — "kendi bulunduğun adresin /api altına git" diyor. nginx bu isteği arkadaki backend container'ına yönlendirecek (Bölüm 3.3). Bu, senin LAN üzerinde IP'nin ne olduğuyla hiç uğraşmamanı sağlayan asıl numara.

2.2 — Diğer hardcoded adresleri tara
SavedQuoteService.download() gibi yerlerde de http://localhost:8080 geçip geçmediğini kontrol et:

# ReactProject1 klasöründe çalıştır
grep -rn "localhost:8080" src/
Ne çıkarsa hepsini /api ile başlayacak şekilde düzelt.

Bölüm 3 — Docker Dosyalarını Yazma
Şimdi proje kök yapına göre (React_Ders/ altında PvcApp/ ve ReactProject1/ kardeş klasörler) dosyaları yerleştiriyoruz.

3.1 — Backend Dockerfile
PvcApp/Dockerfile

# --- Build asamasi ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# --- Calistirma asamasi ---
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /build/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
Bunu "multi-stage build" denir: ilk aşama Maven ile derler, ikinci aşama sadece çalıştırılabilir jar'ı alır. Böylece final image içinde Maven, kaynak kod vs. taşınmaz, image küçük kalır. Kendi bilgisayarında mvnw kullanıyorsun ama Docker image'i içinde Maven'i doğrudan indirtiyoruz — bu normal, container kendi izole ortamında build alıyor, senin local Maven kurulumunla ilgisi yok.

3.2 — Frontend Dockerfile
ReactProject1/Dockerfile

# --- Build asamasi ---
FROM node:20 AS build
WORKDIR /build
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# --- Servis asamasi ---
FROM nginx:alpine
COPY --from=build /build/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
Not: Vite projelerinde build çıktısı genelde dist/ klasörüdür (CRA'da build/ olurdu, Vite'ta farklı). vite.config.js'de build.outDir özelleştirilmemişse dist doğrudur.

3.3 — nginx.conf (frontend + API proxy + SPA routing)
ReactProject1/nginx.conf

server {
    listen 80;

    # PDF yukleme icin (multipart) buyuk body limiti
    client_max_body_size 25M;

    # React Router SPA fallback: /customer/5 gibi bir path'e
    # direkt girilirse index.html donsun, React Router devralsin
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # Frontend'den /api/... giden her istek backend container'ina gider
    location /api/ {
        proxy_pass http://backend:8080/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
Dikkat: 05-is-mantigi-ve-api.md'deki endpoint tablosunda /authenticate, /register, /customer/getAll gibi yollar /api prefix'i olmadan tanımlı görünüyor. Frontend artık /api/customer/getAll çağıracağı için, bu proxy /api/ kısmını backend'e giderken siler (proxy_pass sonundaki / bunu yapar): /api/customer/getAll → backend'e /customer/getAll olarak ulaşır. Yani backend kodunda hiçbir endpoint değişikliği yapmana gerek yok, sadece nginx bu çeviriyi yapıyor.

3.4 — .dockerignore ekle (build'i hızlandırır)
PvcApp/.dockerignore

target/
.git/
pvc-app-data/
ReactProject1/.dockerignore

node_modules/
dist/
.git/
Bölüm 4 — docker-compose.yml
Bunu proje kök dizinine koy (React_Ders/ altına, PvcApp ve ReactProject1 ile aynı seviyeye):

React_Ders/docker-compose.yml

version: "3.8"

services:
  db:
    image: postgres:16
    restart: unless-stopped
    environment:
      - POSTGRES_DB=pvc_app
      - POSTGRES_USER=${DB_USERNAME}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - dbdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME} -d pvc_app"]
      interval: 5s
      timeout: 5s
      retries: 10

  backend:
    build: ./PvcApp
    restart: unless-stopped
    environment:
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - JWT_SECRET=${JWT_SECRET}
    volumes:
      - pvc-quotes:/app/pvc-app-data/saved-quotes
    depends_on:
      db:
        condition: service_healthy

  frontend:
    build: ./ReactProject1
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  dbdata:
  pvc-quotes:
Neden pvc-quotes volume'u ayrı tanımladık? Çünkü PDF'ler container içinde tutulursa, docker compose up --build ile image'i her yeniden oluşturduğunda (örneğin kod güncellediğinde) o container silinip yeniden kurulur ve içindeki her şey (kaydedilmiş teklifler dahil) kaybolur. Volume bunu container'ın dışında, Docker'ın kendi disk alanında kalıcı tutar.

4.1 — .env dosyası (şifreler burada, koda değil)
React_Ders/.env

DB_USERNAME=postgres
DB_PASSWORD=guclu-bir-sifre-buraya
JWT_SECRET=uzun-rastgele-bir-anahtar-buraya-en-az-32-karakter
docker-compose.yml aynı dizindeyse .env dosyasını otomatik okur, ekstra bir şey yapmana gerek yok. Bu dosyayı git'e commitleme — .gitignore'a .env ekle.

4.2 — İlk kurulumda fiyat verisini yükleme
database_migration_color_prices.sql dosyasını ilk docker compose up sonrası bir kereliğine çalıştırman lazım (backend ddl-auto=update ile tabloları oluşturduktan sonra):

docker compose exec -T db psql -U postgres -d pvc_app < database_migration_color_prices.sql
Bunu her deploy'da değil, sadece veritabanı ilk oluştuğunda bir kere çalıştırırsın.

Bölüm 5 — İlk Build: Adım Adım Ne Yapacaksın
Şimdiye kadarki her şey kod/config hazırlığıydı. Şimdi gerçekten build alıyoruz. Kendi geliştirme makinende (Docker kurulu olmalı) şu sırayla ilerle:

Adım 1 — Backend'in yalın halde derlendiğinden emin ol
cd PvcApp
.\mvnw.cmd clean package -DskipTests
Bu, Dockerfile'a hiç dokunmadan sadece Maven'in derleme hatası verip vermediğini görmek için. target/ altında bir .jar dosyası oluşmalı. Hata alırsan önce onu çöz, Docker'a hiç geçme.

Adım 2 — Frontend'in yalın halde build alındığından emin ol
cd ReactProject1
npm install
npm run build
dist/ klasörü oluşmalı. Not: package.json'daki build script'i muhtemelen tsc && vite build şeklindedir (TypeScript projelerinde standarttır). 05-is-mantigi-ve-api.md'de "ts_errors.log bazı TypeScript hatalarının yoksayıldığını gösterir" diye bir not var — eğer npm run build TypeScript hatalarından dolayı durur ve hiç dosya üretmezse, geçici çözüm olarak package.json'da build script'ini vite build olarak (tsc kontrolünü atlayarak) değiştirebilirsin; ama bu bir "band-aid" çözümdür, asıl doğrusu o TS hatalarını gerçekten düzeltmektir.

Adım 3 — Docker image'lerini tek tek build et (compose olmadan, hata ayıklamak kolay olsun diye)
docker build -t pvc-backend ./PvcApp
docker build -t pvc-frontend ./ReactProject1
İkisi de hatasız bitmeli. Burada hata alırsan, Dockerfile'daki COPY yollarının gerçek klasör yapınla eştiştiğinden emin ol.

Adım 4 — docker-compose ile hepsini birlikte kaldır
docker compose up --build
(-d eklemeden, terminalde logları canlı izleyerek ilk denemeyi yap — hata olursa hemen görürsün.)

Adım 5 — Test et
Tarayıcıda http://localhost aç → login sayfasını görmelisin.
/register ile bir kullanıcı oluştur (Postman/curl ile, çünkü register ekranı yoksa):
curl -X POST http://localhost/api/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"test\",\"password\":\"test1234\"}"
O kullanıcıyla giriş yap, bir müşteri/iş/ölçü oluştur, çizim yap, teklif hesapla, PDF kaydet — tüm akışı uçtan uca dene.
Fiyat listesi boşsa Bölüm 4.2'deki SQL'i çalıştırmayı unutma.
Her şey çalışıyorsa Ctrl+C ile durdur, docker compose up -d --build ile arka planda kaldır.

Bölüm 6 — Şirket Bilgisayarına Taşıma
6.1 — Docker kurulumu
Şirket bilgisayarında Docker Desktop (Windows) veya Docker Engine (Linux) kurulu olmalı. Eğer bu makine sürekli açık kalacak, kimsenin sürekli login olmayacağı bir makine ise, Linux + Docker Engine kurmanı öneririm — Windows'ta Docker Desktop bir kullanıcı oturumu açılmasını bekleyebiliyor, bu da "makine açılınca otomatik ayağa kalksın" hedefini zorlaştırır.

6.2 — Projeyi makineye götürme
İki seçeneğin var:

Git ile: Projeyi bir repoya (GitHub, GitLab, ya da şirket içi bir git sunucusu) push edip, şirket makinesinde git clone yap. Güncelleme gerektiğinde git pull && docker compose up -d --build yeterli olur.
Dosya kopyalama: USB/ağ paylaşımı ile PvcApp/, ReactProject1/, docker-compose.yml, .env, database_migration_color_prices.sql klasör/dosyalarını kopyala. Güncelleme her seferinde manuel kopyalama gerektirir — git'i öneririm.
.env dosyasını git'e eklemediysen (doğrusu bu), şirket makinesinde elle oluşturman gerekecek.

6.3 — Statik IP ve firewall
Şirket makinesinin local IP'sini sabitle (router'da DHCP reservation, ya da Windows'ta manuel statik IP ataması).
Windows Firewall → Inbound Rules → 80 portuna izin ver (New Rule → Port → TCP 80 → Allow).
Ağdaki başka bir bilgisayardan http://<o-makinenin-ip'si> ile test et.
6.4 — Boot'ta otomatik başlatma
Linux (önerilen, daha stabil):

sudo systemctl enable docker
restart: unless-stopped zaten compose dosyanda var, Docker açılınca container'lar da otomatik ayağa kalkar. Ekstra olarak makine ilk kurulumda docker compose up -d bir kere manuel çalıştırılmalı; sonrasında hem Docker hem container'lar reboot'ta kendiliğinden gelir.

Windows + Docker Desktop: Docker Desktop → Settings → General → "Start Docker Desktop when you log in" aktif et. Otomatik login açık değilse (yani makine güç kesintisinden sonra kimse fiziksel olarak login olmadan) bu tetiklenmez — bu yüzden kritikse Linux'u ciddi ciddi düşün, ya da Windows'ta otomatik login ayarlayıp Task Scheduler ile "At startup" tetikleyicili bir .bat dosyası (docker compose up -d çalıştıran) ekle.

Bölüm 7 — Bakım ve Güncelleme Akışı
İlerde koda bir değişiklik yapıp güncellemek istediğinde:

git pull                        # ya da dosyaları elle güncelle
docker compose up -d --build    # sadece degisen imajlar yeniden build olur
Veritabanı ve PDF'ler volume'da olduğu için bu işlem veri kaybetmez.

Logları izlemek için:

docker compose logs -f backend
docker compose logs -f frontend
Her şeyi durdurmak için:

docker compose down          # container'lari durdurur, volume'lari korur
docker compose down -v       # DIKKAT: volume'lari da siler (veri kaybi!)
Son Kontrol Listesi
 application-prod.properties oluşturuldu, şifreler env variable'dan okunuyor
 spring.servlet.multipart.max-file-size ayarlandı (PDF upload limiti)
 Frontend api.ts içinde baseURL: "/api" (hardcoded localhost yok)
 grep -rn "localhost:8080" src/ temiz sonuç veriyor
 PvcApp/Dockerfile, ReactProject1/Dockerfile, nginx.conf hazır
 docker-compose.yml + .env hazır, .env git'e eklenmedi
 pvc-app-data (PDF'ler) ve Postgres verisi volume olarak tanımlı
 Lokal makinede docker compose up --build ile uçtan uca test edildi
 Şirket makinesine Docker kuruldu, statik IP verildi, firewall açıldı
 docker compose up -d ile ayağa kaldırıldı, restart: unless-stopped aktif
 Fiyat listesi SQL'i bir kereliğine yüklendi
 Makine yeniden başlatılarak sistemin gerçekten otomatik ayağa kalktığı test edildi
Bu listenin sonuna geldiğinde: şirket bilgisayarı açılır açılmaz Postgres, Spring Boot backend ve React frontend otomatik ayağa kalkar; ağdaki herkes tarayıcıdan http://<makine-ip> ile projeye erişir, hiçbir domain veya manuel müdahale gerekmez.