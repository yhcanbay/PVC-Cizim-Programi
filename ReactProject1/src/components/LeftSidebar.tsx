import React from 'react';

type GlassType = 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';

interface LeftSidebarProps {
    paintMode: GlassType | null;
    setPaintMode: (mode: GlassType | null) => void;
    compact?: boolean;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ paintMode, setPaintMode, compact = false }) => {
    const options: { id: GlassType; label: string; color: string; borderColor: string }[] = [
        { id: 'TEK_CAM', label: 'Tek Cam', color: '#4FC3F7', borderColor: '#29B6F6' },
        { id: 'CIFT_CAM', label: 'Cift Cam', color: '#2196F3', borderColor: '#1976D2' },
        { id: 'ISICAM', label: 'Isicam', color: '#0277BD', borderColor: '#01579B' },
        { id: 'SINERJI_ISICAM', label: 'Sinerji', color: '#00897B', borderColor: '#004D40' },
        { id: 'BUZLU_ISICAM', label: 'Buzlu Isicam', color: '#0288D1', borderColor: '#01579B' },
        { id: 'BUZLU_TEK_CAM', label: 'Buzlu Tek', color: '#81D4FA', borderColor: '#4FC3F7' },
        { id: 'BUZLU_CIFT_CAM', label: 'Buzlu Cift', color: '#039BE5', borderColor: '#0288D1' },
        { id: 'LAMBIRI', label: 'Lambiri', color: '#FF9800', borderColor: '#F57C00' },
        { id: 'BOS', label: 'Bos', color: '#9E9E9E', borderColor: '#616161' },
    ];

    return (
        <div style={{
            width: compact ? '100%' : '200px',
            backgroundColor: '#ffffff',
            borderRight: compact ? 'none' : '1px solid #e0e0e0',
            borderBottom: compact ? '1px solid #e0e0e0' : 'none',
            display: 'flex',
            flexDirection: compact ? 'row' : 'column',
            alignItems: compact ? 'center' : 'stretch',
            gap: compact ? '10px' : 0,
            padding: compact ? '8px 10px' : '20px',
            boxSizing: 'border-box',
            height: compact ? 'auto' : '100%',
            overflowX: compact ? 'auto' : 'hidden',
            overflowY: compact ? 'hidden' : 'auto',
            flexShrink: 0
        }}>
            <h3 style={{
                margin: compact ? '0 4px 0 0' : '0 0 20px 0',
                color: '#333',
                fontSize: compact ? '13px' : '16px',
                borderBottom: compact ? 'none' : '2px solid #2196F3',
                paddingBottom: compact ? 0 : '10px',
                whiteSpace: 'nowrap'
            }}>
                Hizli Dolgu
            </h3>

            <div style={{ display: 'flex', flexDirection: compact ? 'row' : 'column', gap: compact ? '8px' : '10px' }}>
                {options.map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => setPaintMode(paintMode === opt.id ? null : opt.id)}
                        style={{
                            padding: compact ? '9px 10px' : '12px',
                            minWidth: compact ? '104px' : 'auto',
                            fontSize: compact ? '12px' : '14px',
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
                            justifyContent: 'space-between',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        <span>{opt.label}</span>
                        {paintMode === opt.id && <span>✓</span>}
                    </button>
                ))}
            </div>

            {paintMode && !compact && (
                <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#E3F2FD', borderRadius: '4px', fontSize: '12px', color: '#0D47A1' }}>
                    <strong>Mod Aktif:</strong><br />
                    Cizimdeki alanlara tiklayarak secili dolguyu uygulayin.
                </div>
            )}
        </div>
    );
};
