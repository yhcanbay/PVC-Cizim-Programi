import React, { useState } from 'react';
import { ProfilRengi, ProfilSerisi, ProfilTipi } from '../types';

interface DimensionInputModalProps {
    onSubmit: (width: number, height: number, color: ProfilRengi, profilSerisi: ProfilSerisi, profilTipi: ProfilTipi) => void;
    initialWidth?: number;
    initialHeight?: number;
    initialColor?: ProfilRengi;
    initialProfilSerisi?: ProfilSerisi;
    initialProfilTipi?: ProfilTipi;
}

export const DimensionInputModal: React.FC<DimensionInputModalProps> = ({
    onSubmit,
    initialWidth,
    initialHeight,
    initialColor = 'BEYAZ',
    initialProfilSerisi = 'WINAS_70',
    initialProfilTipi = 'L_KASA'
}) => {
    const [width, setWidth] = useState(initialWidth ? String(initialWidth) : '');
    const [height, setHeight] = useState(initialHeight ? String(initialHeight) : '');
    const [color, setColor] = useState<ProfilRengi>(initialColor);
    const [profilSerisi, setProfilSerisi] = useState<ProfilSerisi>(initialProfilSerisi);
    const [profilTipi, setProfilTipi] = useState<ProfilTipi>(initialProfilTipi);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const w = parseFloat(width);
        const h = parseFloat(height);

        if (!width.trim() || !height.trim()) {
            alert('Lütfen genişlik ve yükseklik değerlerini girin.');
            return;
        }

        if (isNaN(w) || isNaN(h) || w < 100 || h < 100 || w > 5000 || h > 5000) {
            alert('Genişlik ve yükseklik 100 ile 5000 mm arasında olmalıdır.');
            return;
        }

        onSubmit(w, h, color, profilSerisi, profilTipi);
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
                            <option value="SURME_SERISI">Sürme Serisi</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontWeight: 'bold',
                        }}>
                            Kasa Profili:
                        </label>
                        <select
                            value={profilTipi}
                            onChange={(e) => setProfilTipi(e.target.value as ProfilTipi)}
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
                            <option value="L_KASA">L Kasa</option>
                            <option value="ORTA_KASA">Orta Kasa</option>
                            <option value="PERVAZLI_KASA">Pervazlı Kasa</option>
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
