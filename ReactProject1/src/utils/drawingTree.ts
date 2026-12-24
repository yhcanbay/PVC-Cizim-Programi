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

/** A saved drawing, or null when there is none that can be read. */
export function parseDrawing(drawingData: string | undefined): Kasa | null {
    if (!drawingData) return null;
    try {
        return JSON.parse(drawingData);
    } catch {
        console.error('Error parsing drawing data');
        return null;
    }
}

/** A part followed by the sashes and slats around it, from the inside out. Empty when there is no such part. */
export function findPath(part: CizimIcerigi, id: string): CizimIcerigi[] {
    if (part.id === id) return [part];
    const children = part.tip === 'KAYIT' ? [part.parca1, part.parca2] : part.tip === 'KANAT' ? [part.icerik] : [];
    for (const child of children) {
        const path = findPath(child, id);
        if (path.length > 0) return [...path, part];
    }
    return [];
}

function replace(part: CizimIcerigi, id: string, replacement: (part: CizimIcerigi) => CizimIcerigi): CizimIcerigi {
    if (part.id === id) return replacement(part);
    switch (part.tip) {
        case 'DOLGU': return part;
        case 'KAYIT': return {
            ...part,
            parca1: replace(part.parca1, id, replacement),
            parca2: replace(part.parca2, id, replacement),
        };
        case 'KANAT': return { ...part, icerik: replace(part.icerik, id, replacement) };
    }
}

const edit = (kasa: Kasa, id: string, replacement: (part: CizimIcerigi) => CizimIcerigi): Kasa =>
    ({ ...kasa, icerik: replace(kasa.icerik, id, replacement) });

export const changeFill = (kasa: Kasa, id: string, dolguTipi: DolguTipi) =>
    edit(kasa, id, part => part.tip === 'DOLGU' ? { ...part, dolguTipi } : part);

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

const lengthAlong = (part: CizimIcerigi, yon: Kayit['yon']) => yon === 'YATAY' ? part.yukseklik : part.genislik;

/**
 * Makes one area of the two areas that touch where a slat was. Parallel slats further away keep their
 * place, so deleting the first slat of a window with three panes leaves the third pane as it is.
 */
function join(first: CizimIcerigi, second: CizimIcerigi, yon: Kayit['yon']): CizimIcerigi {
    const length = lengthAlong(first, yon) + lengthAlong(second, yon);
    const size = yon === 'YATAY'
        ? { genislik: first.genislik, yukseklik: length }
        : { genislik: length, yukseklik: first.yukseklik };

    if (second.tip === 'KAYIT' && second.yon === yon) {
        const splitOffset = lengthAlong(first, yon) + lengthAlong(second.parca1, yon);
        return { ...second, ...size, splitOffset, oran: splitOffset / length, parca1: join(first, second.parca1, yon) };
    }
    if (first.tip === 'KAYIT' && first.yon === yon) {
        const splitOffset = lengthAlong(first.parca1, yon);
        return { ...first, ...size, splitOffset, oran: splitOffset / length, parca2: join(first.parca2, second, yon) };
    }
    if (first.tip === 'DOLGU' && second.tip === 'DOLGU' && first.dolguTipi === second.dolguTipi) return { ...first, ...size };
    return emptyFill(size.genislik, size.yukseklik);
}

/** Deletes a sash but not what is inside it, or a slat, which joins the areas next to it. */
export const deletePart = (kasa: Kasa, id: string) =>
    edit(kasa, id, part => {
        switch (part.tip) {
            case 'KANAT': return part.icerik;
            case 'KAYIT': return join(part.parca1, part.parca2, part.yon);
            case 'DOLGU': return part;
        }
    });
