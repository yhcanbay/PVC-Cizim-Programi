import React from 'react';

// Glass Types
type GlassType = 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';

interface LeftSidebarProps {
    paintMode: GlassType | null;
    setPaintMode: (mode: GlassType | null) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ paintMode, setPaintMode }) => {

    const options: { id: GlassType; label: string; color: string; borderColor: string }[] = [
        { id: 'TEK_CAM', label: 'Tek Cam', color: '#4FC3F7', borderColor: '#29B6F6' },
        { id: 'CIFT_CAM', label: 'Çift Cam', color: '#2196F3', borderColor: '#1976D2' },
        { id: 'ISICAM', label: 'Isıcam', color: '#0277BD', borderColor: '#01579B' },
        { id: 'SINERJI_ISICAM', label: 'Sinerji', color: '#00897B', borderColor: '#004D40' },
        { id: 'BUZLU_ISICAM', label: 'Buzlu Isıcam', color: '#0288D1', borderColor: '#01579B' },
        { id: 'BUZLU_TEK_CAM', label: 'Buzlu Tek', color: '#81D4FA', borderColor: '#4FC3F7' },
        { id: 'BUZLU_CIFT_CAM', label: 'Buzlu Çift', color: '#039BE5', borderColor: '#0288D1' },
        { id: 'LAMBIRI', label: 'Lambiri', color: '#FF9800', borderColor: '#F57C00' },
        { id: 'BOS', label: 'Boş', color: '#9E9E9E', borderColor: '#616161' },
    ];

    return (
        <div style={{
            width: '200px',
            backgroundColor: '#ffffff',
            borderRight: '1px solid #e0e0e0',
            display: 'flex',
            flexDirection: 'column',
            padding: '20px',
            boxSizing: 'border-box',
            height: '100%',
            overflowY: 'auto'
        }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333', fontSize: '16px', borderBottom: '2px solid #2196F3', paddingBottom: '10px' }}>
                🎨 Hızlı Dolgu
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {options.map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => setPaintMode(paintMode === opt.id ? null : opt.id)}
                        style={{
                            padding: '12px',
                            fontSize: '14px',
                            color: paintMode === opt.id ? '#fff' : '#333',
                            backgroundColor: paintMode === opt.id ? opt.color : '#f5f5f5',
                            border: `2px solid ${paintMode === opt.id ? opt.borderColor : '#e0e0e0'}`,
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: paintMode === opt.id ? 'bold' : 'normal',
                            textAlign: 'left',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}
                    >
                        <span>{opt.label}</span>
                        {paintMode === opt.id && <span>✓</span>}
                    </button>
                ))}
            </div>

            {paintMode && (
                <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#E3F2FD', borderRadius: '4px', fontSize: '12px', color: '#0D47A1' }}>
                    <strong>Mod Aktif:</strong><br />
                    Çizimdeki alanlara tıklayarak seçili dolguyu uygulayın.
                </div>
            )}
        </div>
    );
};
