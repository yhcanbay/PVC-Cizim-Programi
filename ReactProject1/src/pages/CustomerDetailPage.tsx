import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import '../components/customer/customer.css';
import { CustomerModal } from '../components/customer/CustomerModal';
import { JobFilter, matchesFilter, type JobFilterValue } from '../components/job/JobFilter';
import { JobModal } from '../components/job/JobModal';
import { StatusBadge } from '../components/job/StatusBadge';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { CustomerService, JobService } from '../services/api';
import type { DtoCustomer, DtoJob } from '../types';

export default function CustomerDetailPage() {
    const customerId = Number(useParams().id);
    const navigate = useNavigate();
    const toast = useToast();
    const [customer, setCustomer] = useState<DtoCustomer | null>(null);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState<'EDIT' | 'DELETE' | 'NEW_JOB' | null>(null);
    const [jobFilter, setJobFilter] = useState<JobFilterValue>('ALL');

    const load = useCallback(async () => {
        try {
            setCustomer((await CustomerService.getById(customerId)).data);
            setJobs((await JobService.getByCustomerId(customerId)).data);
        } catch {
            console.error('Error loading customer');
        } finally {
            setLoading(false);
        }
    }, [customerId]);

    useEffect(() => { void load(); }, [load]);

    if (loading) return <div className="page-message">Yükleniyor...</div>;
    if (!customer) return <div className="page-message">Müşteri bulunamadı.</div>;

    const fullName = `${customer.firstName} ${customer.lastName}`;
    const shownJobs = jobs.filter(job => matchesFilter(job, jobFilter));
    const closeModal = () => setOpenModal(null);
    const saved = () => { closeModal(); void load(); };

    const deleteCustomer = async () => {
        try {
            await CustomerService.delete(customerId);
            toast.success('Müşteri silindi.');
            navigate('/', { replace: true });
        } catch {
            console.error('Error deleting customer');
            toast.error('Müşteri silinirken hata oluştu.');
        }
    };

    return (
        <div className="page">
            <Button variant="card" className="page-back" onClick={() => navigate('/')}>← Listeye Dön</Button>

            <div className="detail-grid">
                <div className="card detail-side">
                    <div className="customer-head">
                        <div className="customer-initial">{customer.firstName.charAt(0)}</div>
                        <div>
                            <h2>{fullName}</h2>
                            <span>Müşteri #{customer.customerId}</span>
                        </div>
                    </div>
                    <div className="customer-phone">
                        <span>📞</span>
                        <div>
                            <div className="detail-label">TELEFON</div>
                            <div>{customer.phoneNumber || '-'}</div>
                        </div>
                    </div>
                    <div className="detail-actions">
                        <Button size="sm" variant="outline" onClick={() => setOpenModal('EDIT')}>Düzenle</Button>
                        <Button size="sm" variant="danger" onClick={() => setOpenModal('DELETE')}>Müşteriyi Sil</Button>
                    </div>
                </div>

                <div>
                    <div className="section-header">
                        <h2>Müşterinin İşleri</h2>
                        <Button onClick={() => setOpenModal('NEW_JOB')}>+ Yeni İş Oluştur</Button>
                    </div>
                    <JobFilter value={jobFilter} onChange={setJobFilter} />

                    {jobs.length === 0 ? (
                        <EmptyState icon="📋">Bu müşteriye ait henüz bir iş kaydı yok.<br />Yeni bir iş ekleyerek başlayın.</EmptyState>
                    ) : shownJobs.length === 0 ? (
                        <EmptyState icon="🔍">Bu durumda bir iş yok.</EmptyState>
                    ) : (
                        <div className="job-list">
                            {shownJobs.map(job => (
                                <Link key={job.jobId} className="list-card job-row lift" to={`/job/${job.jobId}`}>
                                    <div>
                                        <div className="job-row-title">
                                            <h3>{job.jobName}</h3>
                                            <StatusBadge state={job.stateName} />
                                        </div>
                                        {job.jobAddress && <p>📍 {job.jobAddress}</p>}
                                    </div>
                                    <span className="job-row-more">Detay →</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {openModal === 'EDIT' && <CustomerModal customer={customer} onClose={closeModal} onSaved={saved} />}
            {openModal === 'NEW_JOB' && <JobModal job={{ customerId }} onClose={closeModal} onSaved={saved} />}
            {openModal === 'DELETE' && (
                <ConfirmModal title="Müşteri silinsin mi?" confirmLabel="Müşteriyi Sil" onConfirm={deleteCustomer} onClose={closeModal}>
                    <strong>{fullName}</strong>
                    {jobs.length > 0 && ` ve müşterinin ${jobs.length} işi, ölçü ve kaydedilmiş teklifleriyle birlikte`} kalıcı olarak silinecek.
                </ConfirmModal>
            )}
        </div>
    );
}
