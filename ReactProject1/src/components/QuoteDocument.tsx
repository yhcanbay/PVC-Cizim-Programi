import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DtoJobQuote, DtoPvcMeasure, Kasa } from '../types';
import { MeasureService, SavedQuoteService } from '../services/api';
import { DrawingThumbnail } from './DrawingThumbnail';
import html2pdf from 'html2pdf.js';

interface QuoteDocumentProps {
    quote: DtoJobQuote;
    includeDrawings?: boolean;
    companyInfo?: any;
    onQuoteSaved?: () => void;
}

export function QuoteDocument({ quote, includeDrawings, companyInfo, onQuoteSaved }: QuoteDocumentProps) {
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `Teklif_${quote.customerName.replace(/\s+/g, '_')}_${quote.jobName.replace(/\s+/g, '_')}`,
        pageStyle: `
            @page { size: A4 portrait; margin: 0; }
            body { margin: 0; background: #fff; }
            .quote-page { box-shadow: none !important; margin: 0 !important; }
            .drawing-card { break-inside: avoid; page-break-inside: avoid; }
        `,
    });

    const getProductDisplayName = (value: string): string => {
        const nameMap: { [key: string]: string } = {
            // Color-based Profiles
            'WIN60_BEYAZ': 'WİN60 PROFİLİ (BEYAZ)',
            'WIN60_KAHVERENGI': 'WİN60 PROFİLİ (KAHVERENGİ)',
            'WIN60_ANTRASIT': 'WİN60 PROFİLİ (ANTRASİT)',
            'WIN70_BEYAZ': 'WİN70 PROFİLİ (BEYAZ)',
            'WIN70_KAHVERENGI': 'WİN70 PROFİLİ (KAHVERENGİ)',
            'WIN70_ANTRASIT': 'WİN70 PROFİLİ (ANTRASİT)',
            'SURME_BEYAZ': 'SÜRMELİ PROFİL (BEYAZ)',
            'SURME_KAHVERENGI': 'SÜRMELİ PROFİL (KAHVERENGİ)',
            'SURME_ANTRASIT': 'SÜRMELİ PROFİL (ANTRASİT)',
            // Other products
            'DOGRAMA_PROFILI': 'DOĞRAMA PROFİLİ',
            'CIFT_ACILIM_AKSESUARI': 'ÇİFT AÇILIM AKSESUARI',
            'KAPI_PROFILI': 'KAPI PROFİLİ',
            'KILITLI_KAPI_KILIDI': 'KİLİTLİ KAPI KİLİDİ',
            'BALKON_KILIDI': 'BALKON KİLİDİ',
            'WC_KILIDI': 'WC KİLİDİ',
            'IC_KAPI_KILIDI': 'İÇ KAPI KİLİDİ',
            'VASISTAS_AKSESUARI': 'VASİSTAS AKSESUARI',
            'TEK_CAM': 'TEK CAM',
            'CIFT_CAM': 'ÇİFT CAM',
            'TEK_ACILIM_ISPANYOLET': 'TEK AÇILIM İSPANYOLET',
            'ISI_CAM': 'ISI CAM',
            'BUZLU_ISI_CAM': 'BUZLU ISI CAM',
            'BUZLU_TEK_CAM': 'BUZLU TEK CAM',
            'LAMBIRI': 'LAMBİRİ',
            'MONTAJ_MALZEMESI': 'MONTAJ MALZEMESİ',
            'SINERJI': 'SİNERJİ',
            'SIVA_TAMIRI': 'SIVA TAMİRİ',
            'BUZLU_CIFT_CAM': 'BUZLU ÇİFT CAM',
            'MERMER': 'MERMER',
            'NAKLIYE': 'NAKLİYE',
        };
        return nameMap[value] || value;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('tr-TR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric'
        });
    };

    const parseCurrencyInput = (value: string) => {
        const normalized = value
            .replace(/[^\d,.-]/g, '')
            .replace(/\./g, '')
            .replace(',', '.');

        return parseFloat(normalized);
    };

    const CURRENT_KDV_RATE = 20;

    const [items, setItems] = useState(quote.items);
    const [subtotal, setSubtotal] = useState(quote.subtotal);
    const [kdvAmount, setKdvAmount] = useState(quote.subtotal * (CURRENT_KDV_RATE / 100)); // Calculate based on new rate
    const [total, setTotal] = useState(quote.subtotal * (1 + CURRENT_KDV_RATE / 100)); // Calculate based on new rate
    const [measures, setMeasures] = useState<DtoPvcMeasure[]>([]);
    const [drawingScale, setDrawingScale] = useState(1);
    const [drawingsOnSeparatePage, setDrawingsOnSeparatePage] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [readyDrawingImages, setReadyDrawingImages] = useState<Set<number>>(new Set());

    // Use effect to sync if quote changes, but re-apply 20% rule
    useEffect(() => {
        setItems(quote.items);
        const newSub = quote.items.reduce((acc, item) => acc + item.totalPrice, 0); // Recalculate subtotal from items to be sure
        const newKdv = newSub * (CURRENT_KDV_RATE / 100);
        setSubtotal(newSub);
        setKdvAmount(newKdv);
        setTotal(newSub + newKdv);
    }, [quote]);

    // Fetch measures when includeDrawings is enabled
    useEffect(() => {
        const fetchMeasures = async () => {
            if (includeDrawings && quote.jobId) {
                try {
                    const response = await MeasureService.getByJobId(quote.jobId);
                    setMeasures(response.data);
                } catch (error) {
                    console.error('Error fetching measures:');
                }
            } else {
                setMeasures([]);
            }
        };
        fetchMeasures();
    }, [includeDrawings, quote.jobId]);

    const handleUnitPriceChange = (index: number, newPriceStr: string) => {
        const newPrice = parseCurrencyInput(newPriceStr);
        if (isNaN(newPrice)) return;

        const newItems = [...items];
        const item = { ...newItems[index] };
        item.unitPrice = newPrice;
        item.totalPrice = item.quantity * newPrice;
        newItems[index] = item;

        // Recalculate totals
        const newSubtotal = newItems.reduce((sum, i) => sum + i.totalPrice, 0);
        const newKdvAmount = newSubtotal * (CURRENT_KDV_RATE / 100);
        const newTotal = newSubtotal + newKdvAmount;

        setItems(newItems);
        setSubtotal(newSubtotal);
        setKdvAmount(newKdvAmount);
        setTotal(newTotal);
    };

    const handleTotalChange = (newTotalStr: string) => {
        const newTotal = parseCurrencyInput(newTotalStr);
        if (isNaN(newTotal)) return;

        // Reverse calculate subtotal and tax from the manual total
        // Total = Subtotal * (1 + rate/100)
        // Subtotal = Total / (1 + rate/100)
        const rateFactor = 1 + (CURRENT_KDV_RATE / 100);
        const newSubtotal = newTotal / rateFactor;
        const newKdvAmount = newTotal - newSubtotal;

        setTotal(newTotal);
        setSubtotal(newSubtotal);
        setKdvAmount(newKdvAmount);
    };

    const getDrawingObject = (drawingData?: string): Kasa | null => {
        if (!drawingData) return null;

        try {
            return JSON.parse(drawingData) as Kasa;
        } catch (error) {
            console.error('Error parsing drawing data:');
            return null;
        }
    };

    const drawingMeasures = useMemo(() => {
        if (!includeDrawings) return [];

        return measures
            .map((measure, index) => ({
                measure,
                drawingObj: getDrawingObject(measure.drawingData),
                measureNumber: index + 1,
            }))
            .filter((item): item is { measure: DtoPvcMeasure; drawingObj: Kasa; measureNumber: number } => Boolean(item.drawingObj));
    }, [includeDrawings, measures]);

    const drawingMeasuresKey = useMemo(
        () => drawingMeasures.map(({ measure }) => measure.measureId).join('|'),
        [drawingMeasures]
    );

    useEffect(() => {
        setReadyDrawingImages(new Set());
    }, [drawingMeasuresKey]);

    const handleDrawingImageReady = useCallback((measureNumber: number) => {
        setReadyDrawingImages((previous) => {
            if (previous.has(measureNumber)) return previous;

            const next = new Set(previous);
            next.add(measureNumber);
            return next;
        });
    }, []);

    const waitForPrintableAssets = async (root: HTMLElement) => {
        const images = Array.from(root.querySelectorAll('img'));

        await Promise.all(images.map((image) => {
            if (image.complete && image.naturalWidth > 0) {
                return Promise.resolve();
            }

            return new Promise<void>((resolve) => {
                image.addEventListener('load', () => resolve(), { once: true });
                image.addEventListener('error', () => resolve(), { once: true });
            });
        }));

        await new Promise<void>((resolve) => requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve());
        }));
    };

    const handleSaveQuote = async () => {
        if (!componentRef.current) return;
        if (includeDrawings && readyDrawingImages.size < drawingMeasures.length) {
            alert('Çizimler hazırlanıyor. Lütfen birkaç saniye sonra tekrar deneyin.');
            return;
        }
        
        setIsSaving(true);
        try {
            await waitForPrintableAssets(componentRef.current);

            const fileName = `teklif-${quote.jobName}.pdf`;
            const opt = {
                margin:       0,
                filename:     fileName,
                image:        { type: 'jpeg' as const, quality: 0.98 },
                html2canvas:  {
                    scale: 2,
                    backgroundColor: '#ffffff',
                    useCORS: true,
                    windowWidth: componentRef.current.scrollWidth
                },
                jsPDF:        { unit: 'mm' as const, format: 'a4', orientation: 'portrait' as const },
                pagebreak:    { mode: ['css', 'legacy'], avoid: ['.drawing-card'] }
            };

            const pdfBlob = await html2pdf().set(opt).from(componentRef.current).output('blob');
            
            const formData = new FormData();
            formData.append('file', pdfBlob, fileName);
            formData.append('jobId', String(quote.jobId));
            formData.append('quoteTitle', `${quote.customerName} - ${quote.jobName}`);
            formData.append('subtotal', String(subtotal));
            formData.append('kdvAmount', String(kdvAmount));
            formData.append('total', String(total));
            formData.append('includeDrawings', String(Boolean(includeDrawings)));
            formData.append('drawingScale', String(drawingScale));
            formData.append('drawingsOnSeparatePage', String(drawingsOnSeparatePage));

            await SavedQuoteService.save(formData);
            alert('Teklif başarıyla kaydedildi.');
            if (onQuoteSaved) {
                onQuoteSaved();
            }
        } catch (error) {
            console.error('Error saving quote:');
            alert('Teklif kaydedilirken hata oluştu.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            {/* Print Buton */}
            <div style={{
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: includeDrawings ? 'space-between' : 'flex-end',
                gap: '16px',
                flexWrap: 'wrap'
            }}>
                {includeDrawings && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        color: 'var(--text-main)',
                        fontWeight: 600,
                        flex: '1 1 520px',
                        maxWidth: '760px',
                        padding: '10px 14px',
                        backgroundColor: 'var(--card-bg)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px'
                    }}>
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flex: '1 1 300px'
                        }}>
                            <span style={{ whiteSpace: 'nowrap' }}>Çizim ölçeği</span>
                            <input
                                type="range"
                                min="0.6"
                                max="1.8"
                                step="0.1"
                                value={drawingScale}
                                onChange={(e) => setDrawingScale(Number(e.target.value))}
                                style={{ flex: 1, minWidth: '140px', cursor: 'pointer' }}
                            />
                            <span style={{
                                minWidth: '48px',
                                textAlign: 'right',
                                color: 'var(--text-secondary)'
                            }}>
                                %{Math.round(drawingScale * 100)}
                            </span>
                        </label>

                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            whiteSpace: 'nowrap',
                            cursor: 'pointer'
                        }}>
                            <input
                                type="checkbox"
                                checked={drawingsOnSeparatePage}
                                onChange={(e) => setDrawingsOnSeparatePage(e.target.checked)}
                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                            />
                            <span>Ayrı sayfada yazdır</span>
                        </label>
                    </div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={handleSaveQuote}
                        disabled={isSaving}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#10b981', // green color
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                            fontWeight: '600',
                            fontSize: '14px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            opacity: isSaving ? 0.7 : 1
                        }}
                    >
                        {isSaving ? 'Kaydediliyor...' : '💾 Bu Teklifi Kaydet'}
                    </button>

                    <button
                        onClick={() => handlePrint()}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: 'var(--primary-color)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        🖨️ PDF Olarak İndir/Yazdır
                    </button>
                </div>
            </div>

            {/* Yazdırılacak Belge */}
            <div ref={componentRef} className="quote-page">
                {/* Başlık ve Şirket Bilgileri */}
                <div style={{ marginBottom: '20px' }}>
                    {/* Üst Kısım: Şirket Adı ve Sağ Taraf Bilgileri */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            {companyInfo && (
                                <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                    {companyInfo.companyName}
                                </h1>
                            )}
                            {companyInfo && (
                                <div style={{ marginTop: '5px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: '500', color: '#000' }}>
                                        İletişim No: {companyInfo.companyPhoneNumber}
                                    </div>
                                    <div style={{ fontSize: '14px', fontWeight: '500', color: '#000', marginTop: '2px' }}>
                                        {companyInfo.companyAddress}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{ textAlign: 'right', fontSize: '14px' }}>
                            <div><strong>Rapor Tarihi:</strong> {formatDate(quote.quoteDate)}</div>
                            <div style={{ marginTop: '5px' }}><strong>Müşteri Adı:</strong> {quote.customerName}</div>
                            <div style={{ marginTop: '5px' }}><strong>İş:</strong> {quote.jobName}</div>
                        </div>
                    </div>

                    {/* Orta Kısım: Belge Başlığı */}
                    <div style={{ textAlign: 'center', marginTop: '25px', marginBottom: '10px' }}>
                        <h2 style={{
                            margin: 0,
                            fontSize: '20px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            textDecoration: 'underline'
                        }}>
                            MÜŞTERİ TEKLİF FORMU
                        </h2>
                    </div>
                </div>

                {/* Tablo */}
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginBottom: '20px',
                    fontSize: '12px'
                }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #000' }}>
                            <th style={{ padding: '8px 8px', textAlign: 'left', fontWeight: 'bold' }}>SATIŞ BİRİMİ</th>
                            <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 'bold' }}>MİKTARI</th>
                            <th style={{ padding: '8px 8px', textAlign: 'center', fontWeight: 'bold' }}>BİRİMİ</th>
                            <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 'bold' }}>BİRİM FİYATI</th>
                            <th style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 'bold' }}>TUTAR</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                <td style={{ padding: '5px 8px' }}>{getProductDisplayName(item.productName)}</td>
                                <td style={{ padding: '5px 8px', textAlign: 'right' }}>{formatCurrency(item.quantity)}</td>
                                <td style={{ padding: '5px 8px', textAlign: 'center' }}>{item.unit}</td>
                                <td style={{ padding: '5px 8px', textAlign: 'right' }}>
                                    <span
                                        contentEditable
                                        suppressContentEditableWarning
                                        onBlur={(e) => handleUnitPriceChange(index, e.currentTarget.innerText)}
                                        style={{
                                            display: 'inline-block',
                                            minWidth: '80px',
                                            padding: '2px',
                                            textAlign: 'right',
                                            border: '1px solid transparent',
                                            background: 'transparent',
                                            fontSize: 'inherit',
                                            fontFamily: 'inherit',
                                            lineHeight: 1.2,
                                            outline: 'none'
                                        }}
                                        className="editable-input"
                                    >
                                        {formatCurrency(item.unitPrice)}
                                    </span>
                                    <span style={{ marginLeft: '4px' }}>₺</span>
                                </td>
                                <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: '600' }}>{formatCurrency(item.totalPrice)} ₺</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Özet */}
                <div style={{ marginTop: '30px', marginLeft: 'auto', width: '300px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                        <span>TOPLAM :</span>
                        <span style={{ fontWeight: '600' }}>{formatCurrency(subtotal)} ₺</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                        <span>KDV % {CURRENT_KDV_RATE} :</span>
                        <span style={{ fontWeight: '600' }}>{formatCurrency(kdvAmount)} ₺</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '2px solid #000', marginTop: '5px', alignItems: 'center' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '16px' }}>TUTARI :</span>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <span
                                contentEditable
                                suppressContentEditableWarning
                                key={total}
                                onBlur={(e) => handleTotalChange(e.currentTarget.innerText)}
                                style={{
                                    display: 'inline-block',
                                    minWidth: '100px',
                                    padding: '4px',
                                    textAlign: 'right',
                                    border: '1px solid transparent',
                                    background: 'transparent',
                                    fontSize: '18px',
                                    fontWeight: 'bold',
                                    fontFamily: 'inherit',
                                    lineHeight: 1.2,
                                    outline: 'none'
                                }}
                                className="editable-input"
                            >
                                {formatCurrency(total)}
                            </span>
                            <span style={{ fontWeight: 'bold', fontSize: '18px', marginLeft: '4px' }}>₺</span>
                        </div>
                    </div>
                </div>

                {includeDrawings && drawingMeasures.length > 0 && (
                    <div className={`quote-drawings-section${drawingsOnSeparatePage ? ' separate-page' : ''}`}>
                        <h2 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '2px solid #333', paddingBottom: '10px' }}>
                            Ölçüm Çizimleri
                        </h2>

                        <div className="quote-drawings-grid">
                            {drawingMeasures.map(({ measure, drawingObj, measureNumber }) => {
                                const aspectRatio = measure.en / measure.boy;
                                const maxSize = 52 * drawingScale;

                                let drawingWidth = maxSize;
                                let drawingHeight = maxSize;

                                if (aspectRatio > 1) {
                                    drawingHeight = maxSize / aspectRatio;
                                } else {
                                    drawingWidth = maxSize * aspectRatio;
                                }

                                return (
                                    <DrawingThumbnail
                                        key={measure.measureId}
                                        drawingObj={drawingObj}
                                        width={drawingWidth}
                                        height={drawingHeight}
                                        measureNumber={measureNumber}
                                        measureWidth={measure.en}
                                        measureHeight={measure.boy}
                                        quantity={measure.quantity}
                                        onImageReady={handleDrawingImageReady}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}
