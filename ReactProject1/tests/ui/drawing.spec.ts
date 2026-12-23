import { test, expect, devices, type Page } from '@playwright/test';
import { drawing, mockApi } from './mockApi';

const undo = (page: Page) => page.getByRole('button', { name: '← Geri Al', exact: true });
const redo = (page: Page) => page.getByRole('button', { name: 'İleri Al →', exact: true });
const save = (page: Page) => page.getByRole('button', { name: 'Kaydet', exact: true }).click();
const dimensions = (page: Page) => page.locator('.drawing-info-dimensions');

async function openSavedDrawing(page: Page) {
    const api = await mockApi(page);
    await page.goto('/drawing/5/11');
    await expect(dimensions(page)).toContainText('1500 mm');
    return api;
}

async function pointOnRightGlass(page: Page) {
    const canvas = (await page.locator('canvas').first().boundingBox())!;
    return { x: canvas.x + canvas.width * 0.72, y: canvas.y + canvas.height * 0.55 };
}

test('kayıtlı çizimi düzenlemek adedi ve çizimi korur', async ({ page }) => {
    const { updates, dialogs } = await openSavedDrawing(page);
    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    expect(updates).toHaveLength(1);
    expect(updates[0].quantity).toBe(4);
    expect(JSON.parse(updates[0].drawingData)).toEqual(drawing);
    expect(dialogs).toEqual(['Çizim başarıyla güncellendi!']);
});

test('ölçü değiştirmek çizimi korur ve geri alınabilir', async ({ page }) => {
    const { updates } = await openSavedDrawing(page);
    await page.getByRole('button', { name: 'Değiştir' }).click();
    await page.locator('input[type=number]').first().fill('1800');
    await page.getByRole('button', { name: 'Uygula', exact: true }).click();
    await expect(dimensions(page)).toContainText('1800 mm');

    await undo(page).click();
    await expect(dimensions(page)).toContainText('1500 mm');
    await redo(page).click();
    await expect(dimensions(page)).toContainText('1800 mm');

    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    const saved = JSON.parse(updates[0].drawingData) as typeof drawing;
    expect([updates[0].en, updates[0].boy, saved.genislik, saved.yukseklik]).toEqual([1800, 1200, 1800, 1200]);
    expect(saved.icerik.splitOffset).toBe(720);
    expect(saved.icerik.parca1.tip).toBe('KANAT');
    expect(saved.icerik.parca2.dolguTipi).toBe('ISICAM');
});

test('ölçü penceresi iptal edilebilir', async ({ page }) => {
    await openSavedDrawing(page);
    await page.getByRole('button', { name: 'Değiştir' }).click();
    await page.locator('input[type=number]').first().fill('1800');
    await page.getByRole('button', { name: 'İptal', exact: true }).click();
    await expect(dimensions(page)).toContainText('1500 mm');
    await expect(undo(page)).toBeDisabled();

    await page.goto('/drawing/5');
    await page.getByRole('button', { name: 'İptal', exact: true }).click();
    await expect(page).toHaveURL(/\/job\/5$/);
});

test('kayıtlı çizimde ilk işlem geri alınabilir', async ({ page }) => {
    const { updates } = await openSavedDrawing(page);
    await page.getByRole('button', { name: 'Lambiri' }).click();
    const point = await pointOnRightGlass(page);
    await page.mouse.click(point.x, point.y);
    await expect(undo(page)).toBeEnabled();
    await undo(page).click();
    await expect(undo(page)).toBeDisabled();
    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    expect(JSON.parse(updates[0].drawingData)).toEqual(drawing);
});

test('yüklenemeyen çizimin yerine boş çizim açılmaz', async ({ page }) => {
    const { dialogs, updates } = await mockApi(page, { measuresFail: true });
    // Left over from a new drawing that was abandoned with the browser's back button.
    await page.addInitScript(() => sessionStorage.setItem('windowDimensions', '{"width":900,"height":900}'));
    await page.goto('/drawing/5/11');
    await expect(page).toHaveURL(/\/job\/5$/);
    expect(dialogs).toContain('Çizim yüklenirken hata oluştu.');
    expect(updates).toEqual([]);
});

test.describe('telefon', () => {
    const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['iPhone 13'];
    test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch });

    test('ölçü penceresi ekrana sığar ve bir dokunuş bir işlem yapar', async ({ page }) => {
        await mockApi(page);
        await page.goto('/drawing/5');
        const start = page.getByRole('button', { name: 'Başlat' });
        await expect(start).toBeVisible();
        const form = (await page.locator('form').boundingBox())!;
        expect(form.x).toBeGreaterThanOrEqual(0);
        expect(form.x + form.width).toBeLessThanOrEqual(viewport.width);

        await page.locator('input[type=number]').nth(0).fill('1500');
        await page.locator('input[type=number]').nth(1).fill('1200');
        await start.tap();
        await page.getByRole('button', { name: 'Lambiri' }).tap();
        const point = await pointOnRightGlass(page);
        await page.touchscreen.tap(point.x, point.y);
        await expect(undo(page)).toBeEnabled();
        await undo(page).tap();
        await expect(undo(page)).toBeDisabled();
    });
});
