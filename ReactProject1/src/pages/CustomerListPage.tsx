import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../components/customer/customer.css';
import { CompanyInfoModal } from '../components/customer/CompanyInfoModal';
import { CustomerModal } from '../components/customer/CustomerModal';
import { SettingsMenu } from '../components/customer/SettingsMenu';
import { JobFilter, matchesFilter, type JobFilterValue } from '../components/job/JobFilter';
import { StatusBadge } from '../components/job/StatusBadge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { CompanyInformationService, CustomerService, JobService } from '../services/api';
import type { DtoCompanyInformation, DtoCustomer, DtoJob } from '../types';
import { matchesPhone, matchesText } from '../utils/search';

type Tab = 'CUSTOMER' | 'JOB';

export default function CustomerListPage() {
    const navigate = useNavigate();
    const [companyInfo, setCompanyInfo] = useState<DtoCompanyInformation | null>(null);
    /** Null until they are loaded. */
    const [lists, setLists] = useState<{ customers: DtoCustomer[]; jobs: DtoJob[] } | null>(null);
    const [failed, setFailed] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>('CUSTOMER');
    const [searchTerm, setSearchTerm] = useState('');
    const [jobFilter, setJobFilter] = useState<JobFilterValue>('ALL');
    const [openModal, setOpenModal] = useState<'CUSTOMER' | 'COMPANY' | null>(null);

    const loadCompanyInfo = useCallback(async () => {
        try {
            const { data } = await CompanyInformationService.getAll();
            setCompanyInfo(data[0] ?? null);
        } catch {
            console.error('Error loading company info');
        }
    }, []);

    const loadLists = useCallback(async () => {
        try {
            const [customers, jobs] = await Promise.all([CustomerService.getAll(), JobService.getAll()]);
            setLists({ customers: customers.data, jobs: jobs.data });
            setFailed(false);
        } catch {
            console.error('Error loading lists');
            setFailed(true);
        }
    }, []);

    useEffect(() => {
        void loadCompanyInfo();
        void loadLists();
    }, [loadCompanyInfo, loadLists]);

    const search = searchTerm.trim();
    const customers = (lists?.customers ?? []).filter(({ firstName, lastName, phoneNumber }) =>
        matchesText(search, [firstName, lastName, phoneNumber]) || matchesPhone(search, phoneNumber));
    const jobs = (lists?.jobs ?? []).filter(job =>
        matchesFilter(job, jobFilter) && matchesText(search, [job.jobName, job.jobAddress]));

    /** Shown in place of a list without results. */
    const empty = (total: number, nothingYet: string) => (
        <EmptyState icon={total === 0 ? '📋' : '🔍'}>{total === 0 ? nothingYet : 'Aramanıza uyan kayıt bulunamadı.'}</EmptyState>
    );

    const closeModal = () => setOpenModal(null);
    const tab = (value: Tab, label: string) => (
        <button type="button" aria-pressed={activeTab === value} onClick={() => setActiveTab(value)}>{label}</button>
    );

    return (
        <div className="page">
            <PageHeader title={companyInfo?.companyName || 'Müşteriler ve İşler'} subtitle="Müşteri ve iş takibi">
                {activeTab === 'CUSTOMER' && (
                    <Button variant="success" onClick={() => setOpenModal('CUSTOMER')}>+ Yeni Müşteri</Button>
                )}
                <Button variant="outline" onClick={() => navigate('/finance')}>Gelir Gider Yönetimi</Button>
                <SettingsMenu onCompanyInfo={() => setOpenModal('COMPANY')} />
            </PageHeader>

            <div className="tabs">
                {tab('CUSTOMER', 'Müşteriler')}
                {tab('JOB', 'İşler')}
            </div>

            <div className="search">
                <input
                    type="text"
                    placeholder={activeTab === 'CUSTOMER' ? 'Ad, soyad veya telefon ile ara...' : 'İş adı veya adresi ile ara...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span>🔍</span>
            </div>

            {failed && <div role="alert" className="notice notice-error">Müşteriler ve işler yüklenirken hata oluştu.</div>}
            {activeTab === 'JOB' && <JobFilter value={jobFilter} onChange={setJobFilter} />}

            {!lists ? (
                !failed && <div className="page-message">Yükleniyor...</div>
            ) : activeTab === 'CUSTOMER' ? (
                customers.length === 0 ? empty(lists.customers.length, 'Henüz müşteri yok. "+ Yeni Müşteri" ile ilk müşterinizi ekleyin.') : (
                    <div className="card-grid">
                        {customers.map(customer => (
                            <Link key={customer.customerId} className="list-card lift" to={`/customer/${customer.customerId}`}>
                                <h3>{customer.firstName} {customer.lastName}</h3>
                                {customer.phoneNumber && <p>📞 {customer.phoneNumber}</p>}
                            </Link>
                        ))}
                    </div>
                )
            ) : (
                jobs.length === 0 ? empty(lists.jobs.length, 'Henüz iş yok. İş eklemek için önce bir müşteri açın.') : (
                    <div className="card-grid">
                        {jobs.map(job => (
                            <Link key={job.jobId} className="list-card lift" to={`/job/${job.jobId}`}>
                                <h3>{job.jobName}</h3>
                                {job.jobAddress && <p>📍 {job.jobAddress}</p>}
                                <StatusBadge state={job.stateName} />
                            </Link>
                        ))}
                    </div>
                )
            )}

            {openModal === 'CUSTOMER' && (
                <CustomerModal onClose={closeModal} onSaved={() => { closeModal(); void loadLists(); }} />
            )}
            {openModal === 'COMPANY' && (
                <CompanyInfoModal companyInfo={companyInfo} onClose={closeModal} onSaved={() => { closeModal(); void loadCompanyInfo(); }} />
            )}
        </div>
    );
}
