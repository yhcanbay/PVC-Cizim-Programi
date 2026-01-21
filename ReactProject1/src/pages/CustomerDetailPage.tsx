import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerService, JobService } from '../services/api';
import { DtoCustomer, DtoJob } from '../types';

export function CustomerDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState<DtoCustomer | null>(null);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNewJobModal, setShowNewJobModal] = useState(false);
    const [newJobName, setNewJobName] = useState('');
    const [newJobAddress, setNewJobAddress] = useState('');

    useEffect(() => {
        if (id) {
            loadData(Number(id));
        }
    }, [id]);

    const loadData = async (customerId: number) => {
        setLoading(true);
        try {
            // Load customer details using the new getById endpoint
            const custResponse = await CustomerService.getById(customerId);
            setCustomer(custResponse.data);

            // Load jobs for this customer using the specific endpoint
            const jobResponse = await JobService.getByCustomerId(customerId);
            setJobs(jobResponse.data);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateJob = async () => {
        if (!customer) return;
        try {
            const newJob: DtoJob = {
                // jobId is mostly auto-generated or 0
                jobId: 0,
                jobName: newJobName,
                jobAddress: newJobAddress,
                status: 'ÖLÇÜM BEKLENİYOR',
                customerId: customer.customerId
            };
            await JobService.save(newJob);
            setShowNewJobModal(false);
            setNewJobName('');
            setNewJobAddress('');
            loadData(customer.customerId); // Reload to show new job
        } catch (error) {
            console.error("Error creating job:", error);
            alert("İş oluşturulurken hata oluştu!");
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Yükleniyor...</div>;
    if (!customer) return <div style={{ padding: '20px' }}>Müşteri bulunamadı.</div>;

    return (
        <div style={{ padding: '20px', fontFamily: '"Segoe UI", Roboto, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
            <button
                onClick={() => navigate('/')}
                style={{
                    marginBottom: '20px',
                    padding: '8px 16px',
                    border: 'none',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                }}
            >
                &larr; Listeye Dön
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                {/* Sol Taraf: Müşteri Bilgileri */}
                <div>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '25px',
                        borderRadius: '10px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                        border: '1px solid #eee'
                    }}>
                        <h2 style={{ marginTop: 0, color: '#333', borderBottom: '2px solid #f0f0f0', paddingBottom: '15px' }}>
                            Müşteri Bilgileri
                        </h2>
                        <div style={{ marginTop: '20px' }}>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>AD SOYAD</label>
                                <div style={{ fontSize: '18px', fontWeight: '500' }}>{customer.firstName} {customer.lastName}</div>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>TELEFON</label>
                                <div style={{ fontSize: '18px' }}>{customer.phoneNumber}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>MÜŞTERİ NO</label>
                                <div style={{ fontSize: '14px', fontFamily: 'monospace', color: '#666' }}>#{customer.customerId}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sağ Taraf: İş Listesi */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ margin: 0, color: '#333' }}>İşler (Jobs)</h2>
                        <button
                            onClick={() => setShowNewJobModal(true)}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#1a73e8',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                fontWeight: '500',
                                boxShadow: '0 2px 5px rgba(26, 115, 232, 0.3)'
                            }}
                        >
                            + Yeni İş Ekle
                        </button>
                    </div>

                    {jobs.length === 0 ? (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            backgroundColor: '#f9f9f9',
                            borderRadius: '10px',
                            color: '#888',
                            border: '1px dashed #ddd'
                        }}>
                            Bu müşteriye ait henüz bir iş kaydı yok.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '15px' }}>
                            {jobs.map(job => (
                                <div key={job.jobId} style={{
                                    backgroundColor: 'white',
                                    padding: '20px',
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                    border: '1px solid #eee',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 5px 0', color: '#1a73e8' }}>{job.jobName}</h3>
                                        <div style={{ color: '#666', fontSize: '14px' }}>📍 {job.jobAddress}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <span style={{
                                            padding: '5px 10px',
                                            borderRadius: '15px',
                                            backgroundColor: '#e8f0fe',
                                            color: '#1a73e8',
                                            fontSize: '12px',
                                            fontWeight: '500'
                                        }}>
                                            {job.status || 'DURUMSUZ'}
                                        </span>
                                        <button
                                            onClick={() => navigate(`/job/${job.jobId}`)}
                                            style={{
                                                padding: '8px 15px',
                                                border: '1px solid #ddd',
                                                backgroundColor: 'white',
                                                borderRadius: '4px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Detay &rarr;
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Yeni İş Ekleme Modalı */}
            {showNewJobModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white', padding: '30px', borderRadius: '10px',
                        width: '400px', maxWidth: '90%',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                    }}>
                        <h2 style={{ marginTop: 0 }}>Yeni İş Oluştur</h2>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>İş Adı</label>
                            <input
                                type="text"
                                value={newJobName}
                                onChange={(e) => setNewJobName(e.target.value)}
                                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                                placeholder="Örn: Mutfak Penceresi"
                            />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>Adres</label>
                            <input
                                type="text"
                                value={newJobAddress}
                                onChange={(e) => setNewJobAddress(e.target.value)}
                                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                                placeholder="İş adresi..."
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button
                                onClick={() => setShowNewJobModal(false)}
                                style={{ padding: '10px 20px', border: 'none', backgroundColor: '#f5f5f5', borderRadius: '5px', cursor: 'pointer' }}
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleCreateJob}
                                style={{ padding: '10px 20px', border: 'none', backgroundColor: '#1a73e8', color: 'white', borderRadius: '5px', cursor: 'pointer' }}
                            >
                                Oluştur
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
