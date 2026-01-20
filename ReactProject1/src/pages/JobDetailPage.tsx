import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JobService } from '../services/api';

interface Job {
    jobId: number;
    jobName: string;
    jobAddress: string;
    status: string;
}

interface Measure {
    measureId: number;
    width: number;
    height: number;
    quantity: number;
    description: string;
}

export function JobDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<Job | null>(null);
    const [measures, setMeasures] = useState<Measure[]>([]);

    useEffect(() => {
        if (id) {
            loadData(Number(id));
        }
    }, [id]);

    const loadData = async (jobId: number) => {
        try {
            // Fetch all jobs and find by ID (Backend lacks getById for now)
            const jobResponse = await JobService.getAll();
            const foundJob = jobResponse.data.find((j: Job) => j.jobId === jobId);
            setJob(foundJob || null);

            // Mock measures for now as there is no MeasureController
            setMeasures([
                { measureId: 101, width: 1000, height: 1200, quantity: 1, description: 'Salon Penceresi' },
                { measureId: 102, width: 800, height: 2000, quantity: 2, description: 'Balkon Kapısı' }
            ]);

        } catch (error) {
            console.error("Error loading job:", error);
            // Mock data
            setJob({ jobId: jobId, jobName: 'Mutfak Penceresi', jobAddress: 'Istanbul', status: 'Devam Ediyor' });
        }
    };

    const handleDeleteMeasure = (measureId: number) => {
        // Mock delete
        setMeasures(measures.filter(m => m.measureId !== measureId));
    };

    if (!job) return <div>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <button onClick={() => navigate(-1)} style={{ marginBottom: '10px' }}>&larr; Geri Dön</button>
            <h1>{job.jobName}</h1>
            <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
                <p><strong>Adres:</strong> {job.jobAddress}</p>
                <p><strong>Durum:</strong> {job.status}</p>
            </div>

            <h2>Ölçüler</h2>
            <button
                onClick={() => console.log("New Measure UI")}
                style={{ marginBottom: '20px', padding: '10px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
            >
                Yeni Ölçü Ekle
            </button>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Açıklama</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Genişlik</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Yükseklik</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Adet</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    {measures.map(measure => (
                        <tr key={measure.measureId}>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{measure.description}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{measure.width}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{measure.height}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{measure.quantity}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                <button
                                    onClick={() => navigate(`/drawing/${job.jobId}`)} // Assuming one drawing per job or mock flow
                                    style={{ padding: '5px 10px', backgroundColor: '#673AB7', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', marginRight: '5px' }}
                                >
                                    Çizime Git
                                </button>
                                <button
                                    onClick={() => handleDeleteMeasure(measure.measureId)}
                                    style={{ padding: '5px 10px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                >
                                    Sil
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
