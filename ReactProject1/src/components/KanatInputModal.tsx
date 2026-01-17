import React, { useState } from 'react';
import { KanatTipi, PencereAcilimTipi, KapiTipi } from '../types';

interface KanatInputModalProps {
    onSubmit: (kanatTipi: KanatTipi, pencereAcilimTipi?: PencereAcilimTipi, kapiTipi?: KapiTipi) => void;
    onCancel: () => void;
}

export const KanatInputModal: React.FC<KanatInputModalProps> = ({ onSubmit, onCancel }) => {
    const [kanatTipi, setKanatTipi] = useState<KanatTipi>('PENCERE');
    const [pencereAcilimTipi, setPencereAcilimTipi] = useState<PencereAcilimTipi>('SAGA_TEK');
    const [kapiTipi, setKapiTipi] = useState<KapiTipi>('BALKON_SAGA');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (kanatTipi === 'PENCERE') {
            onSubmit(kanatTipi, pencereAcilimTipi, undefined);
        } else {
            onSubmit(kanatTipi, undefined, kapiTipi);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: '30px',
                borderRadius: '8px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                minWidth: '400px',
            }}>
                <h2 style={{ marginTop: 0, color: '#333', marginBottom: '20px' }}>
                    Kanat Ekle
                </h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Kanat Tipi:
                        </label>
                        <select
                            value={kanatTipi}
                            onChange={(e) => setKanatTipi(e.target.value as KanatTipi)}
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '16px',
                                border: '2px solid #ccc',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                                backgroundColor: 'white',
                                color: 'black',
                            }}
                        >
                            <option value="PENCERE">Pencere Kanadı</option>
                            <option value="KAPI">Kapı Kanadı</option>
                        </select>
                    </div>

                    {kanatTipi === 'PENCERE' ? (
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                color: '#555',
                                fontWeight: 'bold',
                            }}>
                                Açılım Tipi:
                            </label>
                            <select
                                value={pencereAcilimTipi}
                                onChange={(e) => setPencereAcilimTipi(e.target.value as PencereAcilimTipi)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    fontSize: '16px',
                                    border: '2px solid #ccc',
                                    borderRadius: '4px',
                                    boxSizing: 'border-box',
                                    backgroundColor: 'white',
                                    color: 'black',
                                }}
                            >
                                <option value="SAGA_TEK">Sağa Tek Açılım</option>
                                <option value="SOLA_TEK">Sola Tek Açılım</option>
                                <option value="SAGA_CIFT">Sağa Çift Açılım</option>
                                <option value="SOLA_CIFT">Sola Çift Açılım</option>
                            </select>
                        </div>
                    ) : (
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                color: '#555',
                                fontWeight: 'bold',
                            }}>
                                Kapı Tipi:
                            </label>
                            <select
                                value={kapiTipi}
                                onChange={(e) => setKapiTipi(e.target.value as KapiTipi)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    fontSize: '16px',
                                    border: '2px solid #ccc',
                                    borderRadius: '4px',
                                    boxSizing: 'border-box',
                                    backgroundColor: 'white',
                                    color: 'black',
                                }}
                            >
                                <option value="BALKON_SAGA">Balkon Kapısı - Sağa Açılım</option>
                                <option value="BALKON_SOLA">Balkon Kapısı - Sola Açılım</option>
                                <option value="KILITLI_SAGA">Kilitli Kapı - Sağa Açılım</option>
                                <option value="KILITLI_SOLA">Kilitli Kapı - Sola Açılım</option>
                                <option value="IC_SAGA">İç Kapı - Sağa Açılım</option>
                                <option value="IC_SOLA">İç Kapı - Sola Açılım</option>
                                <option value="WC_SAGA">WC Kapısı - Sağa Açılım</option>
                                <option value="WC_SOLA">WC Kapısı - Sola Açılım</option>
                            </select>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={onCancel}
                            style={{
                                flex: 1,
                                padding: '12px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                color: '#666',
                                backgroundColor: '#f0f0f0',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e0e0e0'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            style={{
                                flex: 1,
                                padding: '12px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                color: 'white',
                                backgroundColor: '#4CAF50',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#45a049'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#4CAF50'}
                        >
                            Ekle
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
