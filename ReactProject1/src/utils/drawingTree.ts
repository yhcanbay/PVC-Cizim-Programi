import { v4 as uuid } from 'uuid';
import type { CizimIcerigi, Dolgu, DolguTipi, FrameOptions, Kanat, Kasa, Kayit } from '../types';

/*
 * Changes to a drawing. Every function returns a new drawing and leaves the old one as it is,
 * so earlier versions can be shown again by undo.
 */

const emptyFill = (genislik: number, yukseklik: number): Dolgu =>
    ({ id: uuid(), tip: 'DOLGU', genislik, yukseklik, dolguTipi: 'BOS' });

/** An empty frame. */
export function newDrawing(genislik: number, yukseklik: number, options: FrameOptions): Kasa {
    return { id: uuid(), tip: 'KASA', genislik, yukseklik, ...options, icerik: emptyFill(genislik, yukseklik) };
}

export function findFill(part: Kasa | CizimIcerigi, id: string): Dolgu | null {
    switch (part.tip) {
        case 'DOLGU': return part.id === id ? part : null;
        case 'KAYIT': return findFill(part.parca1, id) ?? findFill(part.parca2, id);
        default: return findFill(part.icerik, id);
    }
}

function replaceFill(part: CizimIcerigi, id: string, replacement: (fill: Dolgu) => CizimIcerigi): CizimIcerigi {
    switch (part.tip) {
        case 'DOLGU': return part.id === id ? replacement(part) : part;
        case 'KAYIT': return {
            ...part,
            parca1: replaceFill(part.parca1, id, replacement),
            parca2: replaceFill(part.parca2, id, replacement),
        };
        case 'KANAT': return { ...part, icerik: replaceFill(part.icerik, id, replacement) };
    }
}

const edit = (kasa: Kasa, id: string, replacement: (fill: Dolgu) => CizimIcerigi): Kasa =>
    ({ ...kasa, icerik: replaceFill(kasa.icerik, id, replacement) });

export const changeFill = (kasa: Kasa, id: string, dolguTipi: DolguTipi) =>
    edit(kasa, id, fill => ({ ...fill, dolguTipi }));

/** Divides an area; the offset is in mm from the top (YATAY) or from the left (DIKEY). */
export const splitFill = (kasa: Kasa, id: string, yon: Kayit['yon'], splitOffset: number) =>
    edit(kasa, id, ({ genislik, yukseklik }) => ({
        id: uuid(),
        tip: 'KAYIT',
        genislik,
        yukseklik,
        yon,
        splitOffset,
        oran: splitOffset / (yon === 'YATAY' ? yukseklik : genislik),
        parca1: yon === 'YATAY' ? emptyFill(genislik, splitOffset) : emptyFill(splitOffset, yukseklik),
        parca2: yon === 'YATAY' ? emptyFill(genislik, yukseklik - splitOffset) : emptyFill(genislik - splitOffset, yukseklik),
    }));

export type SashOptions = Pick<Kanat, 'kanatTipi' | 'pencereAcilimTipi' | 'kapiTipi'>;

/** Turns an area into a window or door that opens. */
export const addSash = (kasa: Kasa, id: string, options: SashOptions) =>
    edit(kasa, id, ({ genislik, yukseklik }) => ({
        id: uuid(), tip: 'KANAT', genislik, yukseklik, ...options, icerik: emptyFill(genislik, yukseklik),
    }));
