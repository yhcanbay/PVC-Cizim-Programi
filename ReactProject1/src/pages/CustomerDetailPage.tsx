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
    const [jobFilter, setJobFilter] = useState<'ALL' | 'TEKLIF_VERILDI' | 'ONAYLANDI'>('ALL');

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
                stateName: 'TEKLIF_VERILDI',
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
        <div className="page-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
            <button
                onClick={() => navigate('/')}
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
                &larr; Listeye Dön
            </button>

            <div className="grid-1-mobile" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '30px', alignItems: 'start' }}>
                {/* Sol Taraf: Müşteri Bilgileri */}
                <div style={{
                    backgroundColor: 'var(--card-bg)',
                    padding: '30px',
                    borderRadius: '16px',
                    boxShadow: 'var(--shadow-md)',
                    border: '1px solid var(--border-color)',
                    position: 'sticky',
                    top: '20px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#e0e7ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold' }}>
                            {customer.firstName.charAt(0)}
                        </div>
                        <div>
                            <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '24px' }}>{customer.firstName} {customer.lastName}</h2>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Müşteri #{customer.customerId}</span>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '20px' }}>📞</span>
                            <div>
                                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '500', marginBottom: '2px' }}>TELEFON</label>
                                <div style={{ fontSize: '16px', color: 'var(--text-main)', fontWeight: '500' }}>{customer.phoneNumber}</div>
                            </div>
                        </div>

                        {/* Diğer müşteri bilgileri buraya eklenebilir */}
                    </div>
                </div>

                {/* Sağ Taraf: İş Listesi */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '24px' }}>Müşterinin İşleri</h2>
                        <button
                            onClick={() => setShowNewJobModal(true)}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                boxShadow: 'var(--shadow-sm)',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-hover)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--primary-color)'}
                        >
                            + Yeni İş Oluştur
                        </button>
                    </div>

                    <div className="btn-group-mobile" style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                        <button
                            onClick={() => setJobFilter('ALL')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: jobFilter === 'ALL' ? 'var(--primary-color)' : 'var(--card-bg)',
                                color: jobFilter === 'ALL' ? 'white' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'all 0.2s'
                            }}
                        >
                            Tümü
                        </button>
                        <button
                            onClick={() => setJobFilter('TEKLIF_VERILDI')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: jobFilter === 'TEKLIF_VERILDI' ? '#e0e7ff' : 'var(--card-bg)', // Indigo for offer
                                color: jobFilter === 'TEKLIF_VERILDI' ? 'var(--primary-color)' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'all 0.2s'
                            }}
                        >
                            Teklif Verildi
                        </button>
                        <button
                            onClick={() => setJobFilter('ONAYLANDI')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: jobFilter === 'ONAYLANDI' ? '#dcfce7' : 'var(--card-bg)', // Green for approved
                                color: jobFilter === 'ONAYLANDI' ? '#166534' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'all 0.2s'
                            }}
                        >
                            Onaylandı
                        </button>
                    </div>

                    {jobs.length === 0 ? (
                        <div style={{
                            padding: '60px',
                            textAlign: 'center',
                            backgroundColor: 'white',
                            borderRadius: '16px',
                            color: 'var(--text-secondary)',
                            border: '2px dashed var(--border-color)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '15px'
                        }}>
                            <span style={{ fontSize: '40px', opacity: 0.5 }}>📋</span>
                            <div>Bu müşteriye ait henüz bir iş kaydı yok.<br />Yeni bir iş ekleyerek başlayın.</div>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            {jobs.filter(job => jobFilter === 'ALL' || job.stateName === jobFilter).map(job => (
                                <div key={job.jobId} style={{
                                    backgroundColor: 'var(--card-bg)',
                                    padding: '25px',
                                    borderRadius: '12px',
                                    boxShadow: 'var(--shadow-sm)',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    cursor: 'pointer'
                                }}
                                    onClick={() => navigate(`/job/${job.jobId}`)}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                    }}
                                >
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                            <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '18px' }}>{job.jobName}</h3>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                backgroundColor: '#e0e7ff',
                                                color: 'var(--primary-color)',
                                                fontSize: '11px',
                                                fontWeight: '600'
                                            }}>
                                                {job.stateName || 'DURUMSUZ'}
                                            </span>
                                        </div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span>📍</span> {job.jobAddress}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <span style={{ color: 'var(--primary-color)', fontWeight: '600', fontSize: '14px' }}>
                                            Detay &rarr;
                                        </span>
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
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }}>
                    <div className="modal-content" style={{
                        backgroundColor: 'var(--card-bg)', padding: '30px', borderRadius: '16px',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}>
                        <h2 style={{ marginTop: 0, marginBottom: '25px', color: 'var(--text-main)', fontSize: '24px' }}>Yeni İş Oluştur</h2>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>İş Adı</label>
                            <input
                                type="text"
                                value={newJobName}
                                onChange={(e) => setNewJobName(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="Örn: Mutfak Penceresi"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>
                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Adres</label>
                            <textarea
                                value={newJobAddress}
                                onChange={(e) => setNewJobAddress(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', fontFamily: 'inherit', resize: 'vertical', minHeight: '80px', outline: 'none' }}
                                placeholder="İş adresi..."
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                            <button
                                onClick={() => setShowNewJobModal(false)}
                                style={{ padding: '12px 24px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: 'var(--text-secondary)' }}
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleCreateJob}
                                style={{ padding: '12px 24px', border: 'none', backgroundColor: 'var(--primary-color)', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', boxShadow: 'var(--shadow-sm)' }}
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
