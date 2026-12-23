import type { DolguTipi } from '../../types';
import { FILL_OPTIONS } from '../../utils/drawingOptions';

interface FillPaletteProps {
    /** The filling that a click on the drawing applies, or null when painting is off. */
    paint: DolguTipi | null;
    onPaintChange: (paint: DolguTipi | null) => void;
    /** A single row above the drawing, for phones. */
    compact: boolean;
}

export function FillPalette({ paint, onPaintChange, compact }: FillPaletteProps) {
    return (
        <div className={compact ? 'fill-palette compact' : 'fill-palette'}>
            <h3>Hızlı Dolgu</h3>
            <div className="fill-palette-options">
                {FILL_OPTIONS.map(({ id, label, color, borderColor }) => {
                    const active = paint === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onPaintChange(active ? null : id)}
                            style={active ? { backgroundColor: color, borderColor } : undefined}
                        >
                            <span>{label}</span>
                            {active && <span>✓</span>}
                        </button>
                    );
                })}
            </div>
            {paint && !compact && (
                <div className="fill-palette-hint">
                    <strong>Mod Aktif:</strong><br />
                    Çizimdeki alanlara tıklayarak seçili dolguyu uygulayın.
                </div>
            )}
        </div>
    );
}
