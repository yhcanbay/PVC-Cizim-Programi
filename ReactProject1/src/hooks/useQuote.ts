import { useCallback, useRef, useState } from 'react';
import { useToast } from '../components/ui/Toast';
import { MeasureService } from '../services/api';
import type { DtoJobQuote, QuotePricing } from '../types';
import { loadQuoteOptions, saveQuoteOptions } from '../utils/quoteOptions';

/** The quote on screen. The server does every calculation; edits stay on screen until it is saved as PDF. */
export function useQuote(jobId: number) {
    const toast = useToast();
    const [quote, setQuote] = useState<DtoJobQuote | null>(null);
    const [updating, setUpdating] = useState(false);
    const [edited, setEdited] = useState(false);
    // The last amounts the server calculated, and the total typed by hand if there is one.
    const confirmed = useRef<{ quote: DtoJobQuote | null; typedTotal: number | null }>({ quote: null, typedTotal: null });
    const typedTotal = useRef<number | null>(null);
    const latestRequest = useRef(0);

    const show = useCallback((next: DtoJobQuote, total: number | null) => {
        confirmed.current = { quote: next, typedTotal: total };
        typedTotal.current = total;
        setQuote(next);
    }, []);

    /** Prices the saved drawings with the options chosen for the job. Edits made on the previous quote are lost. */
    const prepare = useCallback(async () => {
        const request = ++latestRequest.current;
        setUpdating(false);
        const { marble, marbleArea, plaster, plasterArea, kdvRate } = loadQuoteOptions(jobId);
        const response = await MeasureService.calculateJobQuote(jobId, {
            marble: marble && marbleArea > 0 ? marbleArea : undefined,
            plaster: plaster && plasterArea > 0 ? plasterArea : undefined,
            kdvRate,
        });
        if (request !== latestRequest.current) return;
        show(response.data, null);
        setEdited(false);
    }, [jobId, show]);

    const change = async (edit: Partial<QuotePricing>, total: number | null) => {
        if (!quote) return;
        const request = ++latestRequest.current;
        const changed = { ...quote, pricing: { ...quote.pricing, ...edit } };
        typedTotal.current = total;
        setQuote(changed);
        setUpdating(true);
        try {
            const response = await MeasureService.priceQuote(changed.pricing, total);
            if (request !== latestRequest.current) return;
            show({ ...changed, pricing: response.data }, total);
            saveQuoteOptions(jobId, { ...loadQuoteOptions(jobId), kdvRate: response.data.kdvRate });
        } catch {
            if (request !== latestRequest.current) return;
            typedTotal.current = confirmed.current.typedTotal;
            setQuote(confirmed.current.quote);
            toast.error('Tutarlar hesaplanamadı, son değişiklik geri alındı.');
        } finally {
            if (request === latestRequest.current) setUpdating(false);
        }
    };

    return {
        quote,
        /** True while the totals on screen wait for the server. */
        updating,
        prepare,
        /** Whether amounts typed by the user would be lost; the VAT rate is remembered. */
        edited,
        /** Called when the quote has been saved or printed. */
        markKept: () => setEdited(false),
        /** A new unit price replaces a total typed by hand. */
        setUnitPrice: (index: number, unitPrice: number) => {
            setEdited(true);
            return change({ items: quote!.pricing.items.map((item, i) => i === index ? { ...item, unitPrice } : item) }, null);
        },
        setKdvRate: (kdvRate: number) => change({ kdvRate }, typedTotal.current),
        setTotal: (total: number) => {
            setEdited(true);
            return change({ total }, total);
        },
    };
}
