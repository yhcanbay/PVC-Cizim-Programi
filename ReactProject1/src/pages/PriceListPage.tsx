import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { useToast } from '../components/ui/Toast';
import { PriceListService } from '../services/api';
import type { DtoPriceList } from '../types';
import { roundMoney } from '../utils/money';
import { productName } from '../utils/products';
import './price-list.css';

type SortColumn = 'name' | 'unit';

// Rows from before units were stored have none.
const unitOf = (item: DtoPriceList) => item.unit || 'adet';
const sortText = (item: DtoPriceList, column: SortColumn) => column === 'name' ? productName(item.value) : unitOf(item);

export default function PriceListPage() {
    const navigate = useNavigate();
    const toast = useToast();
    const [prices, setPrices] = useState<DtoPriceList[]>([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    /** What was typed, by product; null when the prices are not being edited. */
    const [typed, setTyped] = useState<Record<string, string> | null>(null);
    const [sort, setSort] = useState<{ column: SortColumn; descending: boolean } | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setPrices((await PriceListService.getAll()).data);
            setFailed(false);
        } catch {
            console.error('Error loading price list');
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { void load(); }, [load]);

    const isChanged = (item: DtoPriceList) => {
        const text = typed?.[item.value];
        return text !== undefined && (text === '' || Number(text) !== item.price);
    };

    const save = async () => {
        const changed = prices.filter(isChanged).map(item => ({ item, text: typed![item.value] }));
        const invalid = changed.filter(({ text }) => text === '' || !(Number(text) >= 0));
        if (invalid.length > 0) {
            toast.error(`Geçerli bir fiyat girin: ${invalid.map(({ item }) => productName(item.value)).join(', ')}`);
            return;
        }
        if (changed.length === 0) {
            setTyped(null);
            return;
        }

        setSaving(true);
        try {
            await Promise.all(changed.map(({ item, text }) =>
                PriceListService.update(item.value, { ...item, price: roundMoney(Number(text)) })
            ));
            await load();
            setTyped(null);
            toast.success('Değişiklikler başarıyla kaydedildi!');
        } catch {
            console.error('Error updating prices');
            toast.error('Fiyatlar güncellenirken hata oluştu!');
        } finally {
            setSaving(false);
        }
    };

    const sorted = sort
        ? [...prices].sort((a, b) =>
            sortText(a, sort.column).localeCompare(sortText(b, sort.column), 'tr-TR') * (sort.descending ? -1 : 1))
        : prices;

    const sortButton = (column: SortColumn, label: string) => {
        const active = sort?.column === column;
        return (
            <button
                type="button"
                className={`price-sort${active ? ' active' : ''}`}
                onClick={() => setSort({ column, descending: active && !sort.descending })}
            >
                {label} <span>{!active ? '↕' : sort.descending ? '↓' : '↑'}</span>
            </button>
        );
    };

    return (
        <div className="page page-wide">
            <PageHeader title="Fiyat Listesi Yönetimi" subtitle="Ürün birim fiyatlarını güncelleyin" onBack={() => navigate('/')}>
                {typed ? (
                    <>
                        <Button variant="neutral" onClick={() => setTyped(null)} disabled={saving}>✕ İptal</Button>
                        <Button variant="success" onClick={save} disabled={saving}>
                            {saving ? 'Kaydediliyor...' : '✓ Değişiklikleri Kaydet'}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button variant="outline" onClick={load}>🔄 Yenile</Button>
                        <Button onClick={() => setTyped({})}>✏ Toplu Düzenle</Button>
                    </>
                )}
            </PageHeader>

            {failed && <div role="alert" className="notice notice-error">Fiyat listesi yüklenirken hata oluştu.</div>}

            {loading ? (
                <div className="price-list-message">Yükleniyor...</div>
            ) : (
                <div className="price-table-scroll">
                    <table className="price-table">
                        <thead>
                            <tr>
                                <th>{sortButton('name', 'Ürün Adı')}</th>
                                <th>{sortButton('unit', 'Birim')}</th>
                                <th>Birim Fiyat (₺)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sorted.map(item => (
                                <tr key={item.value} className={isChanged(item) ? 'changed' : undefined}>
                                    <td className="price-name">{productName(item.value)}</td>
                                    <td><span className="price-unit">{unitOf(item)}</span></td>
                                    <td>
                                        {typed ? (
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                aria-label={`${productName(item.value)} birim fiyatı`}
                                                value={typed[item.value] ?? item.price}
                                                onChange={(e) => setTyped({ ...typed, [item.value]: e.target.value })}
                                            />
                                        ) : (
                                            <span className="price-amount">{item.price.toFixed(2)} ₺</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
