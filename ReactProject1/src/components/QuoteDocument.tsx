import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DtoJobQuote, DtoPvcMeasure, Kasa } from '../types';
import { MeasureService, SavedQuoteService } from '../services/api';
import { DrawingThumbnail } from './DrawingThumbnail';
import { EditableAmount } from './EditableAmount';
import { formatCurrency, KDV_RATES, roundMoney, totalsFromSubtotal, totalsFromTotal } from '../utils/money';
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
            'KAPI_PROFILI_BEYAZ': 'KAPI PROFİLİ (BEYAZ)',
            'KAPI_PROFILI_KAHVERENGI': 'KAPI PROFİLİ (KAHVERENGİ)',
            'KAPI_PROFILI_ANTRASIT': 'KAPI PROFİLİ (ANTRASİT)',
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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric'
        });
    };

    const [items, setItems] = useState(quote.items);
    const [kdvRate, setKdvRate] = useState(quote.kdvRate);
    const [manualTotal, setManualTotal] = useState<number | null>(null);
    const { subtotal, kdvAmount, total } = manualTotal !== null
        ? totalsFromTotal(manualTotal, kdvRate)
        : totalsFromSubtotal(items.reduce((sum, item) => sum + item.totalPrice, 0), kdvRate);
    const unpricedItems = items.filter(item => item.unitPrice <= 0);
    const [measures, setMeasures] = useState<DtoPvcMeasure[]>([]);
    const [drawingScale, setDrawingScale] = useState(1);
    const [drawingsOnSeparatePage, setDrawingsOnSeparatePage] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [readyDrawingImages, setReadyDrawingImages] = useState<Set<number>>(new Set());

    // A newly prepared quote replaces the manual edits made on the previous one
    useEffect(() => {
        setItems(quote.items);
        setManualTotal(null);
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
    }, [includeDrawings, quote]);

    const handleUnitPriceChange = (index: number, unitPrice: number) => {
        setItems(items.map((item, i) => i === index
            ? { ...item, unitPrice, totalPrice: roundMoney(item.quantity * unitPrice) }
            : item));
        setManualTotal(null);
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
                justifyContent: 'space-between',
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

                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)', fontWeight: 600 }}>
                    KDV oranı
                    <select
                        value={kdvRate}
                        onChange={(e) => setKdvRate(Number(e.target.value))}
                        style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--text-main)',
                            fontSize: '14px',
                            cursor: 'pointer'
                        }}
                    >
                        {KDV_RATES.map(rate => <option key={rate} value={rate}>%{rate}</option>)}
                    </select>
                </label>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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

            {unpricedItems.length > 0 && (
                <div role="alert" style={{
                    marginBottom: '20px',
                    padding: '14px 16px',
                    backgroundColor: '#fef3c7',
                    color: '#78350f',
                    border: '1px solid #f59e0b',
                    borderRadius: '10px'
                }}>
                    <strong>Fiyatı olmayan ürün var:</strong> {unpricedItems.map(item => getProductDisplayName(item.productName)).join(', ')}.
                    {' '}Bu satırlar toplama 0,00 ₺ olarak girdi. Birim fiyatı aşağıdaki tabloda üzerine tıklayarak girebilirsiniz.
                </div>
            )}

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
                                    <EditableAmount
                                        value={item.unitPrice}
                                        label={`${getProductDisplayName(item.productName)} birim fiyatı`}
                                        onChange={(price) => handleUnitPriceChange(index, price)}
                                        style={{ minWidth: '80px' }}
                                    />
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
                        <span>KDV % {kdvRate} :</span>
                        <span style={{ fontWeight: '600' }}>{formatCurrency(kdvAmount)} ₺</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '2px solid #000', marginTop: '5px', alignItems: 'center' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '16px' }}>TUTARI :</span>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <EditableAmount
                                value={total}
                                label="Genel toplam"
                                onChange={setManualTotal}
                                style={{ minWidth: '100px', padding: '4px', fontSize: '18px', fontWeight: 'bold' }}
                            />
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
