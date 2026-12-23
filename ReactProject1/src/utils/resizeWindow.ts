import { Dolgu, ICizimParcasi, Kanat, Kasa, Kayit } from '../types';

type FrameOptions = Pick<Kasa, 'profilRengi' | 'profilSerisi' | 'profilTipi'>;

/** Thrown when a split has no room left for two parts of at least 1 mm. */
class TooSmallError extends Error { }

function fit(part: ICizimParcasi, width: number, height: number): ICizimParcasi {
    const size = { genislik: width, yukseklik: height };

    if (part.tip === 'KAYIT') {
        const kayit = part as Kayit;
        const vertical = kayit.yon === 'DIKEY';
        const oldLength = vertical ? kayit.genislik : kayit.yukseklik;
        const length = vertical ? width : height;
        if (length < 2) throw new TooSmallError();

        const ratio = kayit.splitOffset !== undefined ? kayit.splitOffset / oldLength : kayit.oran;
        const splitOffset = Math.min(length - 1, Math.max(1, Math.round(length * ratio)));
        const rest = length - splitOffset;
        return {
            ...kayit,
            ...size,
            splitOffset,
            oran: splitOffset / length,
            parca1: vertical ? fit(kayit.parca1, splitOffset, height) : fit(kayit.parca1, width, splitOffset),
            parca2: vertical ? fit(kayit.parca2, rest, height) : fit(kayit.parca2, width, rest),
        } as Kayit;
    }

    if (part.tip === 'KANAT') {
        const kanat = part as Kanat;
        return { ...kanat, ...size, icerik: fit(kanat.icerik, width, height) } as Kanat;
    }

    return { ...part, ...size } as Dolgu;
}

/**
 * Changes the outer size and frame options while keeping every split, sash and glass.
 * Splits keep their proportion, in whole millimetres. Returns null when the new size
 * is too small for the existing splits.
 */
export function resizeWindow(kasa: Kasa, width: number, height: number, options: FrameOptions): Kasa | null {
    try {
        return {
            ...kasa,
            profilRengi: options.profilRengi,
            profilSerisi: options.profilSerisi,
            profilTipi: options.profilTipi,
            genislik: width,
            yukseklik: height,
            icerik: fit(kasa.icerik, width, height),
        };
    } catch (error) {
        if (error instanceof TooSmallError) return null;
        throw error;
    }
}
