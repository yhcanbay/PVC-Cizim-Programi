import { test, expect } from '@playwright/test';
import { formatCurrency, parseMoney } from '../../src/utils/money';
import { addSash, changeFill, deletePart, findPath, newDrawing, splitFill } from '../../src/utils/drawingTree';
import { resizeWindow } from '../../src/utils/resizeWindow';
import type { CizimIcerigi, Dolgu, Kanat, Kasa, Kayit } from '../../src/types';
import { drawing } from './mockApi';

const kasa = drawing as unknown as Kasa;
const fillingOf = (drawing: Kasa, id: string) => (findPath(drawing.icerik, id)[0] as Dolgu).dolguTipi;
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

/** The rules the backend enforces on every saved drawing. */
function expectConsistent(part: Kasa | CizimIcerigi, width: number, height: number) {
    expect([part.genislik, part.yukseklik]).toEqual([width, height]);
    expect(Number.isInteger(width) && Number.isInteger(height) && width >= 1 && height >= 1).toBe(true);
    if (part.tip === 'KASA' || part.tip === 'KANAT') expectConsistent(part.icerik, width, height);
    if (part.tip === 'KAYIT') {
        const { yon, splitOffset, oran, parca1, parca2 } = part;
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

test('bölme, kanat ve dolgu yalnızca seçilen alanı değiştirir', () => {
    const empty = newDrawing(1500, 1200, sameFrame);
    expectConsistent(empty, 1500, 1200);
    const split = splitFill(empty, empty.icerik.id, 'YATAY', 400);
    expectConsistent(split, 1500, 1200);
    const { parca1: top, parca2: bottom, oran } = split.icerik as Kayit;
    expect([top.yukseklik, bottom.yukseklik, oran]).toEqual([400, 800, 400 / 1200]);

    const twice = splitFill(split, bottom.id, 'DIKEY', 500);
    expectConsistent(twice, 1500, 1200);
    const left = ((twice.icerik as Kayit).parca2 as Kayit).parca1;
    const sashed = addSash(twice, left.id, { kanatTipi: 'KAPI', kapiTipi: 'WC_SAGA' });
    expectConsistent(sashed, 1500, 1200);
    expect(findPath(sashed.icerik, left.id)).toEqual([]);
    const sash = ((sashed.icerik as Kayit).parca2 as Kayit).parca1 as Kanat;
    expect([sash.kanatTipi, sash.kapiTipi, sash.genislik]).toEqual(['KAPI', 'WC_SAGA', 500]);
    expect(findPath(sashed.icerik, sash.icerik.id).map(part => part.tip)).toEqual(['DOLGU', 'KANAT', 'KAYIT', 'KAYIT']);

    // The area keeps its id, so it can be changed again.
    const glazed = changeFill(changeFill(sashed, top.id, 'TEK_CAM'), top.id, 'LAMBIRI');
    expect(fillingOf(glazed, top.id)).toBe('LAMBIRI');
    expect(fillingOf(glazed, sash.icerik.id)).toBe('BOS');
    expect(fillingOf(sashed, top.id)).toBe('BOS');
});

/** The parts of a drawing from left to right, or top to bottom, as "filling width x height" with brackets around a sash. */
function parts(part: CizimIcerigi): string[] {
    if (part.tip === 'KAYIT') return [...parts(part.parca1), ...parts(part.parca2)];
    if (part.tip === 'KANAT') return parts(part.icerik).map(text => `[${text}]`);
    return [`${part.dolguTipi} ${part.genislik}x${part.yukseklik}`];
}

test('silinen kanadın içi kalır', () => {
    const { icerik } = deletePart(kasa, 'sash');
    expect(icerik).toEqual({ ...kasa.icerik, parca1: ((kasa.icerik as Kayit).parca1 as Kanat).icerik });
    expect(deletePart(kasa, 'left')).toEqual(kasa);
});

test('silinen kaydın iki yanı birleşir, diğer bölmeler yerinde kalır', () => {
    const same = changeFill(deletePart(kasa, 'sash'), 'left', 'ISICAM');
    expect(parts(deletePart(same, 'split').icerik)).toEqual(['ISICAM 1500x1200']);
    expect(parts(deletePart(kasa, 'split').icerik)).toEqual(['BOS 1500x1200']);

    // Four panes in each order of splitting: every slat can be deleted without moving the others.
    for (const yon of ['DIKEY', 'YATAY'] as const) {
        const along = (from: number, to: number) => yon === 'DIKEY' ? `${to - from}x1000` : `1000x${to - from}`;
        for (const order of [[250, 500, 750], [750, 500, 250], [500, 250, 750], [500, 750, 250], [250, 750, 500]]) {
            let window = newDrawing(1000, 1000, sameFrame);
            const slats = new Map<number, string>();
            const cut = (part: CizimIcerigi, start: number, at: number) => {
                if (part.tip === 'KAYIT') {
                    const middle = start + part.splitOffset!;
                    if (at < middle) cut(part.parca1, start, at); else cut(part.parca2, middle, at);
                    return;
                }
                window = splitFill(window, part.id, yon, at - start);
                slats.set(at, idAt(window.icerik, 0, at));
            };
            const idAt = (part: CizimIcerigi, start: number, at: number): string => {
                if (part.tip !== 'KAYIT') return '';
                const middle = start + part.splitOffset!;
                return at === middle ? part.id : at < middle ? idAt(part.parca1, start, at) : idAt(part.parca2, middle, at);
            };
            for (const at of order) cut(window.icerik, 0, at);
            for (const removed of order) {
                const left = deletePart(window, slats.get(removed)!);
                expectConsistent(left, 1000, 1000);
                const edges = [0, ...[250, 500, 750].filter(at => at !== removed), 1000];
                expect(parts(left.icerik), `${yon} ${order} - ${removed}`)
                    .toEqual(edges.slice(1).map((edge, index) => `BOS ${along(edges[index], edge)}`));
            }
        }
    }

    // A sash that does not touch the deleted slat stays.
    const three = splitFill(kasa, 'right', 'DIKEY', 300);
    const inner = ((three.icerik as Kayit).parca2 as Kayit);
    expect(parts(deletePart(three, inner.id).icerik)).toEqual(['[ISICAM 600x1200]', 'BOS 900x1200']);
    expect(parts(deletePart(addSash(three, inner.parca2.id, { kanatTipi: 'PENCERE', pencereAcilimTipi: 'VASISTAS' }), 'split').icerik))
        .toEqual(['BOS 900x1200', '[BOS 600x1200]']);
});

test('bölmelere yer kalmayan ölçü reddedilir', () => {
    const fill = (width: number): Dolgu => ({ id: `fill-${width}`, tip: 'DOLGU', genislik: width, yukseklik: 1000, dolguTipi: 'BOS' });
    const split = (id: string, width: number, splitOffset: number, parca1: CizimIcerigi, parca2: CizimIcerigi): Kayit =>
        ({ id, tip: 'KAYIT', genislik: width, yukseklik: 1000, yon: 'DIKEY', oran: splitOffset / width, splitOffset, parca1, parca2 });
    const narrow: Kasa = { ...kasa, genislik: 5000, yukseklik: 1000, icerik: split('outer', 5000, 10, split('inner', 10, 5, fill(5), fill(5)), fill(4990)) };
    expect(resizeWindow(narrow, 100, 1000, sameFrame)).toBeNull();
    expect(resizeWindow(narrow, 2500, 1000, sameFrame)).not.toBeNull();
});
