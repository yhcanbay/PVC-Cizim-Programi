import React from 'react';

interface SelectedArea {
    id: string;
    width: number;
    height: number;
}

interface ActionPanelProps {
    selectedArea: SelectedArea | null;
    onYatayBol: () => void;
    onDikeyBol: () => void;
    onPencereKanatiEkle: () => void;
    onKapiKanatiEkle: () => void;
    onDolguDegistir: () => void;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
    selectedArea,
    onYatayBol,
    onDikeyBol,
    onPencereKanatiEkle,
    onKapiKanatiEkle,
    onDolguDegistir,
}) => {
    return (
        <div style={{
            position: 'fixed',
            right: '20px',
            top: '200px',
            width: '300px',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            padding: '20px',
            zIndex: 100,
        }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#333', fontSize: '18px' }}>
                Kontrol Paneli
            </h3>

            {selectedArea ? (
                <>
                    <div style={{
                        backgroundColor: '#f5f5f5',
                        padding: '12px',
                        borderRadius: '4px',
                        marginBottom: '20px',
                    }}>
                        <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
                            Seçili Alan:
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
                            {selectedArea.width} × {selectedArea.height} mm
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button
                            onClick={onYatayBol}
                            style={{
                                padding: '12px',
                                fontSize: '15px',
                                fontWeight: '500',
                                color: '#333',
                                backgroundColor: 'white',
                                border: '2px solid #e0e0e0',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                                e.currentTarget.style.borderColor = '#2196F3';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                            }}
                        >
                            ➖ Yatay Böl
                        </button>

                        <button
                            onClick={onDikeyBol}
                            style={{
                                padding: '12px',
                                fontSize: '15px',
                                fontWeight: '500',
                                color: '#333',
                                backgroundColor: 'white',
                                border: '2px solid #e0e0e0',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                                e.currentTarget.style.borderColor = '#2196F3';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                            }}
                        >
                            ➗ Dikey Böl
                        </button>

                        <button
                            onClick={onPencereKanatiEkle}
                            style={{
                                padding: '12px',
                                fontSize: '15px',
                                fontWeight: '500',
                                color: '#333',
                                backgroundColor: 'white',
                                border: '2px solid #e0e0e0',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                                e.currentTarget.style.borderColor = '#4CAF50';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                            }}
                        >
                            🪟 Pencere Kanadı Ekle
                        </button>

                        <button
                            onClick={onKapiKanatiEkle}
                            style={{
                                padding: '12px',
                                fontSize: '15px',
                                fontWeight: '500',
                                color: '#333',
                                backgroundColor: 'white',
                                border: '2px solid #e0e0e0',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                                e.currentTarget.style.borderColor = '#4CAF50';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                            }}
                        >
                            🚪 Kapı Kanadı Ekle
                        </button>

                        <button
                            onClick={onDolguDegistir}
                            style={{
                                padding: '12px',
                                fontSize: '15px',
                                fontWeight: '500',
                                color: '#333',
                                backgroundColor: 'white',
                                border: '2px solid #e0e0e0',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.backgroundColor = '#f5f5f5';
                                e.currentTarget.style.borderColor = '#FF9800';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.backgroundColor = 'white';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                            }}
                        >
                            🎨 Dolgu Tipini Değiştir
                        </button>
                    </div>
                </>
            ) : (
                <div style={{
                    textAlign: 'center',
                    padding: '40px 20px',
                    color: '#999',
                    fontSize: '14px',
                }}>
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>👆</div>
                    <div>Bir alana tıklayın</div>
                </div>
            )}
        </div>
    );
};
