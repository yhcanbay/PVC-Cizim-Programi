import { Link } from 'react-router-dom';
import type { DtoPvcMeasure } from '../../types';
import { Button } from '../ui/Button';

interface MeasureCardProps {
    measure: DtoPvcMeasure;
    number: number;
    /** The number of units on screen, which may not be saved yet. */
    quantity: number;
    onQuantityChange: (quantity: number) => void;
    onDelete: () => void;
}

const MAX_QUANTITY = 1000;

export function MeasureCard({ measure, number, quantity, onQuantityChange, onDelete }: MeasureCardProps) {
    return (
        <div className="measure-card lift">
            <div className="measure-card-head">
                <strong>Ölçü #{number}</strong>
                <Button variant="danger" size="xs" onClick={onDelete}>Sil</Button>
            </div>
            <div className="measure-card-body">
                <div className="measure-size">
                    <span>Boyutlar:</span>
                    <strong>{measure.en ? `${measure.en} x ${measure.boy} mm` : 'Standart'}</strong>
                </div>
                <div className="measure-quantity">
                    <button type="button" className="less" onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>−</button>
                    <strong>{quantity} Adet</strong>
                    <button type="button" className="more" onClick={() => onQuantityChange(Math.min(MAX_QUANTITY, quantity + 1))}>+</button>
                </div>
                {measure.drawingData && (
                    <Link className="measure-edit" to={`/drawing/${measure.jobId}/${measure.measureId}`}>
                        <span>✏️</span> Çizimi Düzenle / Görüntüle
                    </Link>
                )}
            </div>
        </div>
    );
}
