import { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DtoJobQuote, DtoPvcMeasure, Kasa } from '../types';
import { MeasureService } from '../services/api';
import { Stage, Layer } from 'react-konva';
import { WindowRenderer } from './WindowRenderer';

interface QuoteDocumentProps {
    quote: DtoJobQuote;
    includeDrawings?: boolean;
}

export function QuoteDocument({ quote, includeDrawings }: QuoteDocumentProps) {
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `Teklif_${quote.customerName.replace(/\s+/g, '_')}_${quote.jobName.replace(/\s+/g, '_')}`,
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

    const CURRENT_KDV_RATE = 20;

    const [items, setItems] = useState(quote.items);
    const [subtotal, setSubtotal] = useState(quote.subtotal);
    const [kdvAmount, setKdvAmount] = useState(quote.subtotal * (CURRENT_KDV_RATE / 100)); // Calculate based on new rate
    const [total, setTotal] = useState(quote.subtotal * (1 + CURRENT_KDV_RATE / 100)); // Calculate based on new rate
    const [measures, setMeasures] = useState<DtoPvcMeasure[]>([]);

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
                    console.error('Error fetching measures:', error);
                }
            } else {
                setMeasures([]);
            }
        };
        fetchMeasures();
    }, [includeDrawings, quote.jobId]);

    const handleUnitPriceChange = (index: number, newPriceStr: string) => {
        const newPrice = parseFloat(newPriceStr.replace(',', '.')); // Basic parsing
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
        const newTotal = parseFloat(newTotalStr.replace(',', '.'));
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

    return (
        <div>
            {/* Print Buton */}
            <div style={{ marginBottom: '20px', textAlign: 'right' }}>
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

            {/* Yazdırılacak Belge */}
            <div ref={componentRef} style={{
                backgroundColor: 'white',
                padding: '40px',
                fontFamily: 'Arial, sans-serif',
                color: '#000'
            }}>
                {/* Başlık */}
                <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>MÜŞTERİ TEKLİF FİYATI</h1>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '14px' }}>
                        <div><strong>Rapor Tarihi:</strong> {formatDate(quote.quoteDate)}</div>
                        <div style={{ marginTop: '5px' }}><strong>Müşteri Adı:</strong> {quote.customerName}</div>
                        <div style={{ marginTop: '5px' }}><strong>İş:</strong> {quote.jobName}</div>
                    </div>
                </div>

                {/* Tablo */}
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginBottom: '20px',
                    fontSize: '14px'
                }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #000' }}>
                            <th style={{ padding: '12px 8px', textAlign: 'left', fontWeight: 'bold' }}>SATIŞ BİRİMİ</th>
                            <th style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>MİKTARI</th>
                            <th style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold' }}>BİRİMİ</th>
                            <th style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>BİRİM FİYATI</th>
                            <th style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 'bold' }}>TUTAR</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                <td style={{ padding: '10px 8px' }}>{getProductDisplayName(item.productName)}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatCurrency(item.quantity)}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'center' }}>{item.unit}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                                    <input
                                        type="number"
                                        step="0.01"
                                        defaultValue={item.unitPrice}
                                        onBlur={(e) => handleUnitPriceChange(index, e.target.value)}
                                        style={{
                                            width: '80px',
                                            padding: '4px',
                                            textAlign: 'right',
                                            border: '1px solid transparent',
                                            background: 'transparent',
                                            fontSize: 'inherit',
                                            fontFamily: 'inherit'
                                        }}
                                        className="editable-input"
                                    />
                                    <span style={{ marginLeft: '4px' }}>₺</span>
                                </td>
                                <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: '600' }}>{formatCurrency(item.totalPrice)} ₺</td>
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
                            <input
                                type="number"
                                step="0.01"
                                key={total} // Force re-render on external update
                                defaultValue={total.toFixed(2)}
                                onBlur={(e) => handleTotalChange(e.target.value)}
                                style={{
                                    width: '100px',
                                    padding: '4px',
                                    textAlign: 'right',
                                    border: '1px solid transparent',
                                    background: 'transparent',
                                    fontSize: '18px',
                                    fontWeight: 'bold',
                                    fontFamily: 'inherit'
                                }}
                                className="editable-input"
                            />
                            <span style={{ fontWeight: 'bold', fontSize: '18px', marginLeft: '4px' }}>₺</span>
                        </div>
                    </div>
                </div>

                {includeDrawings && measures.length > 0 && (
                    <div style={{ marginTop: '50px', pageBreakBefore: 'always' }}>
                        <h2 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '2px solid #333', paddingBottom: '10px' }}>
                            Ölçüm Çizimleri
                        </h2>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '30px',
                            marginTop: '20px'
                        }}>
                            {measures.map((measure, index) => {
                                const drawingObj: Kasa | null = measure.drawingData
                                    ? JSON.parse(measure.drawingData)
                                    : null;

                                if (!drawingObj) return null;

                                // Maksimum boyut 250px
                                const aspectRatio = measure.en / measure.boy;
                                // Canvas boyutunu hesapla - Max width/height limit
                                const maxSize = 350; // Thumbnail boyutu artırıldı
                                let canvasWidth = maxSize;
                                let canvasHeight = maxSize;

                                if (aspectRatio > 1) {
                                    canvasHeight = maxSize / aspectRatio;
                                } else {
                                    canvasWidth = maxSize * aspectRatio;
                                }

                                // Scale hesapla - %75 zoom efekti (daha büyük görünüm)
                                const ZOOM_FACTOR = 0.75;
                                const scale = (canvasWidth / measure.en) * ZOOM_FACTOR;

                                // Icon scale calculation: Inverse of scale to keep icons at 1x visible size (e.g. 20-25px)
                                // We clamp it at minimum 1 to prevent tiny icons if scale is > 1 (unlikely here but safe)
                                const iconScale = Math.max(1, 1 / scale);

                                // Ortalamak için offset hesapla
                                // (1 - ZOOM_FACTOR) / 2 = Kenar boşluk oranı (screen space)
                                // Bunu local space'e çevirmek için scale'e bölmeliyiz:
                                // VEYA daha basit: (measure.en * (1 - ZOOM_FACTOR) / 2) değil, çünkü Stage scale ediliyor.
                                // Doğru formül: measure.en * ((1/ZOOM_FACTOR) - 1) / 2
                                const offsetFactor = (1 - ZOOM_FACTOR) / (2 * ZOOM_FACTOR);
                                const offsetX = measure.en * offsetFactor;
                                const offsetY = measure.boy * offsetFactor;

                                return (
                                    <div key={measure.measureId} style={{
                                        border: '1px solid #ddd',
                                        padding: '15px',
                                        borderRadius: '8px',
                                        backgroundColor: '#f9f9f9'
                                    }}>
                                        <div style={{
                                            marginBottom: '10px',
                                            fontSize: '14px',
                                            fontWeight: 'bold'
                                        }}>
                                            Ölçü #{index + 1}
                                        </div>

                                        <Stage width={canvasWidth} height={canvasHeight} scaleX={scale} scaleY={scale}>
                                            <Layer>
                                                <WindowRenderer
                                                    parca={drawingObj}
                                                    position={{
                                                        x: offsetX,
                                                        y: offsetY,
                                                        width: measure.en,
                                                        height: measure.boy
                                                    }}
                                                    profileColor={drawingObj.profilRengi}
                                                    profileThickness={60}
                                                    mullionThickness={60}
                                                    sashThickness={80}
                                                    iconScale={iconScale}
                                                />
                                            </Layer>
                                        </Stage>

                                        <div style={{
                                            marginTop: '10px',
                                            fontSize: '12px',
                                            color: '#666'
                                        }}>
                                            {measure.en} x {measure.boy} mm
                                            <br />
                                            Miktar: {measure.miktar}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
