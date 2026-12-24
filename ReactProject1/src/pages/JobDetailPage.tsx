import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/job/job.css';
import { JobModal } from '../components/job/JobModal';
import { MeasureCard } from '../components/job/MeasureCard';
import { QuoteOptionsModal, type QuoteOptions } from '../components/job/QuoteOptionsModal';
import { StatusBadge } from '../components/job/StatusBadge';
import { QuoteDocument } from '../components/quote/QuoteDocument';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { useQuote } from '../hooks/useQuote';
import { CompanyInformationService, JobService, MeasureService } from '../services/api';
import type { DtoCompanyInformation, DtoJob, DtoPvcMeasure } from '../types';

export default function JobDetailPage() {
    const jobId = Number(useParams().id);
    const navigate = useNavigate();
    const toast = useToast();
    const [job, setJob] = useState<DtoJob | null>(null);
    const [measures, setMeasures] = useState<DtoPvcMeasure[]>([]);
    const [companyInfo, setCompanyInfo] = useState<DtoCompanyInformation | null>(null);
    const [loading, setLoading] = useState(true);
    /** Quantities changed on screen, by measure. */
    const [quantities, setQuantities] = useState<Record<number, number>>({});

    const [openModal, setOpenModal] = useState<'QUOTE' | 'EDIT' | 'DELETE' | null>(null);
    const [deletingMeasure, setDeletingMeasure] = useState<{ measure: DtoPvcMeasure; number: number } | null>(null);
    const [options, setOptions] = useState<QuoteOptions>({
        plaster: false, plasterArea: 0, marble: false, marbleArea: 0, drawings: false,
    });
    const [preparing, setPreparing] = useState(false);
    const { quote, prepare, ...quoteEditing } = useQuote(jobId);
    /** The measures as they were when the quote was prepared; null when it has no drawings. */
    const [quotedMeasures, setQuotedMeasures] = useState<DtoPvcMeasure[] | null>(null);
    const [quoteOutdated, setQuoteOutdated] = useState(false);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                setJob((await JobService.getById(jobId)).data);
                setMeasures((await MeasureService.getByJobId(jobId)).data);
                setCompanyInfo((await CompanyInformationService.getAll()).data[0] ?? null);
            } catch {
                console.error('Error loading job details');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [jobId]);

    if (loading) return <div className="page-message">Yükleniyor...</div>;
    if (!job) return <div className="page-message">İş bulunamadı.</div>;

    const closeModal = () => setOpenModal(null);

    const onScreen = measures.map(measure => ({ ...measure, quantity: quantities[measure.measureId] ?? measure.quantity }));
    const unsaved = onScreen.filter((measure, index) => measure.quantity !== measures[index].quantity);

    const changeQuantity = (measureId: number, quantity: number) => {
        setQuantities({ ...quantities, [measureId]: quantity });
        setQuoteOutdated(true);
    };

    const saveQuantities = async () => {
        for (const measure of unsaved) {
            await MeasureService.update(measure.measureId, measure);
            setMeasures(current => current.map(other => other.measureId === measure.measureId ? measure : other));
        }
    };

    const handleSaveQuantities = async () => {
        try {
            await saveQuantities();
            toast.success('Adet değişiklikleri kaydedildi!');
        } catch {
            console.error('Error saving quantities');
            toast.error('Adet kaydedilirken hata oluştu.');
        }
    };

    const reloadJob = async () => {
        closeModal();
        try {
            setJob((await JobService.getById(jobId)).data);
        } catch {
            console.error('Error loading job');
        }
    };

    const deleteJob = async () => {
        try {
            await JobService.delete(jobId);
            toast.success('İş silindi.');
            navigate(`/customer/${job.customerId}`, { replace: true });
        } catch {
            console.error('Error deleting job');
            toast.error('İş silinirken hata oluştu.');
        }
    };

    const deleteMeasure = async (measureId: number) => {
        try {
            await MeasureService.delete(measureId);
            setDeletingMeasure(null);
            setMeasures(current => current.filter(measure => measure.measureId !== measureId));
            setQuoteOutdated(true);
        } catch {
            console.error('Error deleting measure');
            toast.error('Ölçü silinirken hata oluştu.');
        }
    };

    const toggleState = async () => {
        const changed = { ...job, stateName: job.stateName === 'ONAYLANDI' ? 'TEKLIF_VERILDI' : 'ONAYLANDI' };
        try {
            await JobService.update(jobId, changed);
            setJob(changed);
        } catch {
            console.error('Error changing state');
            toast.error('Durum değiştirilirken hata oluştu.');
        }
    };

    const prepareQuote = async () => {
        setPreparing(true);
        try {
            // The server calculates from saved quantities, so save what is on screen first.
            await saveQuantities();
            await prepare({
                marble: options.marble && options.marbleArea > 0 ? options.marbleArea : undefined,
                plaster: options.plaster && options.plasterArea > 0 ? options.plasterArea : undefined,
            });
            setQuotedMeasures(options.drawings ? onScreen : null);
            setQuoteOutdated(false);
            closeModal();
        } catch {
            console.error('Error preparing quote');
            toast.error('Fiyat teklifi oluşturulurken hata oluştu!');
        } finally {
            setPreparing(false);
        }
    };

    return (
        <div className="page">
            <Button variant="card" className="page-back" onClick={() => navigate(`/customer/${job.customerId}`)}>
                ← Müşteri Detayına Dön
            </Button>

            <div className="detail-grid">
                <div className="card detail-side">
                    <div className="job-info">
                        <h2>İş Bilgileri</h2>
                        <div className="detail-label">İŞ ADI</div>
                        <div className="job-name">{job.jobName}</div>
                        <div className="detail-label">ADRES</div>
                        <div className="job-address">{job.jobAddress}</div>
                        <div className="detail-label">DURUM</div>
                        <div className="job-state">
                            <StatusBadge state={job.stateName} large />
                            <button
                                type="button"
                                role="switch"
                                aria-checked={job.stateName === 'ONAYLANDI'}
                                aria-label="Onaylandı"
                                className="switch"
                                onClick={toggleState}
                            />
                        </div>
                    </div>
                    <div className="detail-actions">
                        <Button size="sm" variant="outline" onClick={() => setOpenModal('EDIT')}>Düzenle</Button>
                        <Button size="sm" variant="danger" onClick={() => setOpenModal('DELETE')}>İşi Sil</Button>
                    </div>
                    <Button className="job-quotes-button" onClick={() => navigate(`/job/${jobId}/saved-quotes`)}>
                        <span>📂</span> Kaydedilmiş Teklifleri Gör
                    </Button>
                </div>

                <div>
                    <div className="section-header">
                        <h2>Ölçüler & Çizimler</h2>
                        <div className="job-actions">
                            <Button variant="success" onClick={() => setOpenModal('QUOTE')}><span>💰</span> Fiyat Hazırla</Button>
                            {unsaved.length > 0 && (
                                <Button variant="warning" onClick={handleSaveQuantities}>
                                    <span>💾</span> Adet Değişikliklerini Kaydet
                                </Button>
                            )}
                            <Button
                                variant="accent"
                                onClick={() => {
                                    sessionStorage.removeItem('windowDimensions');
                                    navigate(`/drawing/${jobId}`);
                                }}
                            >
                                <span>✏️</span> Yeni Çizim / Ölçü Ekle
                            </Button>
                        </div>
                    </div>

                    {measures.length === 0 ? (
                        <EmptyState icon="📐">Bu işe ait henüz bir ölçü veya çizim bulunmuyor.</EmptyState>
                    ) : (
                        <div className="measure-grid">
                            {onScreen.map((measure, index) => (
                                <MeasureCard
                                    key={measure.measureId}
                                    measure={measure}
                                    number={index + 1}
                                    quantity={measure.quantity}
                                    onQuantityChange={(quantity) => changeQuantity(measure.measureId, quantity)}
                                    onDelete={() => setDeletingMeasure({ measure, number: index + 1 })}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {openModal === 'EDIT' && <JobModal job={job} onClose={closeModal} onSaved={reloadJob} />}
            {openModal === 'DELETE' && (
                <ConfirmModal title="İş silinsin mi?" confirmLabel="İşi Sil" onConfirm={deleteJob} onClose={closeModal}>
                    <strong>{job.jobName}</strong>, ölçü, çizim ve kaydedilmiş teklifleriyle birlikte kalıcı olarak silinecek.
                </ConfirmModal>
            )}
            {deletingMeasure && (
                <ConfirmModal
                    title="Ölçü silinsin mi?"
                    confirmLabel="Ölçüyü Sil"
                    onConfirm={() => deleteMeasure(deletingMeasure.measure.measureId)}
                    onClose={() => setDeletingMeasure(null)}
                >
                    <strong>Ölçü #{deletingMeasure.number}</strong> ({deletingMeasure.measure.en} x {deletingMeasure.measure.boy} mm) ve çizimi kalıcı olarak silinecek.
                </ConfirmModal>
            )}
            {openModal === 'QUOTE' && (
                <QuoteOptionsModal
                    options={options}
                    onChange={setOptions}
                    busy={preparing}
                    onSubmit={prepareQuote}
                    onClose={closeModal}
                />
            )}

            {quote && (
                <div className="job-quote">
                    {quoteOutdated && (
                        <div role="alert" className="notice notice-error">
                            <strong>Bu teklif güncel değil.</strong> Hazırlandıktan sonra ölçü veya adet değişti. Güncel tutar için tekrar "Fiyat Hazırla"ya basın.
                        </div>
                    )}
                    <QuoteDocument quote={quote} measures={quotedMeasures} companyInfo={companyInfo} {...quoteEditing} />
                </div>
            )}
        </div>
    );
}
