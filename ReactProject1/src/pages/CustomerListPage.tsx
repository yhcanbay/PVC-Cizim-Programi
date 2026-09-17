
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerService, JobService, CompanyInformationService, AuthService } from '../services/api';
import { DtoCustomer, DtoJob } from '../types';

export function CustomerListPage() {
    const [customers, setCustomers] = useState<DtoCustomer[]>([]);
    const [jobs, setJobs] = useState<DtoJob[]>([]);
    const [activeTab, setActiveTab] = useState<'CUSTOMER' | 'JOB'>('CUSTOMER');
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
    const [newCustomerFirstName, setNewCustomerFirstName] = useState('');
    const [newCustomerLastName, setNewCustomerLastName] = useState('');
    const [newCustomerPhone, setNewCustomerPhone] = useState('');

    const [companyInfo, setCompanyInfo] = useState<any>(null); // Using any temporarily, should be DtoCompanyInformation
    const [showCompanyModal, setShowCompanyModal] = useState(false);
    const [companyName, setCompanyName] = useState('');
    const [companyPhone, setCompanyPhone] = useState('');
    const [companyAddress, setCompanyAddress] = useState('');
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [jobFilter, setJobFilter] = useState<'ALL' | 'TEKLIF_VERILDI' | 'ONAYLANDI'>('ALL');

    useEffect(() => {
        loadCompanyInfo();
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

    const loadCompanyInfo = async () => {
        try {
            const response = await CompanyInformationService.getAll();
            if (response.data && response.data.length > 0) {
                const info = response.data[0];
                setCompanyInfo(info);
                setCompanyName(info.companyName);
                setCompanyPhone(info.companyPhoneNumber);
                setCompanyAddress(info.companyAddress);
            }
        } catch (err: any) {
            console.error("Error loading company info:", err);
        }
    };

    const handleUpdateCompanyInfo = async () => {
        try {
            const data = {
                companyName,
                companyPhoneNumber: companyPhone,
                companyAddress,
                companyUserId: companyInfo?.companyUserId
            };

            if (companyInfo && companyInfo.companyInformationId) {
                await CompanyInformationService.update(companyInfo.companyInformationId, data);
            } else {
                await CompanyInformationService.save(data);
            }
            setShowCompanyModal(false);
            loadCompanyInfo();
            alert("Şirket bilgileri güncellendi!");
        } catch (err: any) {
            console.error("Error updating company info:", err);
            alert("Şirket bilgileri güncellenirken hata oluştu!");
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

    const handleCreateCustomer = async () => {
        try {
            const newCustomer: DtoCustomer = {
                customerId: 0,
                firstName: newCustomerFirstName,
                lastName: newCustomerLastName,
                phoneNumber: newCustomerPhone
            };
            await CustomerService.save(newCustomer);
            setShowNewCustomerModal(false);
            setNewCustomerFirstName('');
            setNewCustomerLastName('');
            setNewCustomerPhone('');
            loadCustomers(); // Reload list
            alert("Müşteri başarıyla oluşturuldu!");
        } catch (error) {
            console.error("Error creating customer:", error);
            alert("Müşteri oluşturulurken hata oluştu!");
        }
    };

    return (
        <div className="page-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
            <div className="flex-col-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>
                        {companyInfo ? companyInfo.companyName : 'Dashboard'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Müşteri ve iş takibi</p>
                </div>
                <div className="btn-group-mobile" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {activeTab === 'CUSTOMER' && (
                        <button
                            onClick={() => setShowNewCustomerModal(true)}
                            style={{
                                padding: '12px 24px',
                                backgroundColor: 'var(--success-color)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                boxShadow: 'var(--shadow-sm)',
                                transition: 'all 0.2s'
                            }}
                        >
                            + Yeni Müşteri
                        </button>
                    )}

                    <button
                        onClick={() => navigate('/finance')}
                        style={{
                            padding: '12px 18px',
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--primary-color)',
                            border: '1px solid var(--primary-color)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            boxShadow: 'var(--shadow-sm)',
                            transition: 'all 0.2s'
                        }}
                    >
                        Gelir Gider Yönetimi
                    </button>

                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                            style={{
                                padding: '12px',
                                backgroundColor: 'var(--card-bg)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '50%', // Circular button
                                cursor: 'pointer',
                                boxShadow: 'var(--shadow-sm)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '20px',
                                width: '48px',
                                height: '48px',
                                transition: 'all 0.2s'
                            }}
                            title="Ayarlar"
                        >
                            ⚙️
                        </button>

                        {showProfileMenu && (
                            <>
                                {/* Overlay to close menu when clicking outside */}
                                <div
                                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99 }}
                                    onClick={() => setShowProfileMenu(false)}
                                />

                                {/* Dropdown Menu */}
                                <div style={{
                                    position: 'absolute',
                                    top: '110%',
                                    right: 0,
                                    backgroundColor: 'var(--card-bg)',
                                    borderRadius: '12px',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                                    padding: '8px',
                                    zIndex: 100,
                                    minWidth: '220px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    {/* Company Info Button */}
                                    <button
                                        onClick={() => {
                                            setShowCompanyModal(true);
                                            setShowProfileMenu(false);
                                        }}
                                        style={{
                                            padding: '12px 16px',
                                            backgroundColor: 'transparent',
                                            color: 'var(--text-main)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            textAlign: 'left',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            transition: 'background-color 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-color)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <span>🏢</span> Şirket Bilgileri
                                    </button>

                                    {/* Price List Button */}
                                    <button
                                        onClick={() => {
                                            navigate('/price-list');
                                            setShowProfileMenu(false);
                                        }}
                                        style={{
                                            padding: '12px 16px',
                                            backgroundColor: 'transparent',
                                            color: 'var(--text-main)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            textAlign: 'left',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-color)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <span>💰</span> Fiyat Listesi
                                    </button>

                                    <button
                                        onClick={() => {
                                            navigate('/finance');
                                            setShowProfileMenu(false);
                                        }}
                                        style={{
                                            padding: '12px 16px',
                                            backgroundColor: 'transparent',
                                            color: 'var(--text-main)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            textAlign: 'left',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-color)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <span>₺</span> Gelir Gider Yönetimi
                                    </button>

                                    <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 0' }}></div>

                                    <button
                                        onClick={async () => {
                                            setShowProfileMenu(false);
                                            const username = localStorage.getItem('username');
                                            if (username) {
                                                await AuthService.logout(username);
                                            } else {
                                                localStorage.removeItem('accessToken');
                                                localStorage.removeItem('refreshToken');
                                                window.location.href = '/login';
                                            }
                                        }}
                                        style={{
                                            padding: '12px 16px',
                                            backgroundColor: 'transparent',
                                            color: '#ef4444',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            textAlign: 'left',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            transition: 'background-color 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <span>🚪</span> Çıkış
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ backgroundColor: 'var(--card-bg)', padding: '6px', borderRadius: '12px', display: 'inline-flex', gap: '5px', boxShadow: 'var(--shadow-sm)', marginBottom: '30px' }}>
                <button
                    onClick={() => setActiveTab('CUSTOMER')}
                    style={{
                        padding: '10px 24px',
                        backgroundColor: activeTab === 'CUSTOMER' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'CUSTOMER' ? 'white' : 'var(--text-secondary)',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                >
                    Müşteriler
                </button>
                <button
                    onClick={() => setActiveTab('JOB')}
                    style={{
                        padding: '10px 24px',
                        backgroundColor: activeTab === 'JOB' ? 'var(--primary-color)' : 'transparent',
                        color: activeTab === 'JOB' ? 'white' : 'var(--text-secondary)',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                >
                    İşler (Jobs)
                </button>
            </div>

            <div style={{ marginBottom: '30px' }}>
                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        placeholder={activeTab === 'CUSTOMER' ? "İsim veya telefon ile ara..." : "İş adı veya adresi ile ara..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '16px 20px',
                            fontSize: '16px',
                            border: '2px solid var(--border-color)',
                            borderRadius: '12px',
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--text-main)',
                            transition: 'border-color 0.2s',
                            outline: 'none'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                        onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                    />
                    <span style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>🔍</span>
                </div>
            </div>

            {error && (
                <div style={{ padding: '16px', marginBottom: '20px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', border: '1px solid #fecaca' }}>
                    {error}
                </div>
            )}

            {activeTab === 'CUSTOMER' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                    {customers.map(customer => (
                        <div key={customer.customerId} style={{
                            backgroundColor: 'var(--card-bg)',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: 'var(--shadow-sm)',
                            border: '1px solid var(--border-color)',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            cursor: 'pointer'
                        }}
                            onClick={() => navigate(`/customer/${customer.customerId}`)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                            }}
                        >
                            <h3 style={{ margin: '0 0 4px 0', color: 'var(--text-main)', fontSize: '16px' }}>{customer.firstName} {customer.lastName}</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                📞 {customer.phoneNumber}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'JOB' && (
                <>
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

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                        {jobs.filter(job => jobFilter === 'ALL' || job.stateName === jobFilter).map(job => (
                            <div key={job.jobId} style={{
                                backgroundColor: 'var(--card-bg)',
                                borderRadius: '12px',
                                padding: '16px',
                                boxShadow: 'var(--shadow-sm)',
                                border: '1px solid var(--border-color)',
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
                                    <h3 style={{ margin: '0 0 4px 0', color: 'var(--text-main)', fontSize: '16px' }}>{job.jobName}</h3>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '8px', fontSize: '13px' }}>📍 {job.jobAddress}</p>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '4px 8px',
                                        borderRadius: '20px',
                                        fontSize: '11px',
                                        backgroundColor: '#e0e7ff',
                                        color: 'var(--primary-color)',
                                        fontWeight: '500'
                                    }}>
                                        {job.stateName || 'DURUM BELİRTİLMEMİŞ'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Yeni Müşteri Modalı */}
            {showNewCustomerModal && (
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
                        <h2 style={{ marginTop: 0, marginBottom: '25px', color: 'var(--text-main)', fontSize: '24px' }}>Yeni Müşteri Ekle</h2>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Ad</label>
                            <input
                                type="text"
                                value={newCustomerFirstName}
                                onChange={(e) => setNewCustomerFirstName(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="Müşteri adı"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Soyad</label>
                            <input
                                type="text"
                                value={newCustomerLastName}
                                onChange={(e) => setNewCustomerLastName(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="Müşteri soyadı"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Telefon</label>
                            <input
                                type="text"
                                value={newCustomerPhone}
                                onChange={(e) => setNewCustomerPhone(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="05XX XXX XX XX"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                            <button
                                onClick={() => setShowNewCustomerModal(false)}
                                style={{ padding: '12px 24px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: 'var(--text-secondary)' }}
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleCreateCustomer}
                                style={{ padding: '12px 24px', border: 'none', backgroundColor: 'var(--primary-color)', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', boxShadow: 'var(--shadow-sm)' }}
                            >
                                Kaydet
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Şirket Bilgileri Modalı */}
            {showCompanyModal && (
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
                        <h2 style={{ marginTop: 0, marginBottom: '25px', color: 'var(--text-main)', fontSize: '24px' }}>Şirket Bilgileri</h2>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Şirket Adı</label>
                            <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="Şirket Adı"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Telefon</label>
                            <input
                                type="text"
                                value={companyPhone}
                                onChange={(e) => setCompanyPhone(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none' }}
                                placeholder="Şirket Telefonu"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--text-main)' }}>Adres</label>
                            <textarea
                                value={companyAddress}
                                onChange={(e) => setCompanyAddress(e.target.value)}
                                style={{ width: '100%', padding: '12px', border: '2px solid var(--border-color)', borderRadius: '8px', fontSize: '16px', outline: 'none', minHeight: '100px', resize: 'vertical' }}
                                placeholder="Şirket Adresi"
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                                onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                            <button
                                onClick={() => setShowCompanyModal(false)}
                                style={{ padding: '12px 24px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: 'var(--text-secondary)' }}
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleUpdateCompanyInfo}
                                style={{ padding: '12px 24px', border: 'none', backgroundColor: 'var(--primary-color)', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', boxShadow: 'var(--shadow-sm)' }}
                            >
                                Kaydet
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
