/** What the user chose to have in the quote of a job. */
export interface QuoteOptions {
    plaster: boolean;
    plasterArea: number;
    marble: boolean;
    marbleArea: number;
    drawings: boolean;
    /** Left out until the user chooses another rate than the usual one. */
    kdvRate?: number;
}

const NOTHING: QuoteOptions = { plaster: false, plasterArea: 0, marble: false, marbleArea: 0, drawings: false };
const key = (jobId: number) => `quoteOptions-${jobId}`;

// Kept until the tab is closed, so the choices are still there after a refresh or after a drawing was corrected.

export function loadQuoteOptions(jobId: number): QuoteOptions {
    const stored = sessionStorage.getItem(key(jobId));
    return stored ? { ...NOTHING, ...JSON.parse(stored) } : NOTHING;
}

export const saveQuoteOptions = (jobId: number, options: QuoteOptions) =>
    sessionStorage.setItem(key(jobId), JSON.stringify(options));
