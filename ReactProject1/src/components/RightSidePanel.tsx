import React, { useState, useEffect } from 'react';
import { KanatTipi, PencereAcilimTipi, KapiTipi } from '../types';

interface RightSidePanelProps {
    // Selection State
    selectedArea: { id: string; width: number; height: number } | null;
    selectedComponentType: 'KASA' | 'KAYIT' | 'KANAT' | 'DOLGU' | null;

    // Operation States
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
    onActionSelect: (action: 'YATAY_BOL' | 'DIKEY_BOL' | 'PENCERE_KANAT' | 'KAPI_KANAT' | 'DOLGU_DEGISTIR' | 'SIL') => void;
    onSplitSubmit: (distance: number) => void;
    onKanatSubmit: (kanatTipi: KanatTipi, pencereAcilimTipi?: PencereAcilimTipi, kapiTipi?: KapiTipi) => void;
    onDolguSubmit: (dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS') => void;
    onCancel: () => void;
}

export const RightSidePanel: React.FC<RightSidePanelProps> = ({
    selectedArea,
    selectedComponentType,
    splitState,
    kanatState,
    dolguState,
    onActionSelect,
    onSplitSubmit,
    onKanatSubmit,
    onDolguSubmit,
    onCancel
}) => {
    // Internal states for forms
    const [splitDistance, setSplitDistance] = useState('');
    const [pencereAcilimTipi, setPencereAcilimTipi] = useState<PencereAcilimTipi>('SAGA_TEK');
    const [kapiTipi, setKapiTipi] = useState<KapiTipi>('BALKON_SAGA');
    const [dolguTipi, setDolguTipi] = useState(dolguState.currentDolguTipi);

    // Sync internal state with props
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
        if (kanatState.kanatTipi === 'PENCERE') {
            onKanatSubmit('PENCERE', pencereAcilimTipi, undefined);
        } else {
            onKanatSubmit('KAPI', undefined, kapiTipi);
        }
    };

    const handleDolguSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onDolguSubmit(dolguTipi);
    };

    // --- RENDER HELPERS ---
    const renderHeader = (title: string) => (
        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333', fontSize: '18px', borderBottom: '2px solid #2196F3', paddingBottom: '10px' }}>
            {title}
        </h3>
    );

    const renderButton = (label: string, onClick: () => void, color: string = '#2196F3') => (
        <button
            onClick={onClick}
            style={{
                width: '100%',
                padding: '12px',
                marginBottom: '10px',
                backgroundColor: color,
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                transition: 'transform 0.1s',
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
            {label}
        </button>
    );

    // --- MAIN RENDER LOGIC ---

    // 1. Operation Mode (Form)
    if (splitState.visible) {
        return (
            <div className="bottom-sheet-mobile" style={panelStyle}>
                {renderHeader(splitState.direction === 'YATAY' ? 'Yatay Bölme' : 'Dikey Bölme')}
                <form onSubmit={handleSplitSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={labelStyle}>{splitState.direction === 'YATAY' ? 'Üstten mesafe (mm):' : 'Soldan mesafe (mm):'}</label>
                        <input
                            type="number"
                            value={splitDistance}
                            onChange={(e) => setSplitDistance(e.target.value)}
                            min="1"
                            max={splitState.maxDistance - 1}
                            required
                            style={inputStyle}
                            autoFocus
                        />
                        <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>Max: {splitState.maxDistance} mm</div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" onClick={onCancel} style={{ ...cancelButtonStyle, flex: 1 }}>İptal</button>
                        <button type="submit" style={{ ...submitButtonStyle, flex: 1 }}>Uygula</button>
                    </div>
                </form>
            </div>
        );
    }

    if (kanatState.visible) {
        return (
            <div className="bottom-sheet-mobile" style={panelStyle}>
                {renderHeader(kanatState.kanatTipi === 'PENCERE' ? 'Pencere Kanadı Ekle' : 'Kapı Kanadı Ekle')}
                <form onSubmit={handleKanatSubmit}>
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
                                ].map(opt => (
                                    <div
                                        key={opt.id}
                                        onClick={() => setPencereAcilimTipi(opt.id as any)}
                                        style={{ ...optionStyle, ...(pencereAcilimTipi === opt.id ? selectedOptionStyle : {}) }}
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
                                ].map(opt => (
                                    <div
                                        key={opt.id}
                                        onClick={() => setKapiTipi(opt.id as any)}
                                        style={{ ...optionStyle, ...(kapiTipi === opt.id ? selectedOptionStyle : {}) }}
                                    >
                                        {opt.label}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" onClick={onCancel} style={{ ...cancelButtonStyle, flex: 1 }}>İptal</button>
                        <button type="submit" style={{ ...submitButtonStyle, flex: 1 }}>Ekle</button>
                    </div>
                </form>
            </div>
        );
    }

    if (dolguState.visible) {
        return (
            <div className="bottom-sheet-mobile" style={panelStyle}>
                {renderHeader('Dolgu Özellikleri')}
                <form onSubmit={handleDolguSubmit}>
                    <div style={{ marginBottom: '15px' }}>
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
                            ].map(opt => (
                                <div
                                    key={opt.id}
                                    onClick={() => setDolguTipi(opt.id as any)}
                                    style={{ ...optionStyle, ...(dolguTipi === opt.id ? selectedOptionStyle : {}) }}
                                >
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" onClick={onCancel} style={{ ...cancelButtonStyle, flex: 1 }}>İptal</button>
                        <button type="submit" style={{ ...submitButtonStyle, flex: 1 }}>Güncelle</button>
                    </div>
                </form>
            </div>
        );
    }

    // 2. Selection Mode (Actions)
    if (selectedArea && selectedComponentType === 'DOLGU') {
        return (
            <div className="bottom-sheet-mobile" style={panelStyle}>
                {renderHeader('İşlemler')}
                <div style={{ marginBottom: '15px', color: '#666' }}>
                    Seçili alan: <strong>{Math.round(selectedArea.width)} x {Math.round(selectedArea.height)}</strong>
                </div>

                {renderButton('↔️ Yatay Böl', () => onActionSelect('YATAY_BOL'))}
                {renderButton('↕️ Dikey Böl', () => onActionSelect('DIKEY_BOL'))}
                <div style={{ height: '10px' }} />
                {renderButton('🔲 Pencere Kanadı Ekle', () => onActionSelect('PENCERE_KANAT'), '#4CAF50')}
                {renderButton('🚪 Kapı Kanadı Ekle', () => onActionSelect('KAPI_KANAT'), '#4CAF50')}
                <div style={{ height: '10px' }} />
                {renderButton('🎨 Dolgu Değiştir', () => onActionSelect('DOLGU_DEGISTIR'), '#FF9800')}
            </div>
        );
    }

    if (selectedArea && (selectedComponentType === 'KAYIT' || selectedComponentType === 'KANAT')) {
        return (
            <div className="bottom-sheet-mobile" style={panelStyle}>
                {renderHeader(selectedComponentType === 'KAYIT' ? 'Kayıt İşlemleri' : 'Kanat İşlemleri')}
                {renderButton('🗑️ Sil', () => onActionSelect('SIL'), '#F44336')}
            </div>
        );
    }


    // 3. Idle Mode
    return (
        <div className="bottom-sheet-mobile right-panel-idle" style={{ ...panelStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            <div style={{ fontSize: '40px', marginBottom: '20px' }}>👈</div>
            <div style={{ fontSize: '16px', textAlign: 'center' }}>
                İşlem yapmak için çizim üzerindeki bir parçaya tıklayın.
            </div>
        </div>
    );
};

// Styles
const panelStyle: React.CSSProperties = {
    width: '300px',
    backgroundColor: '#fff',
    borderLeft: '1px solid #e0e0e0',
    padding: '20px',
    boxSizing: 'border-box',
    height: '100%',
    overflowY: 'auto'
};

const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '8px',
    color: '#333',
    fontWeight: 'bold',
    fontSize: '14px'
};

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    boxSizing: 'border-box'
};

const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px'
};

const optionStyle: React.CSSProperties = {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    textAlign: 'center',
    cursor: 'pointer',
    fontSize: '13px',
    backgroundColor: '#fafafa',
    transition: 'all 0.2s'
};

const selectedOptionStyle: React.CSSProperties = {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
    color: '#1565C0',
    fontWeight: 'bold'
};

const submitButtonStyle: React.CSSProperties = {
    padding: '12px',
    backgroundColor: '#2196F3',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px'
};

const cancelButtonStyle: React.CSSProperties = {
    padding: '12px',
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px'
};
