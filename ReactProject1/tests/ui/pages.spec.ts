import { test, expect, type Page } from '@playwright/test';
import { mockApi, yearSummary } from './mockApi';

/** Answers one address; later calls win over the shared mock. */
const answer = (page: Page, path: string, body: unknown, status = 200) =>
    page.route(`**/api${path}`, route => route.fulfill({ status, json: body }));

const customer = (customerId: number, firstName: string) => ({ customerId, firstName, lastName: 'Örnek', phoneNumber: '0532 000 00 00' });
const job = { jobId: 5, jobName: 'Mutfak', jobAddress: 'Adres', stateName: 'TEKLIF_VERILDI', customerId: 1 };

test('arama ad, soyad, telefon ve adrese bakar', async ({ page }) => {
    await mockApi(page);
    await answer(page, '/customer/getAll', [
        { ...customer(1, 'Ayşe'), lastName: 'Işık', phoneNumber: '0532 111 22 33' },
        { ...customer(2, 'İbrahim'), lastName: 'Çelik', phoneNumber: null },
    ]);
    await answer(page, '/job/getAll', [job, { ...job, jobId: 6, jobName: 'Balkon', jobAddress: 'Çiçek Sokak No:3', stateName: 'ONAYLANDI' }]);
    await page.goto('/');
    const links = page.getByRole('link');
    await expect(links).toHaveCount(2);

    const search = page.getByPlaceholder('Ad, soyad veya telefon ile ara...');
    for (const [text, name] of [
        ['ayşe ışık', 'Ayşe'], ['IŞIK', 'Ayşe'], ['isik ay', 'Ayşe'], ['5321112', 'Ayşe'], ['0532 1112233', 'Ayşe'], ['+90 532 111', 'Ayşe'],
        ['ibrahim', 'İbrahim'], ['İBRAHİM', 'İbrahim'], ['celik', 'İbrahim'],
    ]) {
        await search.fill(text);
        await expect(links, text).toHaveCount(1);
        await expect(links, text).toContainText(name);
    }
    await search.fill('yok');
    await expect(page.getByText('Aramanıza uyan kayıt bulunamadı.')).toBeVisible();
    await search.fill('  ');
    await expect(links).toHaveCount(2);

    await page.getByRole('button', { name: 'İşler' }).click();
    await page.getByPlaceholder('İş adı veya adresi ile ara...').fill('cicek');
    await expect(links).toHaveCount(1);
    await expect(links).toContainText('Balkon');
    await page.getByRole('button', { name: 'Teklif Verildi' }).click();
    await expect(page.getByText('Aramanıza uyan kayıt bulunamadı.')).toBeVisible();
});

test('boş ve yüklenemeyen liste ne olduğunu söyler', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page.getByText('Henüz müşteri yok.')).toBeVisible();
    await answer(page, '/job/getAll', {}, 500);
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Müşteriler ve işler yüklenirken hata oluştu.');
    await expect(page.getByText('Henüz müşteri yok.')).toHaveCount(0);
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

test('işin durumu değişir, ölçü silinir', async ({ page }) => {
    const { calls } = await mockApi(page);
    await page.goto('/job/5');
    await expect(page.locator('.measure-preview canvas')).toBeVisible();
    await expect(page.locator('.status-badge')).toHaveText('Teklif Verildi');
    await page.getByRole('switch', { name: 'Onaylandı' }).click();
    await expect(page.getByRole('switch', { name: 'Onaylandı' })).toBeChecked();
    await expect(page.locator('.status-badge')).toHaveText('Onaylandı');
    expect(calls).toContain('PUT /job/update/5');

    await page.getByRole('button', { name: 'Sil', exact: true }).click();
    await page.getByRole('button', { name: 'Ölçüyü Sil' }).click();
    await expect(page.getByText('Bu işe ait henüz bir ölçü veya çizim bulunmuyor.')).toBeVisible();
    expect(calls).toContain('DELETE /measure/delete/11');
    expect(calls.filter(call => call === 'GET /job/getById/5')).toHaveLength(1);
});

test('adet değişince kendiliğinden kaydolur', async ({ page }) => {
    const { updates } = await mockApi(page);
    let release = () => {};
    let fail = false;
    let waiting = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/measure/update/11', async route => {
        await waiting;
        return fail ? route.fulfill({ status: 500, json: {} }) : route.fallback();
    });
    await page.goto('/job/5');
    const more = page.getByRole('button', { name: '+', exact: true });
    for (let i = 0; i < 5; i++) await more.click();
    await expect(page.getByText('9 Adet')).toBeVisible();
    release();
    await expect(page.getByRole('status')).toContainText('Adet kaydedildi.');
    // The clicks made during the first request are sent together.
    expect(updates.map(update => update.quantity)).toEqual([5, 9]);

    // A quote is not opened with a quantity that could not be saved.
    fail = true;
    waiting = new Promise<void>(resolve => { release = resolve; });
    await more.click();
    await page.getByRole('button', { name: /Fiyat Hazırla/ }).click();
    await page.getByRole('button', { name: 'Devam Et' }).click();
    await expect(page.getByRole('button', { name: 'Hazırlanıyor...' })).toBeDisabled();
    release();
    await expect(page.getByRole('alert')).toContainText('Adet kaydedilemedi');
    await expect(page.getByText('9 Adet')).toBeVisible();
    await expect(page).toHaveURL(/\/job\/5$/);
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
    await expect(page.getByText('1.250,50 ₺')).toBeVisible();
    expect(updates).toEqual([{ value: 'NAKLIYE', price: 1250.5, unit: 'adet' }]);
});

test('kaydedilmiş teklif açılır ve silinir', async ({ page, context }) => {
    const { calls } = await mockApi(page);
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
    const question = page.getByRole('dialog', { name: 'Teklif silinsin mi?' });
    await expect(question).toContainText('1.200,00 ₺');
    await question.getByRole('button', { name: 'Vazgeç' }).click();
    await expect(question).toHaveCount(0);
    await expect(page.getByText('1.200,00 ₺')).toBeVisible();
    await page.getByRole('button', { name: /Sil/ }).click();
    await question.getByRole('button', { name: 'Teklifi Sil' }).click();
    await expect(page.getByText('Bu işe ait kaydedilmiş bir teklif bulunmuyor.')).toBeVisible();
    expect(calls).toContain('DELETE /saved-quote/delete/3');
});

test('gelir gider kaydı kullanıcının bulunduğu günle ve doğru türle kaydedilir', async ({ browser }) => {
    // Just after midnight in Turkey it is still the previous day in UTC.
    const context = await browser.newContext({ timezoneId: 'Europe/Istanbul' });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-24T00:30:00+03:00'));
    const { calls } = await mockApi(page);
    await page.route('**/api/finance-entry/report/**', route => route.fulfill({
        json: yearSummary(2026, { 12: { expense: 50 } }),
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
    await expect(page.getByRole('status')).toContainText('Kayıt eklendi.');
    await expect.poll(loads).toBe(2);
    expect(saved).toEqual({ entryType: 'EXPENSE', category: 'Şirket içi harcamalar', amount: 250.75, entryDate: '2026-12-24', description: '' });
    await context.close();
});

test('gelir gider grafiği yalnız kaydı olan ayları çizer, seçilen ayı gösterir', async ({ page }) => {
    await mockApi(page);
    await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
    await answer(page, '/finance-entry/getAll', [
        { financeEntryId: 1, entryType: 'INCOME', category: 'Tahsilat', amount: 12500.5, entryDate: '2026-12-10', description: 'Kapora' },
        { financeEntryId: 2, entryType: 'EXPENSE', category: 'Kira', amount: 3125.13, entryDate: '2026-10-01', description: '' },
        { financeEntryId: 3, entryType: 'INCOME', category: 'Tahsilat', amount: 900, entryDate: '2025-10-05', description: '' },
    ]);
    await answer(page, '/finance-entry/report/year/2026', yearSummary(2026, { 10: { expense: 3125.13 }, 12: { income: 12500.5, expense: 6250.25 } }));
    await answer(page, '/finance-entry/report/year/2025', yearSummary(2025, { 10: { income: 900 } }));
    await page.goto('/finance');

    // The largest amount fills the row and the others are drawn to the same scale.
    const bars = page.locator('.month-bar');
    await expect(bars).toHaveCount(3);
    const widths = await bars.evaluateAll(all => all.map(bar => bar.getBoundingClientRect().width / bar.parentElement!.clientWidth));
    expect(widths.map(width => width.toFixed(2))).toEqual(['0.25', '1.00', '0.50']);
    await expect(page.getByRole('button', { name: 'Ocak: kayıt yok' })).toHaveText('Ocak–');
    await expect(page.locator('.summary-box')).toHaveText([
        'Aralık 2026 Gelir12.500,50 ₺', 'Aralık 2026 Gider6.250,25 ₺', 'Aralık 2026 Net6.250,25 ₺', '2026 Yılı Net3.125,12 ₺',
    ]);

    const october = page.getByRole('button', { name: 'Ekim: gelir 0,00 ₺, gider 3.125,13 ₺, net -3.125,13 ₺' });
    await october.hover();
    await expect(october.locator('.month-tip')).toBeVisible();
    await october.click();
    await expect(page.getByRole('combobox', { name: 'Ay', exact: true })).toHaveValue('10');
    await expect(page.getByRole('heading', { name: 'Ekim 2026 Kayıtları' })).toBeVisible();
    await expect(page.locator('.finance-table tbody tr')).toHaveCount(1);

    await page.getByLabel('Yıl').selectOption('2025');
    await expect(page.getByRole('heading', { name: 'Ekim 2025 Kayıtları' })).toBeVisible();
    await expect(page.locator('.finance-table')).toContainText('900,00 ₺');
    await expect(bars).toHaveCount(1);
});

test('gelir gider kaydı düzenlenir ve silinir', async ({ page }) => {
    await mockApi(page);
    await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
    let entry: Record<string, unknown> | null = {
        financeEntryId: 7, entryType: 'EXPENSE', category: 'Eski kategori', amount: 4300, entryDate: '2026-12-12', description: 'Profil', jobId: 5,
    };
    await page.route('**/api/finance-entry/getAll', route => route.fulfill({ json: entry ? [entry] : [] }));
    await page.route('**/api/finance-entry/update/7', route => {
        const changes = route.request().postDataJSON();
        entry = { ...entry, ...changes };
        return route.fulfill({ json: entry });
    });
    await page.route('**/api/finance-entry/delete/7', route => { entry = null; return route.fulfill({ json: {} }); });

    await page.goto('/finance');
    const table = page.locator('.finance-table');
    await expect(table).toContainText('12.12.2026');
    await table.getByRole('button', { name: 'Düzenle' }).click();
    const form = page.getByRole('dialog', { name: 'Kaydı Düzenle' });
    await expect(form.getByLabel('Kategori')).toHaveValue('Eski kategori');
    await expect(form.getByLabel('Tarih')).toHaveValue('2026-12-12');
    await form.getByLabel('Tutar').fill('4500.5');
    await form.getByLabel('Açıklama').fill('');
    await form.getByRole('button', { name: 'Kaydet' }).click();
    await expect(form).toHaveCount(0);
    await expect(table).toContainText('4.500,50');
    expect(entry).toEqual({
        financeEntryId: 7, entryType: 'EXPENSE', category: 'Eski kategori', amount: 4500.5, entryDate: '2026-12-12', description: '', jobId: 5,
    });

    await table.getByRole('button', { name: 'Sil' }).click();
    await page.getByRole('button', { name: 'Kaydı Sil' }).click();
    await expect(page.getByText('Bu dönem için kayıt yok.')).toBeVisible();
});

test('müşteri düzenlenir ve işleriyle birlikte silinir', async ({ page }) => {
    const { calls } = await mockApi(page);
    let shown = customer(1, 'Ayşe');
    await page.route('**/api/customer/getById/1', route => route.fulfill({ json: shown }));
    await answer(page, '/job/getByCustomerId/1', [job]);
    let fail = true;
    await page.route('**/api/customer/update/1', route => {
        shown = { ...shown, ...route.request().postDataJSON() };
        return route.fulfill({ json: shown });
    });
    await page.route('**/api/customer/delete/1', route => route.fulfill({ status: fail ? 500 : 200, json: {} }));

    await page.goto('/customer/1');
    await page.getByRole('button', { name: 'Düzenle' }).click();
    await expect(page.getByLabel('Telefon')).toHaveValue('0532 000 00 00');
    await page.getByLabel('Ad', { exact: true }).fill('');
    await page.getByRole('button', { name: 'Kaydet' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel('Ad', { exact: true }).fill('Fatma');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Fatma Örnek' })).toBeVisible();

    await page.getByRole('button', { name: 'Müşteriyi Sil' }).click();
    const question = page.getByRole('dialog', { name: 'Müşteri silinsin mi?' });
    await expect(question).toContainText('Fatma Örnek ve müşterinin 1 işi');
    await question.getByRole('button', { name: 'Müşteriyi Sil' }).click();
    await expect(page.getByRole('alert')).toContainText('Müşteri silinirken hata oluştu.');
    await expect(page).toHaveURL(/\/customer\/1$/);
    fail = false;
    await question.getByRole('button', { name: 'Müşteriyi Sil' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(() => calls).toContain('GET /customer/getAll');
});

test('iş düzenlenir ve silinir', async ({ page }) => {
    await mockApi(page);
    let shown = job;
    const sent: unknown[] = [];
    await page.route('**/api/job/getById/5', route => route.fulfill({ json: shown }));
    await page.route('**/api/job/update/5', route => {
        sent.push(route.request().postDataJSON());
        shown = { ...shown, ...route.request().postDataJSON() };
        return route.fulfill({ json: shown });
    });
    let deleted = false;
    await page.route('**/api/job/delete/5', route => { deleted = true; return route.fulfill({ json: {} }); });

    await page.goto('/job/5');
    await page.getByRole('button', { name: 'Düzenle', exact: true }).click();
    await page.getByLabel('İş Adı').fill('Salon');
    await page.getByLabel('Adres').fill('');
    await page.getByRole('button', { name: 'Kaydet' }).click();
    await expect(page.locator('.job-name')).toHaveText('Salon');
    expect(sent).toEqual([{ jobName: 'Salon', jobAddress: '', stateName: 'TEKLIF_VERILDI', customerId: 1 }]);

    await page.getByRole('button', { name: 'İşi Sil' }).click();
    await page.getByRole('dialog', { name: 'İş silinsin mi?' }).getByRole('button', { name: 'İşi Sil' }).click();
    await expect(page).toHaveURL(/\/customer\/1$/);
    expect(deleted).toBe(true);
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
