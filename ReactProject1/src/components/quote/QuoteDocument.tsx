import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import type { useQuote } from '../../hooks/useQuote';
import { SavedQuoteService } from '../../services/api';
import type { DtoCompanyInformation, DtoJobQuote, DtoPvcMeasure } from '../../types';
import { parseDrawing } from '../../utils/drawingTree';
import { printedProductName } from '../../utils/products';
import { createQuotePdf } from '../../utils/quotePdf';
import { useToast } from '../ui/Toast';
import type { DrawnMeasure } from './QuoteDrawings';
import { QuoteSheet } from './QuoteSheet';
import { QuoteToolbar } from './QuoteToolbar';
import './quote.css';

// Only quotes with drawings need the drawing library.
const QuoteDrawings = lazy(() => import('./QuoteDrawings'));

const PRINT_STYLE = `
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; background: #fff; }
    .quote-page { box-shadow: none !important; margin: 0 !important; }
    .drawing-card { break-inside: avoid; page-break-inside: avoid; }
`;

interface QuoteDocumentProps extends Pick<ReturnType<typeof useQuote>, 'updating' | 'markKept' | 'setUnitPrice' | 'setKdvRate' | 'setTotal'> {
    quote: DtoJobQuote;
    /** The measures whose drawings are printed, or null for a quote without drawings. */
    measures: DtoPvcMeasure[] | null;
    companyInfo: DtoCompanyInformation | null;
}

/** Measures that have a readable drawing. */
function drawnMeasures(measures: DtoPvcMeasure[]): DrawnMeasure[] {
    return measures.flatMap((measure, index) => {
        const drawing = parseDrawing(measure.drawingData);
        return drawing ? [{ measure, drawing, number: index + 1 }] : [];
    });
}

export function QuoteDocument({
    quote, measures, companyInfo, updating, markKept, setUnitPrice, setKdvRate, setTotal,
}: QuoteDocumentProps) {
    const toast = useToast();
    const sheet = useRef<HTMLDivElement>(null);
    const drawings = useMemo(() => drawnMeasures(measures ?? []), [measures]);
    const [readyDrawings, setReadyDrawings] = useState<ReadonlySet<number>>(new Set());
    const [drawingOptions, setDrawingOptions] = useState({ scale: 1, separatePage: false });
    const [saving, setSaving] = useState(false);
    const { items, subtotal, kdvRate, kdvAmount, total } = quote.pricing;
    const unpriced = items.filter(item => item.unitPrice <= 0);

    const print = useReactToPrint({
        contentRef: sheet,
        documentTitle: `Teklif_${quote.customerName}_${quote.jobName}`.replace(/\s+/g, '_'),
        pageStyle: PRINT_STYLE,
        onAfterPrint: markKept,
    });

    useEffect(() => setReadyDrawings(new Set()), [drawings]);

    const markReady = useCallback(
        (measureNumber: number) => setReadyDrawings(ready => new Set(ready).add(measureNumber)),
        []
    );

    const save = async () => {
        if (!sheet.current) return;
        if (readyDrawings.size < drawings.length) {
            toast.error('Çizimler hazırlanıyor. Lütfen birkaç saniye sonra tekrar deneyin.');
            return;
        }

        setSaving(true);
        try {
            const fileName = `teklif-${quote.jobName}.pdf`;
            const formData = new FormData();
            formData.append('file', await createQuotePdf(sheet.current, fileName), fileName);
            formData.append('jobId', String(quote.jobId));
            formData.append('quoteTitle', `${quote.customerName} - ${quote.jobName}`);
            formData.append('subtotal', String(subtotal));
            formData.append('kdvAmount', String(kdvAmount));
            formData.append('total', String(total));
            formData.append('includeDrawings', String(measures !== null));
            formData.append('drawingScale', String(drawingOptions.scale));
            formData.append('drawingsOnSeparatePage', String(drawingOptions.separatePage));

            await SavedQuoteService.save(formData);
            markKept();
            toast.success('Teklif başarıyla kaydedildi.');
        } catch {
            console.error('Error saving quote');
            toast.error('Teklif kaydedilirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <QuoteToolbar
                kdvRate={kdvRate}
                kdvRates={quote.kdvRates}
                onKdvRateChange={setKdvRate}
                drawingOptions={measures && drawingOptions}
                onDrawingOptionsChange={setDrawingOptions}
                saving={saving}
                disabled={updating}
                onSave={save}
                onPrint={print}
            />

            {unpriced.length > 0 && (
                <div role="alert" className="notice notice-warning">
                    <strong>Fiyatı olmayan ürün var:</strong> {unpriced.map(item => printedProductName(item.productName)).join(', ')}.
                    {' '}Bu satırlar toplama 0,00 ₺ olarak girdi. Birim fiyatı aşağıdaki tabloda üzerine tıklayarak girebilirsiniz.
                </div>
            )}

            <p className="quote-hint">Mavi kutudaki birim fiyatları ve genel toplamı üzerine tıklayıp değiştirebilirsiniz.</p>
            <div className="quote-scroll">
                <QuoteSheet
                    ref={sheet}
                    quote={quote}
                    companyInfo={companyInfo}
                    onUnitPriceChange={setUnitPrice}
                    onTotalChange={setTotal}
                >
                    {drawings.length > 0 && (
                        <Suspense fallback={null}>
                            <QuoteDrawings drawings={drawings} options={drawingOptions} onImageReady={markReady} />
                        </Suspense>
                    )}
                </QuoteSheet>
            </div>
        </div>
    );
}
