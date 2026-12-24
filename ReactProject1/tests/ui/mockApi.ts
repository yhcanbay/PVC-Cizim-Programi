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

const round = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

/** The rules of the backend's QuotePricing, which has its own tests. */
function price(rows: { quantity: number; unitPrice: number }[], kdvRate: number, typedTotal: number | null = null) {
    const items = rows.map(row => ({ ...row, totalPrice: round(row.quantity * row.unitPrice) }));
    const subtotal = typedTotal === null
        ? round(items.reduce((sum, item) => sum + item.totalPrice, 0))
        : round(typedTotal / (1 + kdvRate / 100));
    const kdvAmount = typedTotal === null ? round(subtotal * kdvRate / 100) : round(typedTotal - subtotal);
    return { items, subtotal, kdvRate, kdvAmount, total: round(subtotal + kdvAmount) };
}

/** What the backend reports for a year; months without amounts have no entries. */
export function yearSummary(year: number, amounts: Record<number, { income?: number; expense?: number }> = {}) {
    const totals = (income: number, expense: number) => ({ totalIncome: income, totalExpense: expense, netTotal: round(income - expense) });
    const months = Array.from({ length: 12 }, (_, index) => ({ income: 0, expense: 0, ...amounts[index + 1] }));
    const sum = (kind: 'income' | 'expense') => round(months.reduce((total, month) => total + month[kind], 0));
    return {
        year, ...totals(sum('income'), sum('expense')),
        monthlySummaries: months.map(({ income, expense }, index) => ({ year, month: index + 1, ...totals(income, expense) })),
    };
}

interface MockOptions {
    measuresFail?: boolean;
    pricingFails?: boolean;
}

/** Simulates the backend for one signed-in firm with one job and one measure of 4 units. */
export async function mockApi(page: Page, { measuresFail = false, pricingFails = false }: MockOptions = {}) {
    const measure = { measureId: 11, jobId: 5, quantity: 4, en: 1500, boy: 1200, drawingData: JSON.stringify(drawing) };
    const calls: string[] = [];
    const updates: { quantity: number; en: number; boy: number; drawingData: string }[] = [];
    page.on('dialog', dialog => void dialog.accept());

    // Browsers do not expose multipart bodies to tests, so record what is saved with the quote.
    await page.addInitScript(() => {
        const fields: Record<string, string> = {};
        const files: Blob[] = [];
        const append = FormData.prototype.append as (...args: unknown[]) => void;
        FormData.prototype.append = function (this: FormData, ...args: unknown[]) {
            if (typeof args[1] === 'string') fields[String(args[0])] = args[1];
            else files.push(args[1] as Blob);
            append.apply(this, args);
        };
        Object.assign(window, { savedQuoteFields: fields, savedQuoteFiles: files });
    });

    await page.route('**/api/**', async route => {
        const request = route.request();
        const { pathname, searchParams } = new URL(request.url());
        const path = pathname.replace('/api', '');
        const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
        calls.push(`${request.method()} ${path}`);

        if (path === '/auth/csrf') return json({ token: 'test' });
        if (path === '/refresh') return json({ userId: 2, username: 'demo', role: 'COMPANY_USER', mustChangePassword: false, accessToken: 'test', expiresAt: new Date(Date.now() + 900_000).toISOString() });
        if (path.startsWith('/customer/getById')) return json({ customerId: 1, firstName: 'Ayşe', lastName: 'Örnek', phoneNumber: '0' });
        if (path.startsWith('/job/getById')) return json({ jobId: 5, jobName: 'Mutfak', jobAddress: 'Adres', stateName: 'TEKLIF_VERILDI', customerId: 1 });
        if (path.startsWith('/measure/getByJobId')) return measuresFail ? json({}, 500) : json([measure]);
        if (path === '/measure/update/11') {
            const body = request.postDataJSON() as typeof updates[number];
            updates.push(body);
            measure.quantity = body.quantity;
            return json(measure);
        }
        if (path.startsWith('/rest/pvc-measure/calculate-job')) {
            const item = (productName: string, quantity: number, unit: string, unitPrice: number) => ({ productName, quantity, unit, unitPrice });
            const marble = Number(searchParams.get('marble'));
            return json({
                jobId: 5, jobName: 'Mutfak', customerName: 'Ayşe Örnek', quoteDate: '2026-12-23', kdvRates: [0, 1, 10, 20],
                pricing: price([
                    item('WIN70_BEYAZ', 10 * measure.quantity, 'mtul', 244), item('ISI_CAM', 5.4, 'm2', 234),
                    item('BALKON_KILIDI', 2, 'adet', 0), item('NAKLIYE', 1, 'adet', 1000),
                    ...(marble ? [item('MERMER', marble, 'm2', 100)] : []),
                ], Number(searchParams.get('kdvRate') ?? 20)),
            });
        }
        if (path === '/rest/pvc-measure/price-quote') {
            if (pricingFails) return json({}, 500);
            const { items, kdvRate, total } = request.postDataJSON() as { items: Parameters<typeof price>[0]; kdvRate: number; total: number | null };
            return json(price(items, kdvRate, total));
        }
        if (path.startsWith('/finance-entry/report/year/')) return json(yearSummary(Number(path.split('/').pop())));
        return json(request.method() === 'GET' ? [] : {});
    });

    return { calls, updates };
}
