import { useState, type FormEvent } from 'react';
import type { FrameOptions } from '../../types';
import { FormField } from '../ui/FormField';
import { Modal } from '../ui/Modal';
import './drawing.css';

interface DimensionInputModalProps {
    onSubmit: (width: number, height: number, options: FrameOptions) => void;
    onCancel: () => void;
    submitLabel: string;
    note?: string;
    /** The frame being changed; left out for a new drawing. */
    initial?: FrameOptions & { genislik: number; yukseklik: number };
}

/** Asks for the outer size, which the backend accepts between 100 and 5000 mm, and the frame profile. */
export function DimensionInputModal({ onSubmit, onCancel, submitLabel, note, initial }: DimensionInputModalProps) {
    const [width, setWidth] = useState(initial ? String(initial.genislik) : '');
    const [height, setHeight] = useState(initial ? String(initial.yukseklik) : '');
    const [options, setOptions] = useState<FrameOptions>({
        profilSerisi: initial?.profilSerisi ?? 'WINAS_70',
        profilTipi: initial?.profilTipi ?? 'L_KASA',
        profilRengi: initial?.profilRengi ?? 'BEYAZ',
    });

    // The browser checks the limits of the number fields before it submits the form.
    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        onSubmit(Number(width), Number(height), options);
    };

    const select = (field: keyof FrameOptions, choices: Record<string, string>) => (
        <select value={options[field]} onChange={(e) => setOptions({ ...options, [field]: e.target.value })}>
            {Object.entries(choices).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
    );

    return (
        <Modal title="Pencere Özellikleri" onClose={onCancel} className="drawing-dialog">
            {note && <p className="drawing-dialog-note">{note}</p>}
            <form onSubmit={handleSubmit}>
                <FormField label="Genişlik (mm):">
                    <input type="number" min="100" max="5000" required autoFocus value={width} onChange={(e) => setWidth(e.target.value)} />
                </FormField>
                <FormField label="Yükseklik (mm):">
                    <input type="number" min="100" max="5000" required value={height} onChange={(e) => setHeight(e.target.value)} />
                </FormField>
                <FormField label="Profil Serisi:">
                    {select('profilSerisi', { WINAS_60: 'Winas 60mm', WINAS_70: 'Winas 70mm', SURME_SERISI: 'Sürme Serisi' })}
                </FormField>
                <FormField label="Kasa Profili:">
                    {select('profilTipi', { L_KASA: 'L Kasa', ORTA_KASA: 'Orta Kasa', PERVAZLI_KASA: 'Pervazlı Kasa' })}
                </FormField>
                <FormField label="Profil Rengi:">
                    {select('profilRengi', { BEYAZ: 'Beyaz', KAHVERENGI: 'Kahverengi', ANTRASIT: 'Antrasit' })}
                </FormField>
                <div className="drawing-form-actions">
                    <button type="button" onClick={onCancel}>İptal</button>
                    <button type="submit">{submitLabel}</button>
                </div>
            </form>
        </Modal>
    );
}
