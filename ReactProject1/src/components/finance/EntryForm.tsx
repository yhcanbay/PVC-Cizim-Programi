import { useState } from 'react';
import { FinanceEntryService } from '../../services/api';
import type { DtoFinanceEntry, FinanceEntryType } from '../../types';
import { today } from '../../utils/dates';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import './finance.css';

const CATEGORIES: Record<FinanceEntryType, string[]> = {
    INCOME: ['Müşteri geliri', 'Peşinat', 'Tahsilat', 'Diğer gelir'],
    EXPENSE: ['Şirket içi harcamalar', 'Malzeme Alış', 'Maaş/usta ödemesi', 'Nakliye', 'Kira', 'Diğer gider'],
};

interface EntryFormProps {
    /** The entry being changed; left out for a new one. */
    entry?: DtoFinanceEntry;
    onSaved: () => void;
    onCancel?: () => void;
}

export function EntryForm({ entry, onSaved, onCancel }: EntryFormProps) {
    const toast = useToast();
    const [entryType, setEntryType] = useState<FinanceEntryType>(entry?.entryType ?? 'INCOME');
    const [category, setCategory] = useState(entry?.category ?? CATEGORIES.INCOME[0]);
    const [amount, setAmount] = useState(entry ? String(entry.amount) : '');
    const [entryDate, setEntryDate] = useState(entry?.entryDate ?? today);
    const [description, setDescription] = useState(entry?.description ?? '');
    const [saving, setSaving] = useState(false);

    const chooseType = (type: FinanceEntryType) => {
        setEntryType(type);
        if (type !== entryType) setCategory(CATEGORIES[type][0]);
    };

    const save = async () => {
        if (!entryDate || !(Number(amount) > 0)) {
            toast.error('Lütfen tarih ve geçerli tutar girin.');
            return;
        }
        setSaving(true);
        try {
            const details = { entryType, category, amount: Number(amount), entryDate, description: description.trim() };
            if (entry) await FinanceEntryService.update(entry.financeEntryId!, details);
            else {
                await FinanceEntryService.save(details);
                setAmount('');
                setDescription('');
                setEntryDate(today());
            }
            toast.success(entry ? 'Kayıt güncellendi.' : 'Kayıt eklendi.');
            onSaved();
        } catch {
            console.error('Error saving finance entry');
            toast.error('Kayıt kaydedilirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    // Entries can have a category that is not offered any more.
    const categories = CATEGORIES[entryType].includes(category) ? CATEGORIES[entryType] : [category, ...CATEGORIES[entryType]];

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
                Kategori
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map(name => <option key={name}>{name}</option>)}
                </select>
            </label>
            <label>
                Tutar
                <input type="number" min="0" step="0.01" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
            <label>
                Tarih
                <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
            </label>
            <label className="full-row">
                Açıklama
                <textarea placeholder="Kısa not" value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <Button className={onCancel ? undefined : 'full-row'} onClick={save} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            {onCancel && <Button variant="neutral" onClick={onCancel}>İptal</Button>}
        </div>
    );
}
