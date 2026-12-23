import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PriceListService } from '../services/api';
import { DtoPriceList } from '../types';



type SortColumn = 'name' | 'unit' | null;
type SortDirection = 'asc' | 'desc';

export function PriceListPage() {
    const [priceList, setPriceList] = useState<DtoPriceList[]>([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedPrices, setEditedPrices] = useState<{ [key: string]: number }>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sortColumn, setSortColumn] = useState<SortColumn>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const navigate = useNavigate();

    useEffect(() => {
        loadPriceList();
    }, []);

    const loadPriceList = async () => {
        try {
            setLoading(true);
            const response = await PriceListService.getAll();
            setPriceList(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Error loading price list:");
            setError("Fiyat listesi yüklenirken hata oluştu.");
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (column: SortColumn) => {
        if (sortColumn === column) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortColumn(column);
            setSortDirection('asc');
        }
    };

    const getSortedData = () => {
        if (!sortColumn) return priceList;

        return [...priceList].sort((a, b) => {
            let compareValue = 0;

            if (sortColumn === 'name') {
                const nameA = getProductDisplayName(a.value);
                const nameB = getProductDisplayName(b.value);
                compareValue = nameA.localeCompare(nameB, 'tr-TR');
            } else if (sortColumn === 'unit') {
                const unitA = a.unit || '';
                const unitB = b.unit || '';
                compareValue = unitA.localeCompare(unitB, 'tr-TR');
            }

            return sortDirection === 'asc' ? compareValue : -compareValue;
        });
    };

    const toggleEditMode = () => {
        if (isEditMode) {
            // Cancel editing
            setIsEditMode(false);
            setEditedPrices({});
        } else {
            // Start editing
            setIsEditMode(true);
        }
    };

    const handlePriceChange = (value: string, newPrice: string) => {
        const price = parseFloat(newPrice);
        if (isNaN(price)) return;

        setEditedPrices(prev => ({
            ...prev,
            [value]: price
        }));
    };

    const handleSaveAll = async () => {
        if (Object.keys(editedPrices).length === 0) {
            setIsEditMode(false);
            return;
        }

        setSaving(true);
        try {
            // Create updates for changed items
            const updates = Object.entries(editedPrices).map(async ([value, price]) => {
                const originalItem = priceList.find(p => p.value === value);
                if (originalItem) {
                    return PriceListService.update(value, { ...originalItem, price });
                }
                return Promise.resolve();
            });

            await Promise.all(updates);
            await loadPriceList();
            setEditedPrices({});
            setIsEditMode(false);
            alert("Değişiklikler başarıyla kaydedildi!");
        } catch (error) {
            console.error("Error updating prices:");
            alert("Fiyatlar güncellenirken hata oluştu!");
        } finally {
            setSaving(false);
        }
    };

    const getProductDisplayName = (value: string): string => {
        const nameMap: { [key: string]: string } = {
            // Color-based Profiles
            'WIN60_BEYAZ': 'Win60 Profili (Beyaz)',
            'WIN60_KAHVERENGI': 'Win60 Profili (Kahverengi)',
            'WIN60_ANTRASIT': 'Win60 Profili (Antrasit)',
            'WIN70_BEYAZ': 'Win70 Profili (Beyaz)',
            'WIN70_KAHVERENGI': 'Win70 Profili (Kahverengi)',
            'WIN70_ANTRASIT': 'Win70 Profili (Antrasit)',
            'SURME_BEYAZ': 'Sürmeli Profil (Beyaz)',
            'SURME_KAHVERENGI': 'Sürmeli Profil (Kahverengi)',
            'SURME_ANTRASIT': 'Sürmeli Profil (Antrasit)',
            // Other products
            'DOGRAMA_PROFILI': 'Doğrama Profili',
            'CIFT_ACILIM_AKSESUARI': 'Çift Açılım Aksesuarı',
            'KAPI_PROFILI_BEYAZ': 'Kapı Profili (Beyaz)',
            'KAPI_PROFILI_KAHVERENGI': 'Kapı Profili (Kahverengi)',
            'KAPI_PROFILI_ANTRASIT': 'Kapı Profili (Antrasit)',
            'KILITLI_KAPI_KILIDI': 'Kilitli Kapı Kilidi',
            'BALKON_KILIDI': 'Balkon Kilidi',
            'WC_KILIDI': 'WC Kilidi',
            'IC_KAPI_KILIDI': 'İç Kapı Kilidi',
            'VASISTAS_AKSESUARI': 'Vasıtaş Aksesuarı',
            'TEK_CAM': 'Tek Cam',
            'CIFT_CAM': 'Çift Cam',
            'TEK_ACILIM_ISPANYOLET': 'Tek Açılım İspanyolet',
            'ISI_CAM': 'Isı Cam',
            'BUZLU_ISI_CAM': 'Buzlu Isı Cam',
            'BUZLU_TEK_CAM': 'Buzlu Tek Cam',
            'LAMBIRI': 'Lambiri',
            'MONTAJ_MALZEMESI': 'Montaj Malzemesi',
            'SINERJI': 'Sinerji',
            'SIVA_TAMIRI': 'Sıva Tamiri',
            'BUZLU_CIFT_CAM': 'Buzlu Çift Cam',
            'MERMER': 'Mermer',
            'NAKLIYE': 'Nakliye',
        };
        return nameMap[value] || value;
    };

    const SortButton = ({ column, label }: { column: SortColumn; label: string }) => {
        const isActive = sortColumn === column;
        return (
            <button
                onClick={() => handleSort(column)}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: '600',
                    color: isActive ? 'var(--primary-color)' : 'var(--text-main)',
                    fontSize: '14px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-color)';
                }}
                onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
            >
                {label}
                {isActive && (
                    <span style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: 'var(--primary-color)'
                    }}>
                        {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                )}
                {!isActive && (
                    <span style={{
                        fontSize: '16px',
                        opacity: 0.3,
                        fontWeight: 'bold'
                    }}>↕</span>
                )}
            </button>
        );
    };

    const sortedData = getSortedData();

    return (
        <div className="page-container" style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
            <div className="flex-col-mobile" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '500',
                            marginBottom: '15px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        ← Geri Dön
                    </button>
                    <h1 style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>Fiyat Listesi Yönetimi</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>Ürün birim fiyatlarını güncelleyin</p>
                </div>
                <div className="btn-group-mobile" style={{ display: 'flex', gap: '10px' }}>
                    {isEditMode ? (
                        <>
                            <button
                                onClick={toggleEditMode}
                                disabled={saving}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'transparent',
                                    color: 'var(--text-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '14px'
                                }}
                            >
                                ✕ İptal
                            </button>
                            <button
                                onClick={handleSaveAll}
                                disabled={saving}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'var(--success-color)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    boxShadow: 'var(--shadow-sm)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                {saving ? 'Kaydediliyor...' : '✓ Değişiklikleri Kaydet'}
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={loadPriceList}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'transparent',
                                    color: 'var(--primary-color)',
                                    border: '1px solid var(--primary-color)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                🔄 Yenile
                            </button>
                            <button
                                onClick={toggleEditMode}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: 'var(--primary-color)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    boxShadow: 'var(--shadow-sm)',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                ✏ Toplu Düzenle
                            </button>
                        </>
                    )}
                </div>
            </div>

            {
                error && (
                    <div style={{ padding: '16px', marginBottom: '20px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', border: '1px solid #fecaca' }}>
                        {error}
                    </div>
                )
            }

            {
                loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                        Yükleniyor...
                    </div>
                ) : (
                    <div className="table-responsive">
                        <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', border: '1px solid var(--border-color)', minWidth: '600px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '16px 24px', textAlign: 'left', borderBottom: '2px solid var(--border-color)' }}>
                                        <SortButton column="name" label="Ürün Adı" />
                                    </th>
                                    <th style={{ padding: '16px 24px', textAlign: 'left', borderBottom: '2px solid var(--border-color)', width: '120px' }}>
                                        <SortButton column="unit" label="Birim" />
                                    </th>
                                    <th style={{ padding: '16px 24px', textAlign: 'right', fontWeight: '600', color: 'var(--text-main)', borderBottom: '2px solid var(--border-color)', width: '200px' }}>Birim Fiyat (₺)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedData.map((item, index) => {
                                    const currentPrice = editedPrices[item.value] !== undefined ? editedPrices[item.value] : item.price;
                                    const isDirty = editedPrices[item.value] !== undefined && editedPrices[item.value] !== item.price;
                                    const isEven = index % 2 === 0;

                                    return (
                                        <tr
                                            key={item.value}
                                            style={{
                                                backgroundColor: isDirty ? 'rgba(253, 230, 138, 0.2)' : isEven ? 'var(--card-bg)' : 'var(--bg-color)',
                                                transition: 'background-color 0.2s'
                                            }}
                                        >
                                            <td style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)', fontWeight: '500' }}>
                                                {getProductDisplayName(item.value)}
                                            </td>
                                            <td style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                                <span style={{ padding: '4px 8px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', borderRadius: '4px', fontSize: '14px', fontWeight: '500' }}>
                                                    {item.unit || 'adet'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', textAlign: 'right' }}>
                                                {isEditMode ? (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={currentPrice}
                                                        onChange={(e) => handlePriceChange(item.value, e.target.value)}
                                                        style={{
                                                            width: '100%',
                                                            padding: '8px 12px',
                                                            border: isDirty ? '2px solid var(--warning-color)' : '1px solid var(--border-color)',
                                                            borderRadius: '6px',
                                                            fontSize: '16px',
                                                            textAlign: 'right',
                                                            outline: 'none',
                                                            fontWeight: '600',
                                                            backgroundColor: 'var(--bg-color)',
                                                            color: 'var(--text-main)',
                                                            maxWidth: '120px'
                                                        }}
                                                    />
                                                ) : (
                                                    <span style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-main)' }}>
                                                        {item.price.toFixed(2)} ₺
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
