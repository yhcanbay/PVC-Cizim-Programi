import type { DtoPvcMeasure, Kasa } from '../../types';
import { DrawingThumbnail } from '../drawing/DrawingThumbnail';
import type { DrawingOptions } from './QuoteToolbar';

export interface DrawnMeasure {
    measure: DtoPvcMeasure;
    drawing: Kasa;
    /** Position in the job's list of measures, starting at 1. */
    number: number;
}

interface QuoteDrawingsProps {
    drawings: DrawnMeasure[];
    options: DrawingOptions;
    onImageReady: (measureNumber: number) => void;
}

/** Longest side of a drawing on paper at 100 %, in mm. */
const DRAWING_SIZE = 52;

export default function QuoteDrawings({ drawings, options, onImageReady }: QuoteDrawingsProps) {
    return (
        <div className={`quote-drawings-section${options.separatePage ? ' separate-page' : ''}`}>
            <h2>Ölçüm Çizimleri</h2>
            <div className="quote-drawings-grid">
                {drawings.map(({ measure, drawing, number }) => {
                    const scale = DRAWING_SIZE * options.scale / Math.max(measure.en, measure.boy);
                    return (
                        <DrawingThumbnail
                            key={measure.measureId}
                            drawingObj={drawing}
                            width={measure.en * scale}
                            height={measure.boy * scale}
                            measureNumber={number}
                            measureWidth={measure.en}
                            measureHeight={measure.boy}
                            quantity={measure.quantity}
                            onImageReady={onImageReady}
                        />
                    );
                })}
            </div>
        </div>
    );
}
