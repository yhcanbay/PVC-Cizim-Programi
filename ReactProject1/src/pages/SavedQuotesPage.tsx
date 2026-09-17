import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JobService, SavedQuoteService } from '../services/api';
import { DtoJob, DtoSavedQuote } from '../types';

export function SavedQuotesPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<DtoJob | null>(null);
    const [savedQuotes, setSavedQuotes] = useState<DtoSavedQuote[]>([]);
    const [loading, setLoading] = useState(true);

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

            const quotesResponse = await SavedQuoteService.getByJobId(jobId);
            setSavedQuotes(quotesResponse.data);
        } catch (error) {
            console.error("Veriler yüklenirken hata oluştu:", error);
        } finally {
            setLoading(false);
        }
    };

    const createPdfBlob = async (data: BlobPart | Blob) => {
        const blob = data instanceof Blob
            ? data
            : new Blob([data], { type: 'application/pdf' });

        const header = await blob.slice(0, 5).text();
        if (header !== '%PDF-') {
            const responseText = await blob.text();
            throw new Error(`Download endpoint PDF yerine farkli bir cevap dondurdu: ${responseText.slice(0, 300)}`);
        }

        return blob.type === 'application/pdf'
            ? blob
            : new Blob([blob], { type: 'application/pdf' });
    };

    const writePdfViewer = (pdfWindow: Window, url: string, title: string) => {
        pdfWindow.document.open();
        pdfWindow.document.write(`
            <!doctype html>
            <html>
                <head>
                    <title>${title}</title>
                    <style>
                        html, body {
                            width: 100%;
                            height: 100%;
                            margin: 0;
                            background: #111827;
                        }
                        iframe {
                            width: 100%;
                            height: 100%;
                            border: 0;
                            background: #fff;
                        }
                    </style>
                </head>
                <body>
                    <iframe src="${url}" title="${title}"></iframe>
                </body>
            </html>
        `);
        pdfWindow.document.close();
    };

    const handleViewSavedQuote = async (savedQuoteId: number) => {
        try {
            const response = await SavedQuoteService.download(savedQuoteId);
            const url = URL.createObjectURL(response.data);
            // Tarayıcıda yeni sekmede aç (inline göstermek için)
            window.open(url, '_blank');
            // Not: Bellek sızıntısını önlemek için bir süre sonra url revoke edilebilir ancak 
            // yeni sekme kapandığında tarayıcı kendisi de silebilir veya kullanıcı kapatınca yok olur.
            // Timeout ile silmek yeni sekmenin dosyayı indirememesine neden olabilir, bu yüzden bırakıyoruz.
        } catch (error) {
            console.error("Görüntüleme başarısız oldu:", error);
            alert("Teklif görüntülenemedi.");
        }
    };

    const handleDownloadSavedQuote = async (savedQuoteId: number, fileName: string) => {
        try {
            const response = await SavedQuoteService.download(savedQuoteId);
            const url = URL.createObjectURL(response.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName; // Force download
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
            alert("İndirme başarısız oldu.");
        }
    };

    const handleOpenSavedQuote = async (savedQuoteId: number) => {
        const pdfWindow = window.open('', '_blank');

        if (!pdfWindow) {
            alert("Tarayıcı yeni sekmeyi engelledi. Lütfen popup izni verip tekrar deneyin.");
            return;
        }

        try {
            const response = await SavedQuoteService.download(savedQuoteId);
            const pdfBlob = await createPdfBlob(response.data);
            const url = URL.createObjectURL(pdfBlob);
            writePdfViewer(pdfWindow, url, `Teklif-${savedQuoteId}`);
        } catch (error) {
            console.error("Görüntüleme başarısız oldu:", error);
            pdfWindow.close();
            alert("Teklif görüntülenemedi.");
        }
    };

    const handleSavePdfToDisk = async (savedQuoteId: number, fileName: string) => {
        try {
            const response = await SavedQuoteService.download(savedQuoteId);
            const pdfBlob = await createPdfBlob(response.data);
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (error) {
            console.error("Download failed:", error);
            alert("İndirme başarısız oldu.");
        }
    };

    const handleDeleteSavedQuote = async (savedQuoteId: number) => {
        if (window.confirm('Bu kaydedilmiş teklifi silmek istediğinize emin misiniz?')) {
            try {
                await SavedQuoteService.delete(savedQuoteId);
                if (job) loadData(job.jobId);
            } catch (error) {
                console.error("Delete failed:", error);
                alert("Silme başarısız oldu.");
            }
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Yükleniyor...</div>;
    if (!job) return <div style={{ padding: '20px' }}>İş bulunamadı.</div>;

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
            <button
                onClick={() => navigate(`/job/${job.jobId}`)}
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
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--hover-bg)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--card-bg)'}
            >
                &larr; İş Detayına Dön
            </button>

            <div style={{
                backgroundColor: 'var(--card-bg)',
                padding: '30px',
                borderRadius: '16px',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-color)'
            }}>
                <h2 style={{ marginTop: 0, marginBottom: '5px', color: 'var(--text-main)' }}>
                    Kaydedilmiş Teklifler
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
                    <strong>{job.jobName}</strong> adlı işe ait önceden oluşturulmuş PDF teklif arşivleri.
                </p>

                {savedQuotes.length === 0 ? (
                    <div style={{
                        padding: '60px',
                        textAlign: 'center',
                        backgroundColor: 'var(--bg-color)',
                        borderRadius: '12px',
                        color: 'var(--text-secondary)',
                        border: '2px dashed var(--border-color)',
                    }}>
                        <span style={{ fontSize: '40px', opacity: 0.5, display: 'block', marginBottom: '15px' }}>📄</span>
                        <div>Bu işe ait kaydedilmiş bir teklif bulunmuyor.</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                        {savedQuotes.map(quote => (
                            <div key={quote.savedQuoteId} style={{
                                padding: '24px',
                                border: '1px solid var(--border-color)',
                                borderRadius: '12px',
                                backgroundColor: 'var(--bg-color)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '15px',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                boxShadow: 'var(--shadow-sm)'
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
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '15px', color: 'var(--text-main)', marginBottom: '4px' }}>
                                            {new Date(quote.createdAt).toLocaleString('tr-TR')}
                                        </div>
                                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                            {quote.includeDrawings ? '📐 Çizimli Teklif' : '📝 Sadece Liste'}
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: 'bold', color: 'var(--success-color)', fontSize: '16px' }}>
                                        {quote.total.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                                    </div>
                                </div>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                                    <button
                                        onClick={() => handleOpenSavedQuote(quote.savedQuoteId)}
                                        style={{
                                            padding: '8px',
                                            borderRadius: '6px',
                                            backgroundColor: 'var(--primary-color)',
                                            color: 'white',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <span>👁️</span> Aç / Gör
                                    </button>
                                    <button
                                        onClick={() => handleSavePdfToDisk(quote.savedQuoteId, quote.fileName)}
                                        style={{
                                            padding: '8px',
                                            borderRadius: '6px',
                                            backgroundColor: 'transparent',
                                            color: 'var(--primary-color)',
                                            border: '1px solid var(--primary-color)',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <span>📥</span> İndir
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleDeleteSavedQuote(quote.savedQuoteId)}
                                    style={{
                                        padding: '8px',
                                        borderRadius: '6px',
                                        backgroundColor: '#fee2e2',
                                        color: '#dc2626',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: '600',
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <span>🗑️</span> Sil
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
