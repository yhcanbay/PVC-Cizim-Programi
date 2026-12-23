import type { Page } from '@playwright/test';

const fill = (id: string, width: number, height: number) => ({ id, tip: 'DOLGU', genislik: width, yukseklik: height, dolguTipi: 'ISICAM' });

/** 1500 x 1200 frame split at 600 mm: a double-opening sash on the left, fixed glass on the right. */
export const drawing = {
    id: 'frame', tip: 'KASA', genislik: 1500, yukseklik: 1200, profilSerisi: 'WINAS_70', profilTipi: 'L_KASA', profilRengi: 'BEYAZ',
    icerik: {
        id: 'split', tip: 'KAYIT', genislik: 1500, yukseklik: 1200, yon: 'DIKEY', oran: 0.4, splitOffset: 600,
        parca1: { id: 'sash', tip: 'KANAT', genislik: 600, yukseklik: 1200, kanatTipi: 'PENCERE', pencereAcilimTipi: 'SAGA_CIFT', icerik: fill('left', 600, 1200) },
        parca2: fill('right', 900, 1200),
    },
};

const prices = [['WIN70_BEYAZ', 244, 'mtul'], ['ISI_CAM', 234, 'm2'], ['NAKLIYE', 1000, 'adet']]
    .map(([value, price, unit]) => ({ value, price, unit }));

interface MockOptions {
    measuresFail?: boolean;
}

/** Simulates the backend for one signed-in firm with one job and one measure of 4 units. */
export async function mockApi(page: Page, { measuresFail = false }: MockOptions = {}) {
    const measure = { measureId: 11, jobId: 5, quantity: 4, en: 1500, boy: 1200, drawingData: JSON.stringify(drawing) };
    const calls: string[] = [];
    const updates: { quantity: number; en: number; boy: number; drawingData: string }[] = [];
    const dialogs: string[] = [];
    page.on('dialog', dialog => { dialogs.push(dialog.message()); void dialog.accept(); });

    // Browsers do not expose multipart bodies to tests, so record the text fields of the saved quote.
    await page.addInitScript(() => {
        const fields: Record<string, string> = {};
        const append = FormData.prototype.append as (...args: unknown[]) => void;
        FormData.prototype.append = function (this: FormData, ...args: unknown[]) {
            if (typeof args[1] === 'string') fields[String(args[0])] = args[1];
            append.apply(this, args);
        };
        Object.assign(window, { savedQuoteFields: fields });
    });

    await page.route('**/api/**', async route => {
        const request = route.request();
        const path = new URL(request.url()).pathname.replace('/api', '');
        const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
        calls.push(`${request.method()} ${path}`);

        if (path === '/auth/csrf') return json({ token: 'test' });
        if (path === '/refresh') return json({ userId: 2, username: 'demo', role: 'COMPANY_USER', mustChangePassword: false, accessToken: 'test', expiresAt: new Date(Date.now() + 900_000).toISOString() });
        if (path.startsWith('/customer/getById')) return json({ customerId: 1, firstName: 'Ayşe', lastName: 'Örnek', phoneNumber: '0' });
        if (path.startsWith('/job/getById')) return json({ jobId: 5, jobName: 'Mutfak', jobAddress: 'Adres', stateName: 'TEKLIF_VERILDI', customerId: 1 });
        if (path === '/priceList/getAll') return json(prices);
        if (path.startsWith('/measure/getByJobId')) return measuresFail ? json({}, 500) : json([measure]);
        if (path === '/measure/update/11') {
            const body = request.postDataJSON() as typeof updates[number];
            updates.push(body);
            measure.quantity = body.quantity;
            return json(measure);
        }
        if (path.startsWith('/rest/pvc-measure/calculate-job')) {
            const item = (productName: string, quantity: number, unit: string) => ({ productName, quantity, unit, unitPrice: 0, totalPrice: 0 });
            return json({
                jobId: 5, jobName: 'Mutfak', customerName: 'Ayşe Örnek', quoteDate: '2026-12-23', kdvRate: 20, subtotal: 0, kdvAmount: 0, total: 0,
                items: [item('WIN70_BEYAZ', 10 * measure.quantity, 'mtul'), item('ISI_CAM', 5.4, 'm2'), item('BALKON_KILIDI', 2, 'adet'), item('NAKLIYE', 1, 'adet')],
            });
        }
        return json(request.method() === 'GET' ? [] : {});
    });

    return { calls, updates, dialogs };
}
