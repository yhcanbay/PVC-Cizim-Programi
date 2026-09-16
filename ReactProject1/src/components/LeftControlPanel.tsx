import React, { useState, useEffect } from 'react';
import { KanatTipi, PencereAcilimTipi, KapiTipi } from '../types';

interface LeftControlPanelProps {
    // Mode states
    splitState: {
        visible: boolean;
        direction: 'YATAY' | 'DIKEY';
        maxDistance: number;
    };
    kanatState: {
        visible: boolean;
        kanatTipi: KanatTipi;
    };
    dolguState: {
        visible: boolean;
        currentDolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';
    };

    // Actions
    onSplitSubmit: (distance: number) => void;
    onKanatSubmit: (kanatTipi: KanatTipi, pencereAcilimTipi?: PencereAcilimTipi, kapiTipi?: KapiTipi) => void;
    onDolguSubmit: (dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS') => void;
    onCancel: () => void;
}

export const LeftControlPanel: React.FC<LeftControlPanelProps> = ({
    splitState,
    kanatState,
    dolguState,
    onSplitSubmit,
    onKanatSubmit,
    onDolguSubmit,
    onCancel
}) => {
    // Internal states for forms
    const [splitDistance, setSplitDistance] = useState('');

    // Default values
    const [pencereAcilimTipi, setPencereAcilimTipi] = useState<PencereAcilimTipi>('SAGA_TEK');
    const [kapiTipi, setKapiTipi] = useState<KapiTipi>('BALKON_SAGA');

    const [dolguTipi, setDolguTipi] = useState<'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS'>('CIFT_CAM');

    // Reset forms when visibility changes
    useEffect(() => {
        if (splitState.visible) {
            setSplitDistance('');
        }
    }, [splitState.visible, splitState.maxDistance]);

    useEffect(() => {
        if (dolguState.visible) {
            setDolguTipi(dolguState.currentDolguTipi);
        }
    }, [dolguState.visible, dolguState.currentDolguTipi]);

    // Handlers
    const handleSplitSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = parseFloat(splitDistance);

        if (!splitDistance.trim()) {
            alert('Lütfen bölme mesafesini girin.');
            return;
        }

        if (!isNaN(value) && value > 0 && value < splitState.maxDistance) {
            onSplitSubmit(value);
            return;
        }

        alert(`Bölme mesafesi 1 ile ${splitState.maxDistance - 1} mm arasında olmalıdır.`);
    };

    const handleKanatSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Use the type coming from props (determined by which button was clicked)
        const type = kanatState.kanatTipi;

        if (type === 'PENCERE') {
            onKanatSubmit(type, pencereAcilimTipi, undefined);
        } else {
            onKanatSubmit(type, undefined, kapiTipi);
        }
    };

    const handleDolguSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onDolguSubmit(dolguTipi);
    };

    // Determine what to render
    let content = null;
    let title = '';

    if (splitState.visible) {
        title = splitState.direction === 'YATAY' ? 'Yatay Bölme' : 'Dikey Bölme';
        content = (
            <form onSubmit={handleSplitSubmit}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontSize: '14px' }}>
                        {splitState.direction === 'YATAY' ? 'Üstten mesafe (mm):' : 'Soldan mesafe (mm):'}
                    </label>
                    <input
                        type="number"
                        value={splitDistance}
                        onChange={(e) => setSplitDistance(e.target.value)}
                        min="1"
                        max={splitState.maxDistance - 1}
                        step="1"
                        required
                        autoFocus
                        style={{
                            width: '100%',
                            padding: '10px',
                            fontSize: '14px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            boxSizing: 'border-box',
                        }}
                    />
                    <div style={{ marginTop: '6px', fontSize: '12px', color: '#666' }}>
                        Maks: {splitState.maxDistance} mm
                    </div>
                </div>
                <div style={buttonGroupStyle}>
                    <button type="submit" style={submitButtonStyle}>Uygula</button>
                    <button type="button" onClick={onCancel} style={cancelButtonStyle}>İptal</button>
                </div>
            </form>
        );
    } else if (kanatState.visible) {
        // Dynamic title based on type
        title = kanatState.kanatTipi === 'PENCERE' ? 'Pencere Ekle' : 'Kapı Ekle';
        content = (
            <form onSubmit={handleKanatSubmit}>
                {/* No Kanat Tipi selector, it's determined by the action */}

                {kanatState.kanatTipi === 'PENCERE' ? (
                    <div style={{ marginBottom: '15px' }}>
                        <label style={labelStyle}>Açılım Tipi:</label>
                        <div style={gridStyle}>
                            {[
                                { id: 'SAGA_TEK', label: 'Sağa Tek' },
                                { id: 'SOLA_TEK', label: 'Sola Tek' },
                                { id: 'SAGA_CIFT', label: 'Sağa Çift' },
                                { id: 'SOLA_CIFT', label: 'Sola Çift' },
                                { id: 'VASISTAS', label: 'Vasistas' },
                            ].map((opt) => (
                                <div
                                    key={opt.id}
                                    onClick={() => setPencereAcilimTipi(opt.id as PencereAcilimTipi)}
                                    style={{
                                        ...optionStyle,
                                        ...(pencereAcilimTipi === opt.id ? selectedOptionStyle : {})
                                    }}
                                >
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div style={{ marginBottom: '15px' }}>
                        <label style={labelStyle}>Kapı Tipi:</label>
                        <div style={gridStyle}>
                            {[
                                { id: 'BALKON_SAGA', label: 'Balkon Sağa' },
                                { id: 'BALKON_SOLA', label: 'Balkon Sola' },
                                { id: 'KILITLI_SAGA', label: 'Kilitli Sağa' },
                                { id: 'KILITLI_SOLA', label: 'Kilitli Sola' },
                                { id: 'IC_SAGA', label: 'İç Sağa' },
                                { id: 'IC_SOLA', label: 'İç Sola' },
                                { id: 'WC_SAGA', label: 'WC Sağa' },
                                { id: 'WC_SOLA', label: 'WC Sola' },
                            ].map((opt) => (
                                <div
                                    key={opt.id}
                                    onClick={() => setKapiTipi(opt.id as KapiTipi)}
                                    style={{
                                        ...optionStyle,
                                        ...(kapiTipi === opt.id ? selectedOptionStyle : {})
                                    }}
                                >
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={buttonGroupStyle}>
                    <button type="submit" style={submitButtonStyle}>Ekle</button>
                    <button type="button" onClick={onCancel} style={cancelButtonStyle}>İptal</button>
                </div>
            </form>
        );
    } else if (dolguState.visible) {
        title = 'Dolgu Özellikleri';
        content = (
            <form onSubmit={handleDolguSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <label style={labelStyle}>Dolgu Tipi:</label>
                    <div style={gridStyle}>
                        {[
                            { id: 'TEK_CAM', label: 'Tek Cam' },
                            { id: 'CIFT_CAM', label: 'Çift Cam' },
                            { id: 'ISICAM', label: 'Isıcam' },
                            { id: 'SINERJI_ISICAM', label: 'Sinerji' },
                            { id: 'BUZLU_ISICAM', label: 'Buzlu Isıcam' },
                            { id: 'BUZLU_TEK_CAM', label: 'Buzlu Tek' },
                            { id: 'BUZLU_CIFT_CAM', label: 'Buzlu Çift' },
                            { id: 'LAMBIRI', label: 'Lambiri' },
                            { id: 'BOS', label: 'Boş' },
                        ].map((opt) => (
                            <div
                                key={opt.id}
                                onClick={() => setDolguTipi(opt.id as any)}
                                style={{
                                    ...optionStyle,
                                    ...(dolguTipi === opt.id ? selectedOptionStyle : {})
                                }}
                            >
                                {opt.label}
                            </div>
                        ))}
                    </div>
                </div>
                <div style={buttonGroupStyle}>
                    <button type="submit" style={submitButtonStyle}>Güncelle</button>
                    <button type="button" onClick={onCancel} style={cancelButtonStyle}>İptal</button>
                </div>
            </form>
        );
    } else {
        return (
            <div style={containerStyle}>
                <div style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>
                    <div style={{ fontSize: '24px', marginBottom: '10px' }}>👈</div>
                    <div>İşlem Seçiniz</div>
                    <div style={{ fontSize: '12px', marginTop: '5px' }}>
                        Sağ panelden işlem seçerek özellikleri buradan düzenleyebilirsiniz.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={containerStyle}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#333' }}>
                {title}
            </h3>
            {content}
        </div>
    );
};

// Styles
const containerStyle: React.CSSProperties = {
    position: 'fixed',
    left: '20px',
    top: '200px',
    width: '300px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    padding: '20px',
    zIndex: 100,
    maxHeight: 'calc(100vh - 240px)',
    overflowY: 'auto'
};

const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '5px',
    color: '#333',
    fontWeight: '500',
    fontSize: '14px'
};

const buttonGroupStyle: React.CSSProperties = {
    display: 'flex',
    gap: '10px',
    marginTop: '20px'
};

const submitButtonStyle: React.CSSProperties = {
    flex: 1,
    padding: '10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px'
};

const cancelButtonStyle: React.CSSProperties = {
    flex: 1,
    padding: '10px',
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
};

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
};

const optionStyle: React.CSSProperties = {
    padding: '10px',
    border: '1px solid #eee',
    borderRadius: '6px',
    cursor: 'pointer',
    textAlign: 'center' as const,
    fontSize: '13px',
    backgroundColor: '#f9f9f9',
    transition: 'all 0.2s',
    color: '#555',
};

const selectedOptionStyle: React.CSSProperties = {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
    color: '#1565C0',
    fontWeight: '500',
    boxShadow: '0 0 0 1px #2196F3 inset',
};
