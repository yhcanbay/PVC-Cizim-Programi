import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { DtoPvcMeasure } from '../../types';
import { parseDrawing } from '../../utils/drawingTree';
import { Button } from '../ui/Button';

// The drawing library is large, so the rest of the page does not wait for it.
const DrawingPreview = lazy(() => import('../drawing/DrawingPreview'));

interface MeasureCardProps {
    measure: DtoPvcMeasure;
    number: number;
    onQuantityChange: (quantity: number) => void;
    onDelete: () => void;
}

const MAX_QUANTITY = 1000;

export function MeasureCard({ measure, number, onQuantityChange, onDelete }: MeasureCardProps) {
    const { quantity } = measure;
    const drawing = useMemo(() => parseDrawing(measure.drawingData), [measure.drawingData]);

    return (
        <div className="measure-card lift">
            <div className="measure-card-head">
                <strong>Ölçü #{number}</strong>
                <Button variant="danger" size="xs" onClick={onDelete}>Sil</Button>
            </div>
            <div className="measure-card-body">
                {drawing && (
                    <Link className="measure-drawing" to={`/drawing/${measure.jobId}/${measure.measureId}`}>
                        <span className="measure-preview">
                            <Suspense fallback={null}><DrawingPreview drawing={drawing} /></Suspense>
                        </span>
                        <span className="measure-edit"><span>✏️</span> Çizimi Düzenle</span>
                    </Link>
                )}
                <div className="measure-size">
                    <span>Boyutlar:</span>
                    <strong>{measure.en ? `${measure.en} x ${measure.boy} mm` : 'Standart'}</strong>
                </div>
                <div className="measure-quantity">
                    <button type="button" disabled={quantity <= 1} onClick={() => onQuantityChange(quantity - 1)}>−</button>
                    <strong>{quantity} Adet</strong>
                    <button type="button" disabled={quantity >= MAX_QUANTITY} onClick={() => onQuantityChange(quantity + 1)}>+</button>
                </div>
            </div>
        </div>
    );
}
