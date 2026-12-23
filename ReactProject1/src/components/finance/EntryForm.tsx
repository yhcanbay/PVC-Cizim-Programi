import { useState } from 'react';
import { FinanceEntryService } from '../../services/api';
import type { FinanceEntryType } from '../../types';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import './finance.css';

const CATEGORIES: Record<FinanceEntryType, string[]> = {
    INCOME: ['Müşteri geliri', 'Peşinat', 'Tahsilat', 'Diğer gelir'],
    EXPENSE: ['Şirket içi harcamalar', 'Malzeme Alış', 'Maaş/usta ödemesi', 'Nakliye', 'Kira', 'Diğer gider'],
};

/** Today where the user is, as the yyyy-mm-dd text that date inputs use. */
function today() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-');
}

export function EntryForm({ onSaved }: { onSaved: () => void }) {
    const toast = useToast();
    const [entryType, setEntryType] = useState<FinanceEntryType>('INCOME');
    const [category, setCategory] = useState(CATEGORIES.INCOME[0]);
    const [amount, setAmount] = useState('');
    const [entryDate, setEntryDate] = useState(today);
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);

    const chooseType = (type: FinanceEntryType) => {
        setEntryType(type);
        if (type !== entryType) setCategory(CATEGORIES[type][0]);
    };

    const save = async () => {
        if (!entryDate || !(Number(amount) > 0)) {
            toast.error('Lütfen tür, kategori, tarih ve geçerli tutar girin.');
            return;
        }
        setSaving(true);
        try {
            await FinanceEntryService.save({
                entryType, category, amount: Number(amount), entryDate, description: description.trim() || undefined,
            });
            setAmount('');
            setDescription('');
            setEntryDate(today());
            onSaved();
        } catch {
            console.error('Error saving finance entry');
            toast.error('Kayıt eklenirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    const typeButton = (type: FinanceEntryType, label: string) => (
        <button type="button" aria-pressed={entryType === type} onClick={() => chooseType(type)}>{label}</button>
    );

    return (
        <div className="finance-fields">
            <div className="segmented-control">
                {typeButton('INCOME', 'Gelir')}
                {typeButton('EXPENSE', 'Gider')}
            </div>
            <label>
                Tür
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES[entryType].map(name => <option key={name}>{name}</option>)}
                </select>
            </label>
            <label>
                Tutar
                <input type="number" min="0" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
            <label>
                Tarih
                <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
            </label>
            <label className="full-row">
                Açıklama
                <textarea placeholder="Kısa not" value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <Button className="full-row" onClick={save} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        </div>
    );
}
