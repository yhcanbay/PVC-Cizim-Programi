import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/job/job.css';
import { JobModal } from '../components/job/JobModal';
import { MeasureCard } from '../components/job/MeasureCard';
import { QuoteOptionsModal } from '../components/job/QuoteOptionsModal';
import { StatusBadge } from '../components/job/StatusBadge';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { useMeasures } from '../hooks/useMeasures';
import { JobService } from '../services/api';
import type { DtoJob, DtoPvcMeasure } from '../types';

export default function JobDetailPage() {
    const jobId = Number(useParams().id);
    const navigate = useNavigate();
    const toast = useToast();
    const [job, setJob] = useState<DtoJob | null>(null);
    const { measures, load: loadMeasures, changeQuantity, quantitiesSaved, remove } = useMeasures(jobId);
    const [loading, setLoading] = useState(true);

    const [openModal, setOpenModal] = useState<'QUOTE' | 'EDIT' | 'DELETE' | null>(null);
    const [deletingMeasure, setDeletingMeasure] = useState<{ measure: DtoPvcMeasure; number: number } | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                setJob((await JobService.getById(jobId)).data);
                await loadMeasures();
            } catch {
                console.error('Error loading job details');
                toast.error('İş bilgileri yüklenirken hata oluştu. Sayfayı yenileyin.');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [jobId, loadMeasures, toast]);

    if (loading) return <div className="page-message">Yükleniyor...</div>;
    if (!job) return <div className="page-message">İş bulunamadı.</div>;

    const closeModal = () => setOpenModal(null);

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
            await remove(measureId);
            setDeletingMeasure(null);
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

    /** The server calculates from saved quantities. */
    const openQuote = async () => {
        if (await quantitiesSaved()) navigate(`/job/${jobId}/quote`);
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
                        <div className="job-address">{job.jobAddress || '-'}</div>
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
                    <Button variant="outline" className="job-quotes-button" onClick={() => navigate(`/job/${jobId}/saved-quotes`)}>
                        <span>📂</span> Kaydedilmiş Teklifleri Gör
                    </Button>
                </div>

                <div>
                    <div className="section-header">
                        <h2>Ölçüler & Çizimler</h2>
                        <div className="job-actions">
                            <Button onClick={() => setOpenModal('QUOTE')}><span>💰</span> Fiyat Hazırla</Button>
                            <Button
                                variant="outline"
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
                            {measures.map((measure, index) => (
                                <MeasureCard
                                    key={measure.measureId}
                                    measure={measure}
                                    number={index + 1}
                                    onQuantityChange={(quantity) => changeQuantity(measure, quantity)}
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
            {openModal === 'QUOTE' && <QuoteOptionsModal jobId={jobId} onSubmit={openQuote} onClose={closeModal} />}
        </div>
    );
}
