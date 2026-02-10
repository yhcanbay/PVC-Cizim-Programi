import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JobService, MeasureService, PriceListService } from '../services/api';
import { DtoJob, DtoMeasure, DtoJobQuote } from '../types';
import { QuoteDocument } from '../components/QuoteDocument';

export function JobDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<DtoJob | null>(null);
    const [measures, setMeasures] = useState<DtoMeasure[]>([]);
    const [loading, setLoading] = useState(true);
    const [showQuoteModal, setShowQuoteModal] = useState(false);
    const [includeDrawings, setIncludeDrawings] = useState(false);
    const [includeMermer, setIncludeMermer] = useState(false);
    const [includeSivaTamiri, setIncludeSivaTamiri] = useState(false);
    const [mermerQuantity, setMermerQuantity] = useState<number>(0);
    const [sivaTamiriQuantity, setSivaTamiriQuantity] = useState<number>(0);
    const [quote, setQuote] = useState<DtoJobQuote | null>(null);
    const [loadingQuote, setLoadingQuote] = useState(false);
    const [priceList, setPriceList] = useState<any[]>([]);

    useEffect(() => {
        if (id) {
            loadData(Number(id));
        }
    }, [id]);

    const loadData = async (jobId: number) => {
        setLoading(true);
        try {
            const jobResponse = await JobService.getById(jobId);
            setJob(jobResponse.data);

            const measureResponse = await MeasureService.getByJobId(jobId);
            setMeasures(measureResponse.data);

            const priceResponse = await PriceListService.getAll();
            setPriceList(priceResponse.data);
        } catch (error) {
            console.error("Error loading job details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMeasure = async (measureId: number) => {
        if (window.confirm("Bu ölçüyü silmek istediğinize emin misiniz?")) {
            try {
                await MeasureService.delete(measureId);
                if (job) loadData(job.jobId);
            } catch (error) {
                console.error("Error deleting measure:", error);
                alert("Ölçü silinirken hata oluştu.");
            }
        }
    };

    const handleGenerateQuote = async () => {
        if (!job) return;

        setLoadingQuote(true);
        try {
            const response = await MeasureService.calculateJobQuote(job.jobId);
            const generatedQuote: DtoJobQuote = { ...response.data };

            // Map prices from priceList to the items (Backend returns quantities, Frontend applies prices)
            let items = generatedQuote.items.map(item => {
                const priceObj = priceList.find(p => p.value === item.productName);
                const unitPrice = priceObj ? priceObj.price : 0;
                return {
                    ...item,
                    unitPrice: unitPrice,
                    totalPrice: item.quantity * unitPrice
                };
            });

            // Handle Mermer Injection
            if (includeMermer && mermerQuantity > 0) {
                const mermerPriceObj = priceList.find(p => p.value === 'MERMER');
                const mermerUnitPrice = mermerPriceObj ? mermerPriceObj.price : 0;

                const existingIndex = items.findIndex(i => i.productName === 'MERMER');
                if (existingIndex >= 0) {
                    const item = { ...items[existingIndex] };
                    item.quantity += mermerQuantity;
                    item.unitPrice = mermerUnitPrice; // Update price just in case
                    item.totalPrice = item.quantity * item.unitPrice;
                    items[existingIndex] = item;
                } else {
                    items.push({
                        productName: 'MERMER',
                        quantity: mermerQuantity,
                        unit: 'm²',
                        unitPrice: mermerUnitPrice,
                        totalPrice: mermerQuantity * mermerUnitPrice
                    });
                }
            }

            // Handle Sıva Tamiri Injection
            if (includeSivaTamiri && sivaTamiriQuantity > 0) {
                const sivaPriceObj = priceList.find(p => p.value === 'SIVA_TAMIRI');
                const sivaUnitPrice = sivaPriceObj ? sivaPriceObj.price : 0;

                const existingIndex = items.findIndex(i => i.productName === 'SIVA_TAMIRI');
                if (existingIndex >= 0) {
                    const item = { ...items[existingIndex] };
                    item.quantity += sivaTamiriQuantity;
                    item.unitPrice = sivaUnitPrice; // Update price just in case
                    item.totalPrice = item.quantity * item.unitPrice;
                    items[existingIndex] = item;
                } else {
                    items.push({
                        productName: 'SIVA_TAMIRI',
                        quantity: sivaTamiriQuantity,
                        unit: 'm²',
                        unitPrice: sivaUnitPrice,
                        totalPrice: sivaTamiriQuantity * sivaUnitPrice
                    });
                }
            }

            // Recalculate Totals
            const newSubtotal = items.reduce((sum, i) => sum + i.totalPrice, 0);
            const kdvRate = 20;
            const newKdvAmount = newSubtotal * (kdvRate / 100);
            const newTotal = newSubtotal + newKdvAmount;

            generatedQuote.items = items;
            generatedQuote.subtotal = newSubtotal;
            generatedQuote.kdvRate = kdvRate;
            generatedQuote.kdvAmount = newKdvAmount;
            generatedQuote.total = newTotal;

            setQuote(generatedQuote);
            setShowQuoteModal(false);
        } catch (error) {
            console.error("Error generating quote:", error);
            alert("Fiyat teklifi oluşturulurken hata oluştu!");
        } finally {
            setLoadingQuote(false);
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Yükleniyor...</div>;
    if (!job) return <div style={{ padding: '20px' }}>İş bulunamadı.</div>;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
            <button
                onClick={() => navigate(`/customer/${job.customerId}`)}
                style={{
                    marginBottom: '30px',
                    padding: '10px 20px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--card-bg)',
                    color: 'var(--text-main)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: '500',
                    transition: 'all 0.2s',
                    boxShadow: 'var(--shadow-sm)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--card-bg)'}
            >
                &larr; Müşteri Detayına Dön
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '30px', alignItems: 'start' }}>
                {/* Sol Taraf: İş Bilgileri */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    padding: '30px',
                    borderRadius: '16px',
                    boxShadow: 'var(--shadow-md)',
                    border: '1px solid var(--border-color)',
                    position: 'sticky',
                    top: '20px'
                }}>
                    <h2 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
                        İş Bilgileri
                    </h2>
                    <div style={{ display: 'grid', gap: '20px' }}>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>İŞ ADI</label>
                            <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-main)' }}>{job.jobName}</div>
                        </div>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ADRES</label>
                            <div style={{ fontSize: '16px', color: 'var(--text-main)', lineHeight: '1.4' }}>{job.jobAddress}</div>
                        </div>
                        <div>
                            <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>DURUM</label>
                            <span style={{
                                padding: '6px 12px',
                                borderRadius: '20px',
                                backgroundColor: '#f0fdf4',
                                color: 'var(--success-color)',
                                fontSize: '14px',
                                fontWeight: '600',
                                display: 'inline-block',
                                border: '1px solid #dcfce7'
                            }}>
                                {job.status || 'BELİRSİZ'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sağ Taraf: Ölçüler */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                        <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '24px' }}>Ölçüler & Çizimler</h2>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => setShowQuoteModal(true)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'var(--success-color)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: 'var(--shadow-sm)',
                                    transition: 'background-color 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--success-color)'}
                            >
                                <span>💰</span> Fiyat Hazırla
                            </button>
                            <button
                                onClick={() => {
                                    sessionStorage.removeItem('windowDimensions');
                                    navigate(`/drawing/${job.jobId}`);
                                }}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#7c3aed', /* Mor rengi korudum ama modernize ettim: violet-600 */
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: 'var(--shadow-sm)',
                                    transition: 'background-color 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6d28d9'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
                            >
                                <span>✏️</span> Yeni Çizim / Ölçü Ekle
                            </button>
                        </div>
                    </div>

                    {measures.length === 0 ? (
                        <div style={{
                            padding: '60px',
                            textAlign: 'center',
                            backgroundColor: 'var(--card-bg)',
                            borderRadius: '16px',
                            color: 'var(--text-secondary)',
                            border: '2px dashed var(--border-color)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '15px'
                        }}>
                            <span style={{ fontSize: '40px', opacity: 0.5 }}>📐</span>
                            <div>Bu işe ait henüz bir ölçü veya çizim bulunmuyor.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                            {measures.map((measure: any) => (
                                <div key={measure.measureId} style={{
                                    backgroundColor: 'var(--card-bg)',
                                    borderRadius: '12px',
                                    boxShadow: 'var(--shadow-sm)',
                                    border: '1px solid var(--border-color)',
                                    overflow: 'hidden',
                                    transition: 'transform 0.2s, box-shadow 0.2s'
                                }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                    }}
                                >
                                    <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>Ölçü #{measure.measureId}</span>
                                        <button
                                            onClick={() => handleDeleteMeasure(measure.measureId)}
                                            style={{
                                                padding: '6px 10px',
                                                backgroundColor: '#fee2e2',
                                                color: 'var(--danger-color)',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: '600',
                                                transition: 'background-color 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fecaca'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                                        >
                                            Sil
                                        </button>
                                    </div>
                                    <div style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Boyutlar:</span>
                                            <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                                                {measure.en ? `${measure.en} x ${measure.boy} mm` : 'Standart'}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Miktar:</span>
                                            <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{measure.miktar || 1} Adet</span>
                                        </div>

                                        {/* Eğer çizim datası varsa burada bir önizleme gösterilebilir, şimdilik placeholder */}
                                        {measure.drawingData && (
                                            <button
                                                onClick={() => navigate(`/drawing/${job.jobId}/${measure.measureId}`)}
                                                style={{
                                                    width: '100%',
                                                    marginTop: '15px',
                                                    padding: '8px',
                                                    backgroundColor: '#e0e7ff',
                                                    color: '#4338ca',
                                                    border: '1px solid #c7d2fe',
                                                    borderRadius: '6px',
                                                    fontSize: '13px',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '6px'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.backgroundColor = '#c7d2fe';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.backgroundColor = '#e0e7ff';
                                                }}
                                            >
                                                <span>✏️</span> Çizimi Düzenle / Görüntüle
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal: Çizim seçimi */}
            {
                showQuoteModal && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000
                    }}>
                        <div style={{
                            backgroundColor: 'var(--card-bg)',
                            padding: '30px',
                            borderRadius: '16px',
                            boxShadow: 'var(--shadow-lg)',
                            maxWidth: '500px',
                            width: '90%'
                        }}>
                            <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Fiyat Teklifi Oluştur</h2>
                            <p style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                                Teklife eklemek istediğiniz opsiyonları seçin:
                            </p>

                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: includeSivaTamiri ? '10px' : '0' }}>
                                    <input
                                        type="checkbox"
                                        checked={includeSivaTamiri}
                                        onChange={(e) => setIncludeSivaTamiri(e.target.checked)}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontSize: '16px' }}>Sıva Tamiri ekle</span>
                                </label>
                                {includeSivaTamiri && (
                                    <div style={{ marginLeft: '28px' }}>
                                        <input
                                            type="number"
                                            placeholder="Miktar (m²)"
                                            value={sivaTamiriQuantity || ''}
                                            onChange={(e) => setSivaTamiriQuantity(Number(e.target.value))}
                                            style={{
                                                padding: '8px',
                                                borderRadius: '6px',
                                                border: '1px solid #ccc',
                                                width: '100px'
                                            }}
                                        />
                                        <span style={{ marginLeft: '8px', color: '#666' }}>m²</span>
                                    </div>
                                )}
                            </div>

                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: includeMermer ? '10px' : '0' }}>
                                    <input
                                        type="checkbox"
                                        checked={includeMermer}
                                        onChange={(e) => setIncludeMermer(e.target.checked)}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontSize: '16px' }}>Mermer ekle</span>
                                </label>
                                {includeMermer && (
                                    <div style={{ marginLeft: '28px' }}>
                                        <input
                                            type="number"
                                            placeholder="Miktar (m²)"
                                            value={mermerQuantity || ''}
                                            onChange={(e) => setMermerQuantity(Number(e.target.value))}
                                            style={{
                                                padding: '8px',
                                                borderRadius: '6px',
                                                border: '1px solid #ccc',
                                                width: '100px'
                                            }}
                                        />
                                        <span style={{ marginLeft: '8px', color: '#666' }}>m²</span>
                                    </div>
                                )}
                            </div>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={includeDrawings}
                                    onChange={(e) => setIncludeDrawings(e.target.checked)}
                                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '16px' }}>Çizim görsellerini ekle (yakında)</span>
                            </label>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button
                                    onClick={() => setShowQuoteModal(false)}
                                    style={{
                                        padding: '10px 20px',
                                        backgroundColor: 'transparent',
                                        color: 'var(--text-secondary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    İptal
                                </button>
                                <button
                                    onClick={handleGenerateQuote}
                                    disabled={loadingQuote}
                                    style={{
                                        padding: '10px 24px',
                                        backgroundColor: loadingQuote ? '#ccc' : 'var(--primary-color)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: loadingQuote ? 'not-allowed' : 'pointer',
                                        fontWeight: '600'
                                    }}
                                >
                                    {loadingQuote ? 'Hazırlanıyor...' : 'Devam Et'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Quote Display */}
            {
                quote && (
                    <div style={{ marginTop: '40px' }}>
                        <QuoteDocument quote={quote} includeDrawings={includeDrawings} />
                    </div>
                )
            }
        </div >
    );
}
