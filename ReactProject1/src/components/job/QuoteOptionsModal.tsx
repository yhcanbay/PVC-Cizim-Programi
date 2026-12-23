import { Button } from '../ui/Button';
import { Modal, ModalActions } from '../ui/Modal';

export interface QuoteOptions {
    plaster: boolean;
    plasterArea: number;
    marble: boolean;
    marbleArea: number;
    drawings: boolean;
}

interface QuoteOptionsModalProps {
    options: QuoteOptions;
    onChange: (options: QuoteOptions) => void;
    busy: boolean;
    onSubmit: () => void;
    onClose: () => void;
}

export function QuoteOptionsModal({ options, onChange, busy, onSubmit, onClose }: QuoteOptionsModalProps) {
    const checkbox = (field: 'plaster' | 'marble' | 'drawings', label: string) => (
        <label className="quote-option">
            <input type="checkbox" checked={options[field]} onChange={(e) => onChange({ ...options, [field]: e.target.checked })} />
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
                onChange={(e) => onChange({ ...options, [field]: Number(e.target.value) })}
            />
            <span>m²</span>
        </div>
    );

    return (
        <Modal title="Fiyat Teklifi Oluştur" onClose={onClose}>
            <p className="quote-options-note">Teklife eklemek istediğiniz opsiyonları seçin:</p>
            {checkbox('plaster', 'Sıva Tamiri ekle')}
            {options.plaster && area('plasterArea', 'Sıva tamiri alanı')}
            {checkbox('marble', 'Mermer ekle')}
            {options.marble && area('marbleArea', 'Mermer alanı')}
            {checkbox('drawings', 'Çizim görsellerini ekle')}
            <ModalActions>
                <Button variant="neutral" onClick={onClose}>İptal</Button>
                <Button onClick={onSubmit} disabled={busy}>{busy ? 'Hazırlanıyor...' : 'Devam Et'}</Button>
            </ModalActions>
        </Modal>
    );
}
