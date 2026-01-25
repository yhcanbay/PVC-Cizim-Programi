import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { DtoJobQuote } from '../types';

interface QuoteDocumentProps {
    quote: DtoJobQuote;
    includeDrawings?: boolean;
}

export function QuoteDocument({ quote, includeDrawings }: QuoteDocumentProps) {
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
    });

    const getProductDisplayName = (value: string): string => {
        const nameMap: { [key: string]: string } = {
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

    return (
        <div>
            {/* Print Buton */}
            <div style={{ marginBottom: '20px', textAlign: 'right' }}>
                <button
                    onClick={handlePrint}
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
                        {quote.items.map((item, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                <td style={{ padding: '10px 8px' }}>{getProductDisplayName(item.productName)}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatCurrency(item.quantity)}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'center' }}>{item.unit}</td>
                                <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatCurrency(item.unitPrice)} ₺</td>
                                <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: '600' }}>{formatCurrency(item.totalPrice)} ₺</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Özet */}
                <div style={{ marginTop: '30px', marginLeft: 'auto', width: '300px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                        <span>TOPLAM :</span>
                        <span style={{ fontWeight: '600' }}>{formatCurrency(quote.subtotal)} ₺</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                        <span>KDV % {quote.kdvRate} :</span>
                        <span style={{ fontWeight: '600' }}>{formatCurrency(quote.kdvAmount)} ₺</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '2px solid #000', marginTop: '5px' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '16px' }}>TUTARI :</span>
                        <span style={{ fontWeight: 'bold', fontSize: '18px' }}>{formatCurrency(quote.total)} ₺</span>
                    </div>
                </div>

                {includeDrawings && (
                    <div style={{ marginTop: '50px', pageBreakBefore: 'always' }}>
                        <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Çizim Görselleri</h2>
                        <p style={{ color: '#666', fontStyle: 'italic' }}>
                            Çizim görselleri özelliği yakında eklenecektir.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
