import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerService } from '../services/api';
import { DtoCustomer } from '../types';

/* 
// Removed local interface in favor of DtoCustomer
interface Customer {
    customerId: number;
    firstName: string;
    lastName: string;
    phoneNumber: string;
} 
*/

export function CustomerListPage() {
    const [customers, setCustomers] = useState<DtoCustomer[]>([]);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            const response = await CustomerService.getAll();
            console.log("Müşteriler yüklendi:", response.data);
            setCustomers(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error loading customers:", err);
            setError("Müşteriler yüklenirken hata oluştu: " + (err.message || "Bilinmeyen hata"));
            setCustomers([]);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Müşteri Listesi</h1>
            {error && (
                <div style={{ padding: '10px', marginBottom: '20px', backgroundColor: '#fee', color: 'red', border: '1px solid red', borderRadius: '5px' }}>
                    {error}
                </div>
            )}
            <button onClick={() => navigate('/customer/new')} style={{ marginBottom: '20px', padding: '10px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                Yeni Müşteri Ekle
            </button>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Ad</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Soyad</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Telefon</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    {customers.map(customer => (
                        <tr key={customer.customerId}>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{customer.firstName}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{customer.lastName}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{customer.phoneNumber}</td>
                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                <button
                                    onClick={() => navigate(`/customer/${customer.customerId}`)}
                                    style={{ padding: '5px 10px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                >
                                    Detay
                                </button>
                            </td>
                        </tr>
                    ))}
                    {customers.length === 0 && !error && (
                        <tr>
                            <td colSpan={4} style={{ padding: '20px', textAlign: 'center' }}>Hiç müşteri bulunamadı.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
