import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../components/customer/customer.css';
import { CompanyInfoModal } from '../components/customer/CompanyInfoModal';
import { NewCustomerModal } from '../components/customer/NewCustomerModal';
import { SettingsMenu } from '../components/customer/SettingsMenu';
import { JobFilter, matchesFilter, type JobFilterValue } from '../components/job/JobFilter';
import { StatusBadge } from '../components/job/StatusBadge';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { CompanyInformationService, CustomerService, JobService } from '../services/api';
import type { DtoCompanyInformation, DtoCustomer, DtoJob } from '../types';

type Tab = 'CUSTOMER' | 'JOB';
const SEARCH_DELAY = 500;

export default function CustomerListPage() {
    const navigate = useNavigate();
    const [companyInfo, setCompanyInfo] = useState<DtoCompanyInformation | null>(null);
    const [customers, setCustomers] = useState<DtoCustomer[]>([]);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [activeTab, setActiveTab] = useState<Tab>('CUSTOMER');
    const [searchTerm, setSearchTerm] = useState('');
    const [jobFilter, setJobFilter] = useState<JobFilterValue>('ALL');
    const [error, setError] = useState<string | null>(null);
    const [openModal, setOpenModal] = useState<'CUSTOMER' | 'COMPANY' | null>(null);
    // Changes when the list has to be loaded again.
    const [version, setVersion] = useState(0);

    const loadCompanyInfo = useCallback(async () => {
        try {
            const { data } = await CompanyInformationService.getAll();
            setCompanyInfo(data[0] ?? null);
        } catch {
            console.error('Error loading company info');
        }
    }, []);

    useEffect(() => { void loadCompanyInfo(); }, [loadCompanyInfo]);

    useEffect(() => {
        const term = searchTerm.trim();
        // An answer that arrives after the search has changed is ignored.
        let current = true;
        const load = async () => {
            try {
                if (activeTab === 'CUSTOMER') {
                    const { data } = await (term ? CustomerService.getByFirstName(term) : CustomerService.getAll());
                    if (current) setCustomers(data);
                } else {
                    const { data } = await (term ? JobService.getByJobName(term) : JobService.getAll());
                    if (current) setJobs(data);
                }
                if (current) setError(null);
            } catch {
                console.error('Error loading list');
                if (current) setError(activeTab === 'CUSTOMER' ? 'Müşteriler yüklenirken hata oluştu.' : 'İşler yüklenirken hata oluştu.');
            }
        };
        const timer = setTimeout(load, term ? SEARCH_DELAY : 0);
        return () => {
            current = false;
            clearTimeout(timer);
        };
    }, [activeTab, searchTerm, version]);

    const closeModal = () => setOpenModal(null);
    const tab = (value: Tab, label: string) => (
        <button type="button" aria-pressed={activeTab === value} onClick={() => setActiveTab(value)}>{label}</button>
    );

    return (
        <div className="page">
            <PageHeader title={companyInfo ? companyInfo.companyName : 'Dashboard'} subtitle="Müşteri ve iş takibi">
                {activeTab === 'CUSTOMER' && (
                    <Button variant="success" onClick={() => setOpenModal('CUSTOMER')}>+ Yeni Müşteri</Button>
                )}
                <Button variant="outline" onClick={() => navigate('/finance')}>Gelir Gider Yönetimi</Button>
                <SettingsMenu onCompanyInfo={() => setOpenModal('COMPANY')} />
            </PageHeader>

            <div className="tabs">
                {tab('CUSTOMER', 'Müşteriler')}
                {tab('JOB', 'İşler (Jobs)')}
            </div>

            <div className="search">
                <input
                    type="text"
                    placeholder={activeTab === 'CUSTOMER' ? 'İsim veya telefon ile ara...' : 'İş adı veya adresi ile ara...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <span>🔍</span>
            </div>

            {error && <div className="notice notice-error">{error}</div>}

            {activeTab === 'CUSTOMER' ? (
                <div className="card-grid">
                    {customers.map(customer => (
                        <Link key={customer.customerId} className="list-card lift" to={`/customer/${customer.customerId}`}>
                            <h3>{customer.firstName} {customer.lastName}</h3>
                            <p>📞 {customer.phoneNumber}</p>
                        </Link>
                    ))}
                </div>
            ) : (
                <>
                    <JobFilter value={jobFilter} onChange={setJobFilter} />
                    <div className="card-grid">
                        {jobs.filter(job => matchesFilter(job, jobFilter)).map(job => (
                            <Link key={job.jobId} className="list-card lift" to={`/job/${job.jobId}`}>
                                <h3>{job.jobName}</h3>
                                <p>📍 {job.jobAddress}</p>
                                <StatusBadge state={job.stateName} />
                            </Link>
                        ))}
                    </div>
                </>
            )}

            {openModal === 'CUSTOMER' && (
                <NewCustomerModal onClose={closeModal} onCreated={() => { closeModal(); setVersion(version + 1); }} />
            )}
            {openModal === 'COMPANY' && (
                <CompanyInfoModal companyInfo={companyInfo} onClose={closeModal} onSaved={() => { closeModal(); void loadCompanyInfo(); }} />
            )}
        </div>
    );
}
