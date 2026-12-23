import type { CizimIcerigi, FrameOptions, Kasa } from '../types';

/** Thrown when a split has no room left for two parts of at least 1 mm. */
class TooSmallError extends Error { }

function fit(part: CizimIcerigi, width: number, height: number): CizimIcerigi {
    const size = { genislik: width, yukseklik: height };

    if (part.tip === 'KAYIT') {
        const vertical = part.yon === 'DIKEY';
        const oldLength = vertical ? part.genislik : part.yukseklik;
        const length = vertical ? width : height;
        if (length < 2) throw new TooSmallError();

        const ratio = part.splitOffset !== undefined ? part.splitOffset / oldLength : part.oran;
        const splitOffset = Math.min(length - 1, Math.max(1, Math.round(length * ratio)));
        const rest = length - splitOffset;
        return {
            ...part,
            ...size,
            splitOffset,
            oran: splitOffset / length,
            parca1: vertical ? fit(part.parca1, splitOffset, height) : fit(part.parca1, width, splitOffset),
            parca2: vertical ? fit(part.parca2, rest, height) : fit(part.parca2, width, rest),
        };
    }

    if (part.tip === 'KANAT') return { ...part, ...size, icerik: fit(part.icerik, width, height) };
    return { ...part, ...size };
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
            ...options,
            genislik: width,
            yukseklik: height,
            icerik: fit(kasa.icerik, width, height),
        };
    } catch (error) {
        if (error instanceof TooSmallError) return null;
        throw error;
    }
}
