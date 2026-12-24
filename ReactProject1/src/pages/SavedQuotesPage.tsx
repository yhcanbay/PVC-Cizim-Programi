import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/job/job.css';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { JobService, SavedQuoteService } from '../services/api';
import type { DtoJob, DtoSavedQuote } from '../types';
import { formatCurrency } from '../utils/money';
import { savePdf, showPdf, toPdf } from '../utils/pdfFiles';

const download = async (quote: DtoSavedQuote) => toPdf((await SavedQuoteService.download(quote.savedQuoteId)).data);

export default function SavedQuotesPage() {
    const jobId = Number(useParams().id);
    const navigate = useNavigate();
    const toast = useToast();
    const [job, setJob] = useState<DtoJob | null>(null);
    const [quotes, setQuotes] = useState<DtoSavedQuote[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<DtoSavedQuote | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                setJob((await JobService.getById(jobId)).data);
                setQuotes((await SavedQuoteService.getByJobId(jobId)).data);
            } catch {
                console.error('Error loading saved quotes');
                toast.error('Kaydedilmiş teklifler yüklenirken hata oluştu.');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [jobId, toast]);

    const open = async (quote: DtoSavedQuote) => {
        const tab = window.open('', '_blank');
        if (!tab) {
            toast.error('Tarayıcı yeni sekmeyi engelledi. Lütfen açılır pencere izni verip tekrar deneyin.');
            return;
        }
        try {
            showPdf(tab, await download(quote), `Teklif-${quote.savedQuoteId}`);
        } catch {
            console.error('Error opening saved quote');
            tab.close();
            toast.error('Teklif görüntülenemedi.');
        }
    };

    const save = async (quote: DtoSavedQuote) => {
        try {
            savePdf(await download(quote), quote.fileName);
        } catch {
            console.error('Error downloading saved quote');
            toast.error('İndirme başarısız oldu.');
        }
    };

    const remove = async ({ savedQuoteId }: DtoSavedQuote) => {
        try {
            await SavedQuoteService.delete(savedQuoteId);
            setQuotes(current => current.filter(quote => quote.savedQuoteId !== savedQuoteId));
            setDeleting(null);
        } catch {
            console.error('Error deleting saved quote');
            toast.error('Silme başarısız oldu.');
        }
    };

    if (loading) return <div className="page-message">Yükleniyor...</div>;
    if (!job) return <div className="page-message">İş bulunamadı.</div>;

    return (
        <div className="page">
            <Button variant="card" className="page-back" onClick={() => navigate(`/job/${jobId}`)}>← İş Detayına Dön</Button>

            <div className="card">
                <h2 className="saved-quotes-title">Kaydedilmiş Teklifler</h2>
                <p className="saved-quotes-note">
                    <strong>{job.jobName}</strong> adlı işe ait önceden oluşturulmuş PDF teklif arşivleri.
                </p>

                {quotes.length === 0 ? (
                    <EmptyState icon="📄">Bu işe ait kaydedilmiş bir teklif bulunmuyor.</EmptyState>
                ) : (
                    <div className="saved-quote-grid">
                        {quotes.map(quote => (
                            <div key={quote.savedQuoteId} className="saved-quote lift">
                                <div className="saved-quote-head">
                                    <div>
                                        <div className="saved-quote-date">{new Date(quote.createdAt).toLocaleString('tr-TR')}</div>
                                        <div className="saved-quote-kind">{quote.includeDrawings ? '📐 Çizimli Teklif' : '📝 Sadece Liste'}</div>
                                    </div>
                                    <div className="saved-quote-total">{formatCurrency(quote.total)} ₺</div>
                                </div>
                                <div className="saved-quote-actions">
                                    <Button size="sm" onClick={() => open(quote)}><span>👁️</span> Aç / Gör</Button>
                                    <Button size="sm" variant="outline" onClick={() => save(quote)}><span>📥</span> İndir</Button>
                                    <Button size="sm" variant="danger" onClick={() => setDeleting(quote)}><span>🗑️</span> Sil</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {deleting && (
                <ConfirmModal title="Teklif silinsin mi?" confirmLabel="Teklifi Sil" onConfirm={() => remove(deleting)} onClose={() => setDeleting(null)}>
                    {new Date(deleting.createdAt).toLocaleString('tr-TR')} tarihli, <strong>{formatCurrency(deleting.total)} ₺</strong> tutarındaki teklif
                    ve PDF dosyası kalıcı olarak silinecek.
                </ConfirmModal>
            )}
        </div>
    );
}
