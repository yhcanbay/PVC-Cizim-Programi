import { Button } from '../ui/Button';

export interface DrawingOptions {
    scale: number;
    separatePage: boolean;
}

interface QuoteToolbarProps {
    kdvRate: number;
    kdvRates: number[];
    onKdvRateChange: (rate: number) => void;
    /** Null when the quote is printed without drawings. */
    drawingOptions: DrawingOptions | null;
    onDrawingOptionsChange: (options: DrawingOptions) => void;
    saving: boolean;
    disabled: boolean;
    onSave: () => void;
    onPrint: () => void;
}

/** Everything above the sheet that is not printed. */
export function QuoteToolbar({
    kdvRate, kdvRates, onKdvRateChange, drawingOptions, onDrawingOptionsChange, saving, disabled, onSave, onPrint,
}: QuoteToolbarProps) {
    return (
        <div className="quote-toolbar">
            {drawingOptions && (
                <div className="quote-drawing-options">
                    <label className="quote-scale">
                        <span>Çizim ölçeği</span>
                        <input
                            type="range"
                            min="0.6"
                            max="1.8"
                            step="0.1"
                            value={drawingOptions.scale}
                            onChange={(e) => onDrawingOptionsChange({ ...drawingOptions, scale: Number(e.target.value) })}
                        />
                        <span className="quote-scale-value">%{Math.round(drawingOptions.scale * 100)}</span>
                    </label>
                    <label className="quote-separate-page">
                        <input
                            type="checkbox"
                            checked={drawingOptions.separatePage}
                            onChange={(e) => onDrawingOptionsChange({ ...drawingOptions, separatePage: e.target.checked })}
                        />
                        <span>Ayrı sayfada yazdır</span>
                    </label>
                </div>
            )}

            <label className="quote-kdv">
                KDV oranı
                <select value={kdvRate} onChange={(e) => onKdvRateChange(Number(e.target.value))}>
                    {kdvRates.map(rate => <option key={rate} value={rate}>%{rate}</option>)}
                </select>
            </label>

            <div className="quote-buttons">
                <Button variant="success" onClick={onSave} disabled={saving || disabled}>
                    {saving ? 'Kaydediliyor...' : '💾 Bu Teklifi Kaydet'}
                </Button>
                <Button onClick={onPrint} disabled={disabled}>🖨️ PDF Olarak İndir/Yazdır</Button>
            </div>
        </div>
    );
}
