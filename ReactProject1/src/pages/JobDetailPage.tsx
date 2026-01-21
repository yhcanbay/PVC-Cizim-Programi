import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JobService, MeasureService } from '../services/api';
import { DtoJob, DtoMeasure } from '../types';

export function JobDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<DtoJob | null>(null);
    const [measures, setMeasures] = useState<DtoMeasure[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadData(Number(id));
        }
    }, [id]);

    const loadData = async (jobId: number) => {
        setLoading(true);
        try {
            // Backend lacks distinct getById, so reusing getAll + find for Job details as established earlier
            // Wait, we DID add getById to JobService in Step 215. Let's use it!
            const jobResponse = await JobService.getById(jobId);
            setJob(jobResponse.data);

            // Fetch measures by Job ID
            const measureResponse = await MeasureService.getByJobId(jobId);
            setMeasures(measureResponse.data);
        } catch (error) {
            console.error("Error loading job details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMeasure = async (measureId: number) => {
        if (window.confirm("Bu ölçüyü silmek istediğinize emin misiniz?")) {
            try {
                await MeasureService.delete(measureId);
                if (job) loadData(job.jobId);
            } catch (error) {
                console.error("Error deleting measure:", error);
                alert("Ölçü silinirken hata oluştu.");
            }
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Yükleniyor...</div>;
    if (!job) return <div style={{ padding: '20px' }}>İş bulunamadı.</div>;

    return (
        <div style={{ padding: '20px', fontFamily: '"Segoe UI", Roboto, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
            <button
                onClick={() => navigate(`/customer/${job.customerId}`)}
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
                &larr; Müşteri Detayına Dön
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                <div>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '25px',
                        borderRadius: '10px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                        border: '1px solid #eee'
                    }}>
                        <h2 style={{ marginTop: 0, color: '#333', borderBottom: '2px solid #f0f0f0', paddingBottom: '15px' }}>
                            İş Bilgileri
                        </h2>
                        <div style={{ marginTop: '20px' }}>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>İŞ ADI</label>
                                <div style={{ fontSize: '18px', fontWeight: '500' }}>{job.jobName}</div>
                            </div>
                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>ADRES</label>
                                <div style={{ fontSize: '16px' }}>{job.jobAddress}</div>
                            </div>
                            <div>
                                <label style={{ display: 'block', color: '#888', fontSize: '12px' }}>DURUM</label>
                                <span style={{
                                    padding: '5px 10px',
                                    borderRadius: '15px',
                                    backgroundColor: '#e8f0fe',
                                    color: '#1a73e8',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    display: 'inline-block',
                                    marginTop: '5px'
                                }}>
                                    {job.status || 'BELİRSİZ'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ margin: 0, color: '#333' }}>Ölçüler (Measures)</h2>
                        <button
                            onClick={() => navigate(`/drawing/${job.jobId}`)}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: '#673AB7',
                                color: 'white',
                                border: 'none',
                                borderRadius: '5px',
                                cursor: 'pointer',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                            }}
                        >
                            ✏️ Yeni Çizim / Ölçü Ekle
                        </button>
                    </div>

                    {measures.length === 0 ? (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            backgroundColor: '#f9f9f9',
                            borderRadius: '10px',
                            color: '#888',
                            border: '1px dashed #ddd'
                        }}>
                            Bu işe ait henüz bir ölçü/çizim yok.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '15px' }}>
                            {measures.map((measure: any) => (
                                <div key={measure.measureId} style={{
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
                                        <div style={{ fontWeight: '500', marginBottom: '5px' }}>Ölçü #{measure.measureId}</div>
                                        <div style={{ fontSize: '14px', color: '#666' }}>
                                            {measure.en ? `${measure.en} x ${measure.boy} mm` : 'Standart Ölçü'} | Adet: {measure.miktar || 1}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            onClick={() => handleDeleteMeasure(measure.measureId)}
                                            style={{
                                                padding: '8px 12px',
                                                backgroundColor: '#ffebee',
                                                color: '#c62828',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '14px'
                                            }}
                                        >
                                            Sil
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
