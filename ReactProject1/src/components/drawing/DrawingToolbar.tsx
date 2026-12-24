import type { Kasa } from '../../types';
import type { useDrawingHistory } from '../../hooks/useDrawingHistory';

interface DrawingToolbarProps {
    jobName: string;
    customerName: string;
    drawing: Kasa;
    history: Pick<ReturnType<typeof useDrawingHistory>, 'canUndo' | 'canRedo'>;
    saving: boolean;
    onUndo: () => void;
    onRedo: () => void;
    onResize: () => void;
    onSave: () => void;
    onExit: () => void;
}

export function DrawingToolbar({ jobName, customerName, drawing, history, saving, onUndo, onRedo, onResize, onSave, onExit }: DrawingToolbarProps) {
    return (
        <>
            <div className="drawing-header">
                <h1>{jobName} {customerName && <span>- {customerName}</span>}</h1>
                <div className="drawing-header-actions">
                    <button type="button" className="exit" onClick={onExit}>← Geri Dön</button>
                    <button type="button" className="save" onClick={onSave} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
                </div>
            </div>
            <div className="drawing-info-bar">
                <div className="drawing-info-dimensions">
                    <span><strong>Genişlik:</strong> {drawing.genislik} mm</span>
                    <span><strong>Yükseklik:</strong> {drawing.yukseklik} mm</span>
                    <button type="button" onClick={onResize}>Değiştir</button>
                </div>
                <div className="drawing-history-actions">
                    <button type="button" onClick={onUndo} disabled={!history.canUndo}>← Geri Al</button>
                    <button type="button" onClick={onRedo} disabled={!history.canRedo}>İleri Al →</button>
                </div>
            </div>
        </>
    );
}
