
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerService, JobService } from '../services/api';
import { DtoCustomer, DtoJob } from '../types';

export function CustomerListPage() {
    const [customers, setCustomers] = useState<DtoCustomer[]>([]);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [activeTab, setActiveTab] = useState<'CUSTOMER' | 'JOB'>('CUSTOMER');
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (activeTab === 'CUSTOMER') {
            loadCustomers();
        } else {
            loadJobs();
        }
    }, [activeTab]);

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (activeTab === 'CUSTOMER') {
                if (searchTerm.trim()) {
                    searchCustomers(searchTerm);
                } else {
                    loadCustomers();
                }
            } else {
                if (searchTerm.trim()) {
                    searchJobs(searchTerm);
                } else {
                    loadJobs();
                }
            }
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [searchTerm, activeTab]);

    const loadCustomers = async () => {
        try {
            const response = await CustomerService.getAll();
            setCustomers(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error loading customers:", err);
            setError("Müşteriler yüklenirken hata oluştu.");
        }
    };

    const loadJobs = async () => {
        try {
            const response = await JobService.getAll();
            setJobs(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error loading jobs:", err);
            setError("İşler yüklenirken hata oluştu.");
        }
    };

    const searchCustomers = async (term: string) => {
        try {
            const response = await CustomerService.getByFirstName(term);
            setCustomers(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error searching customers:", err);
            // Fallback or empty list on error
            setCustomers([]);
        }
    };

    const searchJobs = async (term: string) => {
        try {
            const response = await JobService.getByJobName(term);
            setJobs(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error searching jobs:", err);
            setJobs([]);
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
            <h1 style={{ color: '#333', marginBottom: '20px' }}>Dashboard</h1>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <button
                    onClick={() => setActiveTab('CUSTOMER')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'CUSTOMER' ? '#2196F3' : '#e0e0e0',
                        color: activeTab === 'CUSTOMER' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Müşteriler
                </button>
                <button
                    onClick={() => setActiveTab('JOB')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'JOB' ? '#2196F3' : '#e0e0e0',
                        color: activeTab === 'JOB' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    İşler (Jobs)
                </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder={activeTab === 'CUSTOMER' ? "Müşteri Ara..." : "İş Ara..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '15px',
                        fontSize: '16px',
                        border: '1px solid #ddd',
                        borderRadius: '5px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                    }}
                />
            </div>

            {error && (
                <div style={{ padding: '10px', marginBottom: '20px', backgroundColor: '#fee', color: 'red', border: '1px solid red', borderRadius: '5px' }}>
                    {error}
                </div>
            )}

            {activeTab === 'CUSTOMER' && (
                <>
                    <button
                        onClick={() => navigate('/customer/new')}
                        style={{ marginBottom: '20px', padding: '10px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                    >
                        + Yeni Müşteri
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                        {customers.map(customer => (
                            <div key={customer.customerId} style={{
                                backgroundColor: 'white',
                                borderRadius: '8px',
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #eee'
                            }}>
                                <h3 style={{ margin: '0 0 10px 0', color: '#1a73e8' }}>{customer.firstName} {customer.lastName}</h3>
                                <p style={{ color: '#666', marginBottom: '15px' }}>📞 {customer.phoneNumber}</p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        onClick={() => navigate(`/customer/${customer.customerId}`)}
                                        style={{ flex: 1, padding: '8px', backgroundColor: '#f0f0f0', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        Detay
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {activeTab === 'JOB' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {jobs.map(job => (
                        <div key={job.jobId} style={{
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            padding: '20px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            border: '1px solid #eee'
                        }}>
                            <h3 style={{ margin: '0 0 10px 0', color: '#1a73e8' }}>{job.jobName}</h3>
                            <p style={{ color: '#666', marginBottom: '5px' }}>📍 {job.jobAddress}</p>
                            <span style={{
                                display: 'inline-block',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                backgroundColor: '#e3f2fd',
                                color: '#1976d2',
                                marginBottom: '15px'
                            }}>
                                {job.status || 'DURUM YOK'}
                            </span>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    onClick={() => navigate(`/job/${job.jobId}`)}
                                    style={{ flex: 1, padding: '8px', backgroundColor: '#f0f0f0', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}
                                >
                                    Detay
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
