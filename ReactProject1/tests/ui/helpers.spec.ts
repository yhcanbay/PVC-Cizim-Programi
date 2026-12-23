import { test, expect } from '@playwright/test';
import { formatCurrency, KDV_RATES, parseMoney, totalsFromSubtotal, totalsFromTotal } from '../../src/utils/money';
import { resizeWindow } from '../../src/utils/resizeWindow';
import type { Dolgu, ICizimParcasi, Kanat, Kasa, Kayit } from '../../src/types';
import { drawing } from './mockApi';

const kasa = drawing as unknown as Kasa;
const sameFrame = { profilRengi: kasa.profilRengi, profilSerisi: kasa.profilSerisi, profilTipi: kasa.profilTipi };

test('para girişi Türkçe ve düz yazımı aynı değere çevirir', () => {
    const valid: [string, number][] = [
        ['250.50', 250.5], ['250,50', 250.5], ['250.5', 250.5], ['250', 250], ['1.250', 1250], ['1.250,50', 1250.5],
        ['1,250.50', 1250.5], ['1250.50', 1250.5], ['12.345.678,90', 12345678.9], ['0.125', 0.13], ['0', 0],
        [' 1.250,50 ₺\n', 1250.5], ['250 TL', 250],
    ];
    for (const [text, amount] of valid) expect(parseMoney(text), text).toBe(amount);
    for (const text of ['', 'abc', '-5', '1.2.3', '12,34,5', '12.34,5', '1.250.5', '5 adet']) expect(parseMoney(text), text).toBeNull();
    for (const amount of [0, 0.05, 999.99, 1000, 1250.5, 1234567.89]) expect(parseMoney(formatCurrency(amount))).toBe(amount);
});

test('her KDV oranında ara toplam, KDV ve toplam kuruşu kuruşuna tutar', () => {
    const cents = (amount: number) => Math.round(amount * 100);
    for (const rate of KDV_RATES) {
        for (const amount of [0, 0.01, 1263.6000000000001, 8333.335, 99999.99]) {
            for (const totals of [totalsFromSubtotal(amount, rate), totalsFromTotal(amount, rate)]) {
                expect(cents(totals.subtotal) + cents(totals.kdvAmount)).toBe(cents(totals.total));
                for (const value of Object.values(totals)) expect(String(value)).toMatch(/^\d+(\.\d{1,2})?$/);
                // The backend accepts a difference of at most one kuruş.
                expect(Math.abs(totals.kdvAmount - totals.subtotal * rate / 100)).toBeLessThanOrEqual(0.01);
            }
        }
    }
    expect(totalsFromSubtotal(1000, 10)).toEqual({ subtotal: 1000, kdvAmount: 100, total: 1100 });
    expect(totalsFromTotal(10000, 20)).toEqual({ subtotal: 8333.33, kdvAmount: 1666.67, total: 10000 });
});

/** The rules the backend enforces on every saved drawing. */
function expectConsistent(part: ICizimParcasi, width: number, height: number) {
    expect([part.genislik, part.yukseklik]).toEqual([width, height]);
    expect(Number.isInteger(width) && Number.isInteger(height) && width >= 1 && height >= 1).toBe(true);
    if (part.tip === 'KASA' || part.tip === 'KANAT') expectConsistent((part as Kasa | Kanat).icerik, width, height);
    if (part.tip === 'KAYIT') {
        const { yon, splitOffset, oran, parca1, parca2 } = part as Kayit;
        const offset = splitOffset!;
        expect(oran > 0 && oran < 1).toBe(true);
        if (yon === 'DIKEY') { expectConsistent(parca1, offset, height); expectConsistent(parca2, width - offset, height); }
        else { expectConsistent(parca1, width, offset); expectConsistent(parca2, width, height - offset); }
    }
}

test('ölçü değişince bölme, kanat ve camlar korunur', () => {
    const before = structuredClone(kasa);
    for (const [width, height] of [[1510, 1200], [1500, 1777], [100, 100], [5000, 5000], [1333, 999]]) {
        expectConsistent(resizeWindow(kasa, width, height, sameFrame)!, width, height);
    }
    expect(kasa).toEqual(before);

    const resized = resizeWindow(kasa, 3000, 1200, { ...sameFrame, profilRengi: 'ANTRASIT' })!;
    const split = resized.icerik as Kayit;
    expect(split.splitOffset).toBe(1200);
    expect((split.parca1 as Kanat).pencereAcilimTipi).toBe('SAGA_CIFT');
    expect((split.parca2 as Dolgu).dolguTipi).toBe('ISICAM');
    expect(resized.profilRengi).toBe('ANTRASIT');
    expect(resizeWindow(kasa, 1500, 1200, sameFrame)).toEqual(kasa);
});

test('bölmelere yer kalmayan ölçü reddedilir', () => {
    const fill = (width: number): Dolgu => ({ id: `fill-${width}`, tip: 'DOLGU', genislik: width, yukseklik: 1000, dolguTipi: 'BOS' });
    const split = (id: string, width: number, splitOffset: number, parca1: ICizimParcasi, parca2: ICizimParcasi): Kayit =>
        ({ id, tip: 'KAYIT', genislik: width, yukseklik: 1000, yon: 'DIKEY', oran: splitOffset / width, splitOffset, parca1, parca2 });
    const narrow: Kasa = { ...kasa, genislik: 5000, yukseklik: 1000, icerik: split('outer', 5000, 10, split('inner', 10, 5, fill(5), fill(5)), fill(4990)) };
    expect(resizeWindow(narrow, 100, 1000, sameFrame)).toBeNull();
    expect(resizeWindow(narrow, 2500, 1000, sameFrame)).not.toBeNull();
});
