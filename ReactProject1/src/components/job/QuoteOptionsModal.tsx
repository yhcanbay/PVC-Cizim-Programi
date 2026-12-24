import { useState, type FormEvent } from 'react';
import { loadQuoteOptions, saveQuoteOptions } from '../../utils/quoteOptions';
import { Button } from '../ui/Button';
import { Modal, ModalActions } from '../ui/Modal';
import './job.css';

interface QuoteOptionsModalProps {
    jobId: number;
    note?: string;
    /** Called when the choices have been stored. */
    onSubmit: () => Promise<void>;
    onClose: () => void;
}

/** Asks what the quote of a job must contain. */
export function QuoteOptionsModal({ jobId, note, onSubmit, onClose }: QuoteOptionsModalProps) {
    const [options, setOptions] = useState(() => loadQuoteOptions(jobId));
    const [busy, setBusy] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        saveQuoteOptions(jobId, options);
        setBusy(true);
        try {
            await onSubmit();
        } finally {
            setBusy(false);
        }
    };

    const checkbox = (field: 'plaster' | 'marble' | 'drawings', label: string) => (
        <label className="quote-option">
            <input type="checkbox" checked={options[field]} onChange={(e) => setOptions({ ...options, [field]: e.target.checked })} />
            <span>{label}</span>
        </label>
    );
    const area = (field: 'plasterArea' | 'marbleArea', label: string) => (
        <div className="quote-option-area">
            <input
                type="number"
                min="0"
                step="any"
                aria-label={label}
                placeholder="Miktar (m²)"
                value={options[field] || ''}
                onChange={(e) => setOptions({ ...options, [field]: Number(e.target.value) })}
            />
            <span>m²</span>
        </div>
    );

    return (
        <Modal title="Teklif Seçenekleri" onClose={onClose}>
            <form onSubmit={submit}>
                <p className="quote-options-note">Teklife eklemek istediğiniz seçenekleri işaretleyin:</p>
                {checkbox('plaster', 'Sıva tamiri ekle')}
                {options.plaster && area('plasterArea', 'Sıva tamiri alanı')}
                {checkbox('marble', 'Mermer ekle')}
                {options.marble && area('marbleArea', 'Mermer alanı')}
                {checkbox('drawings', 'Çizim görsellerini ekle')}
                {note && <div className="notice notice-warning">{note}</div>}
                <ModalActions>
                    <Button variant="neutral" onClick={onClose}>İptal</Button>
                    <Button type="submit" disabled={busy}>{busy ? 'Hazırlanıyor...' : 'Devam Et'}</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}
