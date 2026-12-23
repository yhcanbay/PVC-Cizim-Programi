import { test, expect, type Page } from '@playwright/test';
import { mockApi } from './mockApi';

/** Answers one address; later calls win over the shared mock. */
const answer = (page: Page, path: string, body: unknown, status = 200) =>
    page.route(`**/api${path}`, route => route.fulfill({ status, json: body }));

const customer = (customerId: number, firstName: string) => ({ customerId, firstName, lastName: 'Örnek', phoneNumber: '0532 000 00 00' });
const job = { jobId: 5, jobName: 'Mutfak', jobAddress: 'Adres', stateName: 'TEKLIF_VERILDI', customerId: 1 };

test('arama sonucu geç gelirse yeni aramanın yerine geçmez', async ({ page }) => {
    await mockApi(page);
    await answer(page, '/customer/getAll', [customer(1, 'Ayşe'), customer(2, 'Mehmet')]);
    let releaseSlow = () => {};
    const slow = new Promise<void>(resolve => { releaseSlow = resolve; });
    let slowAsked = false;
    await page.route('**/api/customer/getByFirstName/*', async route => {
        slowAsked = true;
        await slow;
        await route.fulfill({ json: [customer(2, 'Mehmet')] });
    });

    await page.goto('/');
    await expect(page.getByRole('link', { name: /Ayşe Örnek/ })).toBeVisible();
    const search = page.getByPlaceholder('İsim veya telefon ile ara...');
    await search.fill('Meh');
    await expect.poll(() => slowAsked).toBe(true);
    await search.fill('');
    const late = page.waitForResponse('**/api/customer/getByFirstName/*');
    await expect(page.getByRole('link')).toHaveCount(2);
    releaseSlow();
    await late;
    await page.waitForTimeout(100);
    await expect(page.getByRole('link')).toHaveCount(2);
});

test('müşteri eklenince liste yenilenir, hata olursa pencere açık kalır', async ({ page }) => {
    await mockApi(page);
    const customers = [customer(1, 'Ayşe')];
    let fail = true;
    await page.route('**/api/customer/getAll', route => route.fulfill({ json: customers }));
    await page.route('**/api/customer/save', route => {
        if (fail) return route.fulfill({ status: 500, json: {} });
        customers.push({ ...customer(2, ''), ...route.request().postDataJSON() });
        return route.fulfill({ json: customers[1] });
    });

    await page.goto('/');
    await page.getByRole('button', { name: '+ Yeni Müşteri' }).click();
    await page.getByLabel('Ad', { exact: true }).fill('Mehmet');
    await page.getByLabel('Soyad').fill('Deneme');
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Müşteri oluşturulurken hata oluştu!');
    await expect(page.getByLabel('Soyad')).toHaveValue('Deneme');

    fail = false;
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    await expect(page.getByRole('link', { name: /Mehmet Deneme/ })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('işin durumu değişince ekrandaki teklif ve kaydedilmemiş adet kalır', async ({ page }) => {
    const { calls } = await mockApi(page);
    await page.goto('/job/5');
    await page.getByRole('button', { name: /Fiyat Hazırla/ }).click();
    await page.getByRole('button', { name: 'Devam Et' }).click();
    await expect(page.locator('.quote-page')).toBeVisible();
    await page.getByRole('button', { name: '+', exact: true }).click();

    await page.getByRole('switch', { name: 'Onaylandı' }).click();
    await expect(page.getByRole('switch', { name: 'Onaylandı' })).toBeChecked();
    await expect(page.getByText('ONAYLANDI', { exact: true })).toBeVisible();
    await expect(page.locator('.quote-page')).toBeVisible();
    await expect(page.getByText('5 Adet')).toBeVisible();
    expect(calls).toContain('PUT /job/update/5');

    await page.getByRole('button', { name: 'Sil', exact: true }).click();
    await expect(page.getByText('Bu işe ait henüz bir ölçü veya çizim bulunmuyor.')).toBeVisible();
    await expect(page.getByText('Bu teklif güncel değil.')).toBeVisible();
    expect(calls.filter(call => call === 'GET /job/getById/5')).toHaveLength(1);
});

test('fiyat silinip yeniden yazılabilir, boş fiyat kaydedilmez', async ({ page }) => {
    await mockApi(page);
    const prices = [{ value: 'NAKLIYE', price: 1000, unit: 'adet' }, { value: 'TEK_CAM', price: 234, unit: 'm2' }];
    const updates: unknown[] = [];
    await page.route('**/api/priceList/getAll', route => route.fulfill({ json: prices }));
    await page.route('**/api/priceList/update/*', route => {
        const body = route.request().postDataJSON();
        updates.push(body);
        Object.assign(prices.find(price => price.value === body.value)!, body);
        return route.fulfill({ json: body });
    });

    await page.goto('/price-list');
    await page.getByRole('button', { name: /Toplu Düzenle/ }).click();
    const price = page.getByLabel('Nakliye birim fiyatı');
    await price.fill('');
    await expect(price).toHaveValue('');
    await page.getByRole('button', { name: /Değişiklikleri Kaydet/ }).click();
    await expect(page.getByRole('alert')).toContainText('Geçerli bir fiyat girin: Nakliye');
    expect(updates).toEqual([]);

    await price.fill('1250.5');
    await page.getByRole('button', { name: /Değişiklikleri Kaydet/ }).click();
    await expect(page.getByText('1250.50 ₺')).toBeVisible();
    expect(updates).toEqual([{ value: 'NAKLIYE', price: 1250.5, unit: 'adet' }]);
});

test('kaydedilmiş teklif açılır ve silinir', async ({ page, context }) => {
    await mockApi(page);
    await answer(page, '/saved-quote/getByJobId/5', [{
        savedQuoteId: 3, jobId: 5, fileName: 'teklif.pdf', createdAt: '2026-12-01T10:30:00', subtotal: 1000, kdvAmount: 200, total: 1200,
        includeDrawings: true, drawingScale: 1, drawingsOnSeparatePage: false,
    }]);
    let file = '%PDF-1.4 test';
    await page.route('**/api/saved-quote/download/3', route => route.fulfill({ contentType: 'application/pdf', body: file }));

    await page.goto('/job/5/saved-quotes');
    await expect(page.getByText('1.200,00 ₺')).toBeVisible();
    const opened = context.waitForEvent('page');
    await page.getByRole('button', { name: /Aç \/ Gör/ }).click();
    const tab = await opened;
    await expect(tab.locator('iframe')).toHaveAttribute('src', /^blob:/);
    await expect(tab).toHaveTitle('Teklif-3');

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /İndir/ }).click();
    expect((await download).suggestedFilename()).toBe('teklif.pdf');

    file = '<html>';
    await page.getByRole('button', { name: /İndir/ }).click();
    await expect(page.getByRole('alert')).toContainText('İndirme başarısız oldu.');

    await page.getByRole('button', { name: /Sil/ }).click();
    await expect(page.getByText('Bu işe ait kaydedilmiş bir teklif bulunmuyor.')).toBeVisible();
});

test('gelir gider kaydı kullanıcının bulunduğu günle ve doğru türle kaydedilir', async ({ browser }) => {
    // Just after midnight in Turkey it is still the previous day in UTC.
    const context = await browser.newContext({ timezoneId: 'Europe/Istanbul' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-24T00:30:00+03:00'));
    const { calls } = await mockApi(page);
    await page.route('**/api/finance-entry/report/**', route => route.fulfill({
        json: { year: 2026, totalIncome: 0, totalExpense: 0, netTotal: -50, monthlySummaries: [] },
    }));
    let saved: Record<string, unknown> = {};
    await page.route('**/api/finance-entry/save', route => {
        saved = route.request().postDataJSON();
        return route.fulfill({ json: {} });
    });
    const loads = () => calls.filter(call => call === 'GET /finance-entry/getAll').length;

    await page.goto('/finance');
    await expect(page.locator('.summary-box.expense')).toHaveCount(3);
    expect(loads()).toBe(1);
    await page.getByRole('button', { name: 'Gider', exact: true }).click();
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('geçerli tutar girin');
    await page.getByLabel('Tutar').fill('250.75');
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    await expect.poll(loads).toBe(2);
    expect(saved).toEqual({ entryType: 'EXPENSE', category: 'Şirket içi harcamalar', amount: 250.75, entryDate: '2026-12-24' });
    await context.close();
});

test('sayfa dosyası yüklenemezse yeniden yükleme önerilir', async ({ page }) => {
    await mockApi(page);
    await answer(page, '/customer/getById/1', customer(1, 'Ayşe'));
    await answer(page, '/job/getByCustomerId/1', [job]);
    await page.goto('/customer/1');
    await page.route('**/assets/JobDetailPage-*.js', route => route.abort());
    await page.getByRole('link', { name: /Mutfak/ }).click();
    await expect(page.getByRole('alert')).toContainText('Sayfa açılamadı');

    await page.unroute('**/assets/JobDetailPage-*.js');
    await page.getByRole('button', { name: 'Yeniden Yükle' }).click();
    await expect(page.getByText('Ölçü #1')).toBeVisible();
});
