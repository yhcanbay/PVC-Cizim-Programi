import { useRef, useState } from 'react';
import { useToast } from '../components/ui/Toast';
import { MeasureService } from '../services/api';
import type { DtoJobQuote, QuotePricing } from '../types';

/** The quote on screen. The server does every calculation; edits stay on screen until it is saved as PDF. */
export function useQuote(jobId: number) {
    const toast = useToast();
    const [quote, setQuote] = useState<DtoJobQuote | null>(null);
    const [updating, setUpdating] = useState(false);
    // The last amounts the server calculated, and the total typed by hand if there is one.
    const confirmed = useRef<{ quote: DtoJobQuote | null; typedTotal: number | null }>({ quote: null, typedTotal: null });
    const typedTotal = useRef<number | null>(null);
    const latestRequest = useRef(0);

    const show = (next: DtoJobQuote, total: number | null) => {
        confirmed.current = { quote: next, typedTotal: total };
        typedTotal.current = total;
        setQuote(next);
    };

    /** Prices the saved drawings. Keeps the chosen VAT rate but not the edits made on the previous quote. */
    const prepare = async (areas: { marble?: number; plaster?: number }) => {
        latestRequest.current++;
        setUpdating(false);
        const response = await MeasureService.calculateJobQuote(jobId, { ...areas, kdvRate: quote?.pricing.kdvRate });
        show(response.data, null);
    };

    const change = async (edit: Partial<QuotePricing>, total: number | null) => {
        if (!quote) return;
        const request = ++latestRequest.current;
        const edited = { ...quote, pricing: { ...quote.pricing, ...edit } };
        typedTotal.current = total;
        setQuote(edited);
        setUpdating(true);
        try {
            const response = await MeasureService.priceQuote(edited.pricing, total);
            if (request === latestRequest.current) show({ ...edited, pricing: response.data }, total);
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
        /** A new unit price replaces a total typed by hand. */
        setUnitPrice: (index: number, unitPrice: number) => change({
            items: quote!.pricing.items.map((item, i) => i === index ? { ...item, unitPrice } : item),
        }, null),
        setKdvRate: (kdvRate: number) => change({ kdvRate }, typedTotal.current),
        setTotal: (total: number) => change({ total }, total),
    };
}
