import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const initial = 'BrowserCompanyInitial123!';
const changed = 'BrowserCompanyChanged123!';
const origin = 'http://127.0.0.1:5173';
async function write(context: BrowserContext, path: string, token: string | undefined, data: unknown, method = 'POST') {
    const csrf = await (await context.request.get('/api/auth/csrf')).json() as { token: string };
    return context.request.fetch(`/api${path}`, { method, data, headers: { Origin: origin, 'X-XSRF-TOKEN': csrf.token, ...(token ? { Authorization: token } : {}) } });
}
async function login(page: Page, name: string, password: string) {
    await expect(page.getByRole('heading', { name: 'Giriş Yap' })).toBeVisible();
    await page.getByLabel('Kullanıcı Adı:').fill(name);
    await page.getByLabel('Şifre:').fill(password);
    await page.getByRole('button', { name: 'Giriş', exact: true }).click();
}
async function change(page: Page, oldPassword: string) {
    await expect(page.getByRole('heading', { name: 'Parolanızı değiştirin' })).toBeVisible();
    await page.getByLabel('Mevcut parola', { exact: true }).fill(oldPassword);
    await page.getByLabel('Yeni parola', { exact: true }).fill(changed);
    await page.getByLabel('Yeni parola tekrar', { exact: true }).fill(changed);
    await page.getByRole('button', { name: 'Parolayı değiştir', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Giriş Yap' })).toBeVisible();
}

test('firma izolasyonu, zorunlu parola, yenileme, sekmeler ve CSP altında PDF', async ({ browser }) => {
    const admin = await browser.newContext({ baseURL: origin });
    const adminName = process.env.E2E_ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.E2E_ADMIN_PASSWORD;
    if (!adminPassword) throw new Error('E2E_ADMIN_PASSWORD must identify an administrator in a disposable test database.');
    let response = await write(admin, '/authenticate', undefined, { username: adminName, password: adminPassword });
    expect(response.status()).toBe(200);
    let administrator = await response.json() as { accessToken: string; mustChangePassword: boolean };
    if (administrator.mustChangePassword) {
        expect((await write(admin, '/auth/password', `Bearer ${administrator.accessToken}`, { currentPassword: adminPassword, newPassword: changed }, 'PUT')).status()).toBe(204);
        response = await write(admin, '/authenticate', undefined, { username: adminName, password: changed });
        administrator = await response.json() as typeof administrator;
    }
    const suffix = randomUUID().slice(0, 8);
    const aName = `browser_a_${suffix}`, bName = `browser_b_${suffix}`;
    for (const username of [aName, bName]) expect((await write(admin, '/admin/company-users', `Bearer ${administrator.accessToken}`, { username, password: initial })).status()).toBe(201);

    const context = await browser.newContext({ baseURL: origin });
    const page = await context.newPage();
    const unexpected: string[] = [];
    page.on('pageerror', error => unexpected.push(error.name));
    page.on('dialog', dialog => { void dialog.accept(); });
    let authorization = '', refreshes = 0;
    page.on('request', request => {
        if (request.url().endsWith('/api/customer/getAll')) authorization = request.headers().authorization || '';
        if (request.url().endsWith('/api/refresh')) refreshes++;
    });
    await page.goto('/');
    const caddy = readFileSync(new URL('../../deploy/Caddyfile', import.meta.url), 'utf8');
    // Check the server's header directly; browser security products can rewrite navigation headers.
    const emitted = await admin.request.get('/');
    expect(emitted.headers()['content-security-policy']).toBe(caddy.match(/Content-Security-Policy\s+"([^"]+)"/)?.[1]);
    await login(page, aName, initial);
    await change(page, initial);
    await login(page, aName, changed);
    await expect(page.getByRole('button', { name: '+ Yeni Müşteri', exact: true })).toBeVisible();
    await page.getByRole('button', { name: '+ Yeni Müşteri', exact: true }).click();
    const marker = `Firma A ${suffix}`;
    await page.getByPlaceholder('Müşteri adı', { exact: true }).fill(marker);
    await page.getByPlaceholder('Müşteri soyadı', { exact: true }).fill('Private');
    await page.getByPlaceholder('05XX XXX XX XX', { exact: true }).fill('0000000000');
    const customerSaved = page.waitForResponse(r => r.url().endsWith('/api/customer/save') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    const customer = await (await customerSaved).json() as { customerId: number };
    await expect(page.getByText(`${marker} Private`, { exact: true })).toBeVisible();
    const beforeReload = refreshes;
    await page.reload();
    await expect(page.getByText(`${marker} Private`, { exact: true })).toBeVisible();
    expect(refreshes).toBeGreaterThan(beforeReload);
    expect(await page.evaluate(() => ['accessToken', 'refreshToken', 'username', 'user'].some(key => localStorage.getItem(key) !== null || sessionStorage.getItem(key) !== null))).toBe(false);
    expect((await context.cookies()).find(cookie => cookie.name === 'pvc_refresh')?.httpOnly).toBe(true);
    const otherTab = await context.newPage();
    await otherTab.goto('/');
    await expect(otherTab.getByText(`${marker} Private`, { exact: true })).toBeVisible();

    const jobResponse = await write(context, '/job/save', authorization, { customerId: customer.customerId, jobName: `Browser Job ${suffix}` });
    expect(jobResponse.status()).toBe(200);
    const job = await jobResponse.json() as { jobId: number };
    const drawing = { id: 'frame', tip: 'KASA', genislik: 1000, yukseklik: 1000, profilSerisi: 'WINAS_60', profilTipi: 'L_KASA', profilRengi: 'BEYAZ', icerik: { id: 'fill', tip: 'DOLGU', genislik: 1000, yukseklik: 1000, dolguTipi: 'TEK_CAM' } };
    expect((await write(context, '/measure/save', authorization, { jobId: job.jobId, quantity: 1, en: 1000, boy: 1000, drawingData: JSON.stringify(drawing) })).status()).toBe(200);
    await page.goto(`/job/${job.jobId}`);
    await page.getByRole('button', { name: 'Fiyat Hazırla', exact: false }).click();
    await page.getByRole('button', { name: 'Devam Et', exact: true }).click();
    const quoteSaved = page.waitForResponse(r => r.url().endsWith('/api/saved-quote/save') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Bu Teklifi Kaydet', exact: false }).click();
    const saved = await quoteSaved;
    expect(saved.status()).toBe(200);
    const quote = await saved.json() as { savedQuoteId: number };
    const pdf = await context.request.get(`/api/saved-quote/download/${quote.savedQuoteId}`, { headers: { Authorization: authorization } });
    expect(pdf.status()).toBe(200);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');

    await otherTab.getByTitle('Ayarlar', { exact: true }).click();
    await otherTab.getByRole('button', { name: 'Çıkış', exact: false }).click();
    await expect(otherTab.getByRole('heading', { name: 'Giriş Yap' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Giriş Yap' })).toBeVisible();
    expect((await context.request.get('/api/customer/getAll', { headers: { Authorization: authorization } })).status()).toBe(401);

    const bContext = await browser.newContext({ baseURL: origin });
    const bPage = await bContext.newPage();
    let bAuthorization = '';
    bPage.on('request', request => { if (request.url().endsWith('/api/customer/getAll')) bAuthorization = request.headers().authorization || ''; });
    await bPage.goto('/');await login(bPage, bName, initial);await change(bPage, initial);await login(bPage, bName, changed);
    await expect(bPage.getByRole('button', { name: '+ Yeni Müşteri', exact: true })).toBeVisible();
    await expect(bPage.getByText(`${marker} Private`, { exact: true })).toHaveCount(0);
    await expect.poll(() => bAuthorization.length).toBeGreaterThan(0);
    expect((await bContext.request.get(`/api/customer/getById/${customer.customerId}`, { headers: { Authorization: bAuthorization } })).status()).toBe(404);
    expect((await bContext.request.get(`/api/saved-quote/download/${quote.savedQuoteId}`, { headers: { Authorization: bAuthorization } })).status()).toBe(404);
    expect(unexpected).toEqual([]);
    await Promise.all([admin.close(), context.close(), bContext.close()]);
});
