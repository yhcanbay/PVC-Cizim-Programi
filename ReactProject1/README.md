# ReactProject1

PVC Yönetim Sistemi'nin React + Vite + TypeScript arayüzü.

```powershell
npm ci
npm run dev
```

Uygulama `http://127.0.0.1:5173` adresinde açılır ve `/api` isteklerini `localhost:8080` üzerindeki backend'e iletir. Backend yalnızca bu adresten gelen istekleri kabul ettiği için `http://localhost:5173` buraya yönlendirilir.

Değişiklikten sonra çalıştırılacak kontroller:

```powershell
npm run typecheck
npm run lint
npm run test:ui
npm run build
```

Sayfalar, bileşenler ve oturum yapısı [03 - Frontend](../Belgeler/03-frontend-reactproject1.md) belgesinde anlatılır.
