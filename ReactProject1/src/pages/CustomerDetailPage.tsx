import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import '../components/customer/customer.css';
import { JobFilter, matchesFilter, type JobFilterValue } from '../components/job/JobFilter';
import { NewJobModal } from '../components/job/NewJobModal';
import { StatusBadge } from '../components/job/StatusBadge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CustomerService, JobService } from '../services/api';
import type { DtoCustomer, DtoJob } from '../types';

export default function CustomerDetailPage() {
    const customerId = Number(useParams().id);
    const navigate = useNavigate();
    const [customer, setCustomer] = useState<DtoCustomer | null>(null);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [creatingJob, setCreatingJob] = useState(false);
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

    return (
        <div className="page">
            <Button variant="card" className="page-back" onClick={() => navigate('/')}>← Listeye Dön</Button>

            <div className="detail-grid">
                <div className="card detail-side">
                    <div className="customer-head">
                        <div className="customer-initial">{customer.firstName.charAt(0)}</div>
                        <div>
                            <h2>{customer.firstName} {customer.lastName}</h2>
                            <span>Müşteri #{customer.customerId}</span>
                        </div>
                    </div>
                    <div className="customer-phone">
                        <span>📞</span>
                        <div>
                            <div className="detail-label">TELEFON</div>
                            <div>{customer.phoneNumber}</div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="section-header">
                        <h2>Müşterinin İşleri</h2>
                        <Button onClick={() => setCreatingJob(true)}>+ Yeni İş Oluştur</Button>
                    </div>
                    <JobFilter value={jobFilter} onChange={setJobFilter} />

                    {jobs.length === 0 ? (
                        <EmptyState icon="📋">Bu müşteriye ait henüz bir iş kaydı yok.<br />Yeni bir iş ekleyerek başlayın.</EmptyState>
                    ) : (
                        <div className="job-list">
                            {jobs.filter(job => matchesFilter(job, jobFilter)).map(job => (
                                <Link key={job.jobId} className="list-card job-row lift" to={`/job/${job.jobId}`}>
                                    <div>
                                        <div className="job-row-title">
                                            <h3>{job.jobName}</h3>
                                            <StatusBadge state={job.stateName} />
                                        </div>
                                        <p>📍 {job.jobAddress}</p>
                                    </div>
                                    <span className="job-row-more">Detay →</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {creatingJob && (
                <NewJobModal
                    customerId={customerId}
                    onClose={() => setCreatingJob(false)}
                    onCreated={() => { setCreatingJob(false); void load(); }}
                />
            )}
        </div>
    );
}
