import React, { useState } from 'react';

interface DolguInputModalProps {
    currentDolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';
    onSubmit: (dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS') => void;
    onCancel: () => void;
}

export const DolguInputModal: React.FC<DolguInputModalProps> = ({ currentDolguTipi, onSubmit, onCancel }) => {
    const [dolguTipi, setDolguTipi] = useState<'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS'>(currentDolguTipi);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(dolguTipi);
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
                    Dolgu Tipini Değiştir
                </h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Dolgu Tipi:
                        </label>
                        <select
                            value={dolguTipi}
                            onChange={(e) => setDolguTipi(e.target.value as any)}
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
                            <option value="TEK_CAM">Tek Cam</option>
                            <option value="CIFT_CAM">Çift Cam</option>
                            <option value="ISICAM">Isıcam (Klasik)</option>
                            <option value="SINERJI_ISICAM">Sinerji Isıcam</option>
                            <option value="BUZLU_ISICAM">Buzlu Isıcam</option>
                            <option value="BUZLU_TEK_CAM">Buzlu Tek Cam</option>
                            <option value="BUZLU_CIFT_CAM">Buzlu Çift Cam</option>
                            <option value="LAMBIRI">Lambiri (Dikey Çizgili)</option>
                            <option value="BOS">Boş</option>
                        </select>
                    </div>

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
                            Değiştir
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
