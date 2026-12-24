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

/** A point of the 1500 x 1200 test drawing, in pixels at 100 %. */
async function click(page: Page, x: number, y: number) {
    const canvas = (await page.locator('canvas').first().boundingBox())!;
    await page.mouse.click(canvas.x + x, canvas.y + y);
}
const onSash = [130, 200] as const, onSlat = [296, 200] as const, onLeftGlass = [200, 440] as const;

/** The colour on screen at a point of the drawing. */
const pixel = (page: Page, x: number, y: number) => page.locator('.drawing-paper canvas').last().evaluate(
    (canvas: HTMLCanvasElement, [x, y]) => canvas.getContext('2d')!.getImageData(x * devicePixelRatio, y * devicePixelRatio, 1, 1).data.join(),
    [x, y]
);

test('seçilen parça çizimde vurgulanır', async ({ page }) => {
    await openSavedDrawing(page);
    const heading = page.locator('.edit-panel h3');
    const glass = await pixel(page, 400, 440), sash = await pixel(page, ...onSash), slat = await pixel(page, ...onSlat);

    await click(page, 400, 440);
    await expect(heading).toHaveText('Seçili Alan');
    expect(await pixel(page, 400, 440)).not.toEqual(glass);
    expect(await pixel(page, ...onSash)).toEqual(sash);

    await click(page, ...onSash);
    await expect(heading).toHaveText('Pencere Kanadı');
    await expect(page.locator('.edit-panel-area')).toContainText('Sağa Çift');
    expect(await pixel(page, ...onSash)).not.toEqual(sash);
    expect(await pixel(page, 400, 440)).toEqual(glass);

    await click(page, ...onSlat);
    await expect(heading).toHaveText('Dikey Kayıt');
    await expect(page.locator('.edit-panel-area')).toContainText('Soldan 600 mm, boyu 1200 mm');
    expect(await pixel(page, ...onSlat)).not.toEqual(slat);

    // The parts around an area can also be reached from the panel.
    await click(page, ...onLeftGlass);
    await expect(heading).toHaveText('Seçili Alan');
    const parent = page.locator('.edit-panel-parent button');
    await parent.click();
    await expect(heading).toHaveText('Pencere Kanadı');
    await parent.click();
    await expect(heading).toHaveText('Dikey Kayıt');
    await expect(parent).toHaveCount(0);
});

test('kanat ve kayıt silinir, geri alınabilir', async ({ page }) => {
    const { updates } = await openSavedDrawing(page);
    await click(page, ...onSash);
    await page.getByRole('button', { name: /Kanadı Sil/ }).click();
    await expect(page.locator('.edit-panel.idle')).toBeVisible();
    await click(page, ...onSlat);
    await page.getByRole('button', { name: /Kaydı Sil/ }).click();
    await click(page, ...onSlat);
    await expect(page.locator('.edit-panel-area')).toContainText('1500 x 1200');

    await undo(page).click();
    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    const { icerik } = JSON.parse(updates[0].drawingData);
    expect(icerik).toEqual({ ...drawing.icerik, parca1: drawing.icerik.parca1.icerik });
});

test('hızlı dolgu açıkken kanada tıklamak dolguyu değiştirmez', async ({ page }) => {
    await openSavedDrawing(page);
    await page.getByRole('button', { name: 'Lambiri' }).click();
    await click(page, ...onSash);
    await expect(page.locator('.edit-panel h3')).toHaveText('Pencere Kanadı');
    await expect(undo(page)).toBeDisabled();
});

test('kaydetmeden çıkarken sorulur', async ({ page }) => {
    await mockApi(page);
    await page.goto('/job/5');
    await page.getByRole('link', { name: /Çizimi Düzenle/ }).click();
    await expect(dimensions(page)).toContainText('1500 mm');
    const warning = page.getByRole('dialog', { name: 'Kaydedilmemiş değişiklikler var' });
    const exit = page.getByRole('button', { name: /Geri Dön/ });

    // Nothing changed: no question.
    await exit.click();
    await expect(page).toHaveURL(/\/job\/5$/);
    await page.getByRole('link', { name: /Çizimi Düzenle/ }).click();
    await click(page, ...onSash);
    await page.getByRole('button', { name: /Kanadı Sil/ }).click();

    await exit.click();
    await expect(warning).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(warning).toHaveCount(0);
    await expect(undo(page)).toBeEnabled();

    await page.goBack();
    await expect(warning).toBeVisible();
    await expect(page).toHaveURL(/\/drawing\/5\/11$/);
    await warning.getByRole('button', { name: 'Sayfada Kal' }).click();
    await expect(undo(page)).toBeEnabled();

    // Undoing every change leaves nothing to lose.
    await undo(page).click();
    await exit.click();
    await expect(page).toHaveURL(/\/job\/5$/);

    await page.getByRole('link', { name: /Çizimi Düzenle/ }).click();
    await click(page, ...onSash);
    await page.getByRole('button', { name: /Kanadı Sil/ }).click();
    await exit.click();
    await warning.getByRole('button', { name: 'Kaydetmeden Çık' }).click();
    await expect(page).toHaveURL(/\/job\/5$/);
});

test('kaydedilemeyen çizim sayfada kalır', async ({ page }) => {
    await openSavedDrawing(page);
    await page.route('**/api/measure/update/11', route => route.fulfill({ status: 500, json: {} }));
    await click(page, ...onSash);
    await page.getByRole('button', { name: /Kanadı Sil/ }).click();
    await save(page);
    await expect(page.getByRole('alert')).toContainText('Çizim kaydedilemedi.');
    await expect(undo(page)).toBeEnabled();
    await page.getByRole('button', { name: /Geri Dön/ }).click();
    await expect(page.getByRole('dialog', { name: 'Kaydedilmemiş değişiklikler var' })).toBeVisible();
});

test('kayıtlı çizimi düzenlemek adedi ve çizimi korur', async ({ page }) => {
    const { updates } = await openSavedDrawing(page);
    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    expect(updates).toHaveLength(1);
    expect(updates[0].quantity).toBe(4);
    expect(JSON.parse(updates[0].drawingData)).toEqual(drawing);
    await expect(page.getByRole('status')).toContainText('Çizim başarıyla güncellendi!');
});

test('seçilen alan bölünür, dolgusu art arda değiştirilir ve kanat eklenir', async ({ page }) => {
    const { updates } = await openSavedDrawing(page);
    const right = await pointOnRightGlass(page);
    const button = (name: string) => page.getByRole('button', { name, exact: true });

    await page.mouse.click(right.x, right.y);
    await expect(page.getByText('900 x 1200')).toBeVisible();
    await page.getByRole('button', { name: /Yatay Böl/ }).click();
    await page.locator('input[type=number]').fill('1200');
    await button('Uygula').click();
    await expect(undo(page)).toBeDisabled();
    await page.locator('input[type=number]').fill('300');
    await button('Uygula').click();
    await expect(undo(page)).toBeEnabled();

    await page.mouse.click(right.x, right.y);
    await expect(page.getByText('900 x 900')).toBeVisible();
    await page.getByRole('button', { name: /Dolgu Değiştir/ }).click();
    const panel = page.locator('.edit-panel');
    for (const name of ['Tek Cam', 'Buzlu Çift']) {
        await panel.getByRole('button', { name, exact: true }).click();
        await button('Güncelle').click();
    }
    await button('İptal').click();
    await save(page);
    await expect(page).toHaveURL(/\/job\/5$/);
    const { icerik } = JSON.parse(updates[0].drawingData);
    expect(icerik.parca1).toEqual(drawing.icerik.parca1);
    expect(icerik.parca2).toMatchObject({ tip: 'KAYIT', yon: 'YATAY', splitOffset: 300, parca1: { dolguTipi: 'BOS' }, parca2: { yukseklik: 900, dolguTipi: 'BUZLU_CIFT_CAM' } });

    await page.goto('/drawing/5/11');
    await expect(dimensions(page)).toContainText('1500 mm');
    await page.mouse.click(right.x, right.y);
    await page.getByRole('button', { name: /Kapı Kanadı Ekle/ }).click();
    await button('İç Sola').click();
    await button('Ekle').click();
    await save(page);
    await expect.poll(() => updates.length).toBe(2);
    expect(JSON.parse(updates[1].drawingData).icerik.parca2).toMatchObject({ tip: 'KANAT', kanatTipi: 'KAPI', kapiTipi: 'IC_SOLA', icerik: { dolguTipi: 'BOS' } });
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
    const { updates } = await mockApi(page, { measuresFail: true });
    // Left over from a new drawing that was abandoned with the browser's back button.
    await page.addInitScript(() => sessionStorage.setItem('windowDimensions', '{"width":900,"height":900}'));
    await page.goto('/drawing/5/11');
    await expect(page).toHaveURL(/\/job\/5$/);
    await expect(page.getByRole('alert').filter({ hasText: 'Çizim yüklenirken hata oluştu.' })).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: 'İş bilgileri yüklenirken hata oluştu.' })).toBeVisible();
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
