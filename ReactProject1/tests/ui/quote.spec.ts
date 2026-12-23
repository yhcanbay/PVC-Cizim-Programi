import { test, expect, type Page } from '@playwright/test';
import { mockApi } from './mockApi';

const document = (page: Page) => page.locator('.quote-page');
const row = (page: Page, name: string) => document(page).locator('tbody tr', { hasText: name });
const amount = (page: Page, label: string) => page.getByRole('textbox', { name: label, exact: true });
const summary = async (page: Page) => (await document(page).innerText()).replace(/\s+/g, ' ');

async function prepareQuote(page: Page) {
    await page.getByRole('button', { name: /Fiyat Hazırla/ }).click();
    await page.getByRole('button', { name: 'Devam Et', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Devam Et', exact: true })).toHaveCount(0);
    await expect(document(page)).toBeVisible();
}

async function type(page: Page, label: string, text: string) {
    await amount(page, label).click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type(text);
    await page.keyboard.press('Enter');
}

test('teklif ekrandaki kaydedilmemiş adetle hesaplanır', async ({ page }) => {
    const { calls, updates } = await mockApi(page);
    await page.goto('/job/5');
    await page.getByRole('button', { name: '+', exact: true }).click();
    await expect(page.getByText('5 Adet')).toBeVisible();
    await prepareQuote(page);

    expect(updates.map(update => update.quantity)).toEqual([5]);
    expect(calls.indexOf('PUT /measure/update/11')).toBeLessThan(calls.indexOf('GET /rest/pvc-measure/calculate-job/5'));
    await expect(row(page, 'WİN70 PROFİLİ')).toContainText('50,00');
    await expect(page.getByText('5 Adet')).toBeVisible();
    await expect(page.getByRole('button', { name: /Adet Değişikliklerini Kaydet/ })).toHaveCount(0);

    // A later change marks the visible quote as outdated until it is prepared again.
    await expect(page.getByText('Bu teklif güncel değil.')).toHaveCount(0);
    await page.getByRole('button', { name: '+', exact: true }).click();
    await expect(page.getByText('Bu teklif güncel değil.')).toBeVisible();
    await prepareQuote(page);
    await expect(row(page, 'WİN70 PROFİLİ')).toContainText('60,00');
    await expect(page.getByText('Bu teklif güncel değil.')).toHaveCount(0);
});

test('birim fiyat noktayla da virgülle de doğru okunur', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    const label = 'NAKLİYE birim fiyatı';
    for (const [text, shown] of [['250.50', '250,50'], ['1.250,50', '1.250,50'], ['1.250', '1.250,00'], ['300,5', '300,50']]) {
        await type(page, label, text);
        await expect(amount(page, label)).toHaveText(shown);
        await expect(row(page, 'NAKLİYE').locator('td').last()).toHaveText(`${shown} ₺`);
    }
    await type(page, label, 'abc');
    await expect(amount(page, label)).toHaveText('300,50');
});

test('fiyatı olmayan ürün uyarısı belgede basılmaz, fiyat girilince kalkar', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    const warning = page.getByRole('alert');
    await expect(warning).toContainText('BALKON KİLİDİ');
    await expect(warning).not.toContainText('NAKLİYE');
    await expect(document(page).getByRole('alert')).toHaveCount(0);
    await type(page, 'BALKON KİLİDİ birim fiyatı', '300');
    await expect(warning).toHaveCount(0);
});

test('KDV oranı seçilir, belgeye ve kayda yansır', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    // 40 x 244 + 5,4 x 234 + 1000 = 12.023,60
    expect(await summary(page)).toContain('TOPLAM : 12.023,60 ₺ KDV % 20 : 2.404,72 ₺ TUTARI : 14.428,32');
    const rate = page.getByLabel('KDV oranı');
    await expect(rate.locator('option')).toHaveText(['%0', '%1', '%10', '%20']);
    await rate.selectOption('10');
    await expect.poll(() => summary(page)).toContain('KDV % 10 : 1.202,36 ₺ TUTARI : 13.225,96');

    await prepareQuote(page);
    await expect(rate).toHaveValue('10');

    await page.getByRole('button', { name: /Bu Teklifi Kaydet/ }).click();
    await expect(page.getByRole('status')).toHaveText(/Teklif başarıyla kaydedildi\./, { timeout: 30_000 });
    const fields = await page.evaluate(() => (window as unknown as { savedQuoteFields: Record<string, string> }).savedQuoteFields);
    expect(fields).toMatchObject({ subtotal: '12023.6', kdvAmount: '1202.36', total: '13225.96' });
});

test('elle girilen toplam belgeye ek satır yazmaz', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    const rows = await document(page).locator('tbody tr').allInnerTexts();
    await type(page, 'Genel toplam', '10000');
    await expect.poll(() => summary(page)).toContain('TOPLAM : 8.333,33 ₺ KDV % 20 : 1.666,67 ₺ TUTARI : 10.000,00');
    expect(await document(page).locator('tbody tr').allInnerTexts()).toEqual(rows);

    // Clicking a price without changing it must not discard the agreed total.
    await amount(page, 'NAKLİYE birim fiyatı').click();
    await page.keyboard.press('Enter');
    await expect(amount(page, 'Genel toplam')).toHaveText('10.000,00');

    // Another VAT rate keeps the agreed total; another unit price replaces it.
    await page.getByLabel('KDV oranı').selectOption('10');
    await expect.poll(() => summary(page)).toContain('TOPLAM : 9.090,91 ₺ KDV % 10 : 909,09 ₺ TUTARI : 10.000,00');
    await type(page, 'NAKLİYE birim fiyatı', '2000');
    await expect.poll(() => summary(page)).toContain('TOPLAM : 13.023,60 ₺ KDV % 10 : 1.302,36 ₺ TUTARI : 14.325,96');
});

test('art arda yapılan fiyat değişikliklerinin hepsi hesaba girer', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    // The first answer arrives after the second change was made.
    let requests = 0;
    await page.route('**/price-quote', async route => {
        if (requests++ === 0) await new Promise(resolve => setTimeout(resolve, 600));
        await route.fallback();
    });
    await type(page, 'NAKLİYE birim fiyatı', '500');
    await type(page, 'BALKON KİLİDİ birim fiyatı', '300');
    // 9760 + 1263,60 + 600 + 500
    await expect.poll(() => summary(page)).toContain('TOPLAM : 12.123,60');
    await page.waitForTimeout(800);
    expect(await summary(page)).toContain('TOPLAM : 12.123,60');
    await expect(amount(page, 'NAKLİYE birim fiyatı')).toHaveText('500,00');
});

test('hesaplanamayan değişiklik geri alınır', async ({ page }) => {
    await mockApi(page, { pricingFails: true });
    await page.goto('/job/5');
    await prepareQuote(page);
    const before = await summary(page);
    await type(page, 'NAKLİYE birim fiyatı', '500');
    await expect(page.getByText('Tutarlar hesaplanamadı, son değişiklik geri alındı.')).toBeVisible();
    expect(await summary(page)).toBe(before);
    await type(page, 'Genel toplam', '10000');
    await expect.poll(() => summary(page)).toBe(before);
});

test('mermer alanı teklife eklenir', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await page.getByRole('button', { name: /Fiyat Hazırla/ }).click();
    await page.getByText('Mermer ekle').click();
    await page.getByPlaceholder('Miktar (m²)').fill('2.5');
    await page.getByRole('button', { name: 'Devam Et', exact: true }).click();
    await expect(row(page, 'MERMER')).toContainText('250,00 ₺');
});

test('teklifteki çizim, kol ve menteşe resimleri yüklenmeden hazırlanmaz', async ({ page }) => {
    await mockApi(page);
    let release = () => {};
    const slow = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/assets/pencere_kolu-*.png', async route => { await slow; await route.continue(); });
    await page.goto('/job/5');
    await page.getByRole('button', { name: /Fiyat Hazırla/ }).click();
    await page.getByText('Çizim görsellerini ekle').click();
    await page.getByRole('button', { name: 'Devam Et', exact: true }).click();

    await expect(page.locator('.drawing-card')).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('.drawing-image img')).toHaveCount(0);
    await page.getByRole('button', { name: /Bu Teklifi Kaydet/ }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Çizimler hazırlanıyor' })).toBeVisible();
    release();
    await expect(page.locator('.drawing-image img')).toBeVisible();
});

test('tek sayfalık teklifin PDF dosyası tek sayfadır', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await prepareQuote(page);
    await page.getByRole('button', { name: /Bu Teklifi Kaydet/ }).click();
    await expect(page.getByRole('status')).toContainText('Teklif başarıyla kaydedildi.', { timeout: 20_000 });
    const pdf = await page.evaluate(() => (window as unknown as { savedQuoteFiles: Blob[] }).savedQuoteFiles[0].text());
    expect(pdf.slice(0, 5)).toBe('%PDF-');
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1);
});
