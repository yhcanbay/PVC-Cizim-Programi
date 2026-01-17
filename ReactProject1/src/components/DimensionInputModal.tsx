import React, { useState } from 'react';
import { ProfilRengi, ProfilSerisi } from '../types';

interface DimensionInputModalProps {
    onSubmit: (width: number, height: number, color: ProfilRengi, profilSerisi: ProfilSerisi) => void;
}

export const DimensionInputModal: React.FC<DimensionInputModalProps> = ({ onSubmit }) => {
    const [width, setWidth] = useState('1500');
    const [height, setHeight] = useState('1200');
    const [color, setColor] = useState<ProfilRengi>('BEYAZ');
    const [profilSerisi, setProfilSerisi] = useState<ProfilSerisi>('WINAS_70');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const w = parseFloat(width) || 1500;
        const h = parseFloat(height) || 1200;
        onSubmit(w, h, color, profilSerisi);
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
                padding: '40px',
                borderRadius: '8px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                minWidth: '400px',
            }}>
                <h2 style={{ marginTop: 0, color: '#333', marginBottom: '24px' }}>
                    Pencere Özellikleri
                </h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Genişlik (mm):
                        </label>
                        <input
                            type="number"
                            value={width}
                            onChange={(e) => setWidth(e.target.value)}
                            min="100"
                            max="5000"
                            required
                            autoFocus
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '16px',
                                border: '2px solid #ccc',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Yükseklik (mm):
                        </label>
                        <input
                            type="number"
                            value={height}
                            onChange={(e) => setHeight(e.target.value)}
                            min="100"
                            max="5000"
                            required
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '16px',
                                border: '2px solid #ccc',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Profil Serisi:
                        </label>
                        <select
                            value={profilSerisi}
                            onChange={(e) => setProfilSerisi(e.target.value as ProfilSerisi)}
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
                            <option value="WINAS_60">Winas 60mm</option>
                            <option value="WINAS_70">Winas 70mm</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Profil Rengi:
                        </label>
                        <select
                            value={color}
                            onChange={(e) => setColor(e.target.value as ProfilRengi)}
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '16px',
                                border: '2px solid #ccc',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                                backgroundColor: 'white',
                                color: 'black', // Explicitly set text color to black
                            }}
                        >
                            <option value="BEYAZ">Beyaz</option>
                            <option value="KAHVERENGI">Kahverengi</option>
                            <option value="ANTRASIT">Antrasit</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '14px',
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
                        Başlat
                    </button>
                </form>
            </div>
        </div>
    );
};
