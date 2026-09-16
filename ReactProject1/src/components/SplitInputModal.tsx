import React, { useState } from 'react';

interface SplitInputModalProps {
    onSubmit: (distance: number) => void;
    onCancel: () => void;
    direction: 'YATAY' | 'DIKEY';
    maxDistance: number;
}

export const SplitInputModal: React.FC<SplitInputModalProps> = ({
    onSubmit,
    onCancel,
    direction,
    maxDistance
}) => {
    const [distance, setDistance] = useState('');
    const isHorizontal = direction === 'YATAY';
    const label = isHorizontal
        ? 'Üstten kaç mm mesafede bölmek istersiniz?'
        : 'Soldan kaç mm mesafede bölmek istersiniz?';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = parseFloat(distance);

        if (!distance.trim()) {
            alert('Lütfen bölme mesafesini girin.');
            return;
        }

        if (!isNaN(value) && value > 0 && value < maxDistance) {
            onSubmit(value);
            return;
        }

        alert(`Bölme mesafesi 1 ile ${maxDistance - 1} mm arasında olmalıdır.`);
    };

    const handleBackgroundClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onCancel();
        }
    };

    return (
        <div
            onClick={handleBackgroundClick}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 2000,
            }}
        >
            <div style={{
                backgroundColor: 'white',
                padding: '30px',
                borderRadius: '8px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                minWidth: '400px',
            }}>
                <h3 style={{ marginTop: 0, color: '#333', marginBottom: '20px' }}>
                    {isHorizontal ? 'Yatay Bölme' : 'Dikey Bölme'}
                </h3>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            color: '#555',
                            fontSize: '14px',
                        }}>
                            {label}
                        </label>
                        <input
                            type="number"
                            value={distance}
                            onChange={(e) => setDistance(e.target.value)}
                            min="1"
                            max={maxDistance - 1}
                            step="1"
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
                        <div style={{
                            marginTop: '6px',
                            fontSize: '12px',
                            color: '#666',
                        }}>
                            Maksimum: {maxDistance} mm
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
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
                            Böl
                        </button>
                        <button
                            type="button"
                            onClick={onCancel}
                            style={{
                                flex: 1,
                                padding: '12px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                color: '#555',
                                backgroundColor: '#f0f0f0',
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e0e0e0'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                        >
                            İptal
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
