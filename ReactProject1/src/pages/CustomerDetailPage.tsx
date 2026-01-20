import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerService, JobService } from '../services/api';

interface Customer {
    customerId: number;
    firstName: string;
    lastName: string;
    phoneNumber: string;
}

interface Job {
    jobId: number;
    jobName: string;
    jobAddress: string;
    status: string;
    customerId?: number; // Optional since backend might not have it yet
}

export function CustomerDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);

    useEffect(() => {
        if (id) {
            loadData(Number(id));
        }
    }, [id]);

    const loadData = async (customerId: number) => {
        try {
            // Fetch all customers and find by ID (Since backend lacks getById for now)
            const custResponse = await CustomerService.getAll();
            const foundCustomer = custResponse.data.find((c: Customer) => c.customerId === customerId);
            setCustomer(foundCustomer || null);

            // Fetch all jobs and filter (Assuming client-side filter for now)
            const jobResponse = await JobService.getAll();
            // In a real app with relation, we'd filter by customerId. 
            // For now, I'll show all jobs or filter if I added customerId to job.
            // Since I didn't add customerId to Job in backend yet, I will just list ALL jobs 
            // but pretend they belong to this customer for the prototype flow.
            setJobs(jobResponse.data);
        } catch (error) {
            console.error("Error loading data:", error);
            // Mock data
            setCustomer({ customerId: customerId, firstName: 'Ahmet', lastName: 'Yılmaz', phoneNumber: '555-1234' });
            setJobs([
                { jobId: 1, jobName: 'Mutfak Penceresi', jobAddress: 'Istanbul', status: 'Devam Ediyor' },
                { jobId: 2, jobName: 'Salon Kapısı', jobAddress: 'Istanbul', status: 'Tamamlandı' }
            ]);
        }
    };

    if (!customer) return <div>Yükleniyor...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <button onClick={() => navigate('/')} style={{ marginBottom: '10px' }}>&larr; Geri Dön</button>
            <h1>{customer.firstName} {customer.lastName}</h1>
            <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
                <p><strong>Telefon:</strong> {customer.phoneNumber}</p>
                <p><strong>Müşteri No:</strong> {customer.customerId}</p>
            </div>

            <h2>İşler</h2>
            <button onClick={() => console.log("New Job")} style={{ marginBottom: '20px', padding: '10px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                Yeni İş Ekle
            </button>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>İş Adı</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Adres</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Durum</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    {jobs.map(job => (
                        <tr key={job.jobId}>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{job.jobName}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{job.jobAddress}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{job.status}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                <button
                                    onClick={() => navigate(`/job/${job.jobId}`)}
                                    style={{ padding: '5px 10px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                >
                                    Detay
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
