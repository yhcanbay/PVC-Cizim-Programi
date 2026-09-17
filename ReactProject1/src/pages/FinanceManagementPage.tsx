import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FinanceEntryService } from '../services/api';
import { DtoFinanceEntry, DtoFinanceSummary, FinanceEntryType } from '../types';

const incomeCategories = ['Müşteri geliri', 'Peşinat', 'Tahsilat', 'Diğer gelir'];
const expenseCategories = ['Şirket içi harcamalar', 'Malzeme Alış', 'Maaş/usta ödemesi', 'Nakliye', 'Kira', 'Diğer gider'];
const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const today = new Date().toISOString().slice(0, 10);

export function FinanceManagementPage() {
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const [entries, setEntries] = useState<DtoFinanceEntry[]>([]);
    const [yearlySummary, setYearlySummary] = useState<DtoFinanceSummary | null>(null);
    const [monthlySummary, setMonthlySummary] = useState<DtoFinanceSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reportYear, setReportYear] = useState(currentYear);
    const [reportMonth, setReportMonth] = useState(currentMonth);

    const [entryType, setEntryType] = useState<FinanceEntryType>('INCOME');
    const [category, setCategory] = useState(incomeCategories[0]);
    const [amount, setAmount] = useState('');
    const [entryDate, setEntryDate] = useState(today);
    const [description, setDescription] = useState('');

    const categories = entryType === 'INCOME' ? incomeCategories : expenseCategories;

    useEffect(() => {
        loadFinanceData();
    }, []);

    useEffect(() => {
        loadSummaries();
    }, [reportYear, reportMonth]);

    useEffect(() => {
        setCategory(entryType === 'INCOME' ? incomeCategories[0] : expenseCategories[0]);
    }, [entryType]);

    const loadFinanceData = async () => {
        try {
            setLoading(true);
            const response = await FinanceEntryService.getAll();
            setEntries(response.data);
            setError(null);
            await loadSummaries();
        } catch (err) {
            console.error('Error loading finance entries:', err);
            setError('Gelir gider kayıtları yüklenirken hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const loadSummaries = async () => {
        try {
            const [yearResponse, monthResponse] = await Promise.all([
                FinanceEntryService.getYearlySummary(reportYear),
                FinanceEntryService.getMonthlySummary(reportYear, reportMonth),
            ]);
            setYearlySummary(yearResponse.data);
            setMonthlySummary(monthResponse.data);
        } catch (err) {
            console.error('Error loading finance summaries:', err);
        }
    };

    const handleSave = async () => {
        const parsedAmount = Number(amount);
        if (!category.trim() || !entryDate || !parsedAmount || parsedAmount < 0) {
            alert('Lütfen tür, kategori, tarih ve geçerli tutar girin.');
            return;
        }

        try {
            setSaving(true);
            await FinanceEntryService.save({
                entryType,
                category,
                amount: parsedAmount,
                entryDate,
                description: description.trim() || undefined,
            });
            setAmount('');
            setDescription('');
            setEntryDate(today);
            await loadFinanceData();
        } catch (err) {
            console.error('Error saving finance entry:', err);
            alert('Kayıt eklenirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (entry: DtoFinanceEntry) => {
        if (!entry.financeEntryId) return;
        if (!window.confirm('Bu gelir gider kaydı silinsin mi?')) return;

        try {
            await FinanceEntryService.delete(entry.financeEntryId);
            await loadFinanceData();
        } catch (err) {
            console.error('Error deleting finance entry:', err);
            alert('Kayıt silinirken hata oluştu.');
        }
    };

    const filteredMonthEntries = useMemo(() => {
        const prefix = `${reportYear}-${String(reportMonth).padStart(2, '0')}`;
        return entries.filter(entry => entry.entryDate?.startsWith(prefix));
    }, [entries, reportYear, reportMonth]);

    const formatCurrency = (value?: number) => new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 2,
    }).format(value || 0);

    const getTypeLabel = (type: FinanceEntryType) => type === 'INCOME' ? 'Gelir' : 'Gider';
    const getTypeColor = (type: FinanceEntryType) => type === 'INCOME' ? '#047857' : '#b91c1c';
    const getTypeBg = (type: FinanceEntryType) => type === 'INCOME' ? '#d1fae5' : '#fee2e2';

    return (
        <div className="finance-page page-container">
            <div className="finance-header">
                <div>
                    <button className="secondary-button" onClick={() => navigate('/')}>
                        ← Geri Dön
                    </button>
                    <h1>Gelir Gider Yönetimi</h1>
                    <p>Şirket gelirlerini, giderlerini ve dönem raporlarını takip edin.</p>
                </div>
                <button className="primary-button" onClick={loadFinanceData}>Yenile</button>
            </div>

            {error && <div className="finance-error">{error}</div>}

            <div className="finance-summary-grid">
                <SummaryBox title="Bu Ay Gelir" value={formatCurrency(monthlySummary?.totalIncome)} tone="income" />
                <SummaryBox title="Bu Ay Gider" value={formatCurrency(monthlySummary?.totalExpense)} tone="expense" />
                <SummaryBox title="Bu Ay Net" value={formatCurrency(monthlySummary?.netTotal)} tone={(monthlySummary?.netTotal || 0) >= 0 ? 'income' : 'expense'} />
                <SummaryBox title="Yıllık Net" value={formatCurrency(yearlySummary?.netTotal)} tone={(yearlySummary?.netTotal || 0) >= 0 ? 'income' : 'expense'} />
            </div>

            <div className="finance-content-grid">
                <section className="finance-panel">
                    <div className="panel-title-row">
                        <h2>Yeni Kayıt</h2>
                    </div>
                    <div className="finance-form">
                        <div className="segmented-control">
                            <button className={entryType === 'INCOME' ? 'active' : ''} onClick={() => setEntryType('INCOME')}>Gelir</button>
                            <button className={entryType === 'EXPENSE' ? 'active' : ''} onClick={() => setEntryType('EXPENSE')}>Gider</button>
                        </div>

                        <label>
                            Tür
                            <select value={category} onChange={(event) => setCategory(event.target.value)}>
                                {categories.map(item => <option key={item} value={item}>{item}</option>)}
                            </select>
                        </label>

                        <label>
                            Tutar
                            <input type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
                        </label>

                        <label>
                            Tarih
                            <input type="date" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} />
                        </label>

                        <label className="full-row">
                            Açıklama
                            <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Kısa not" />
                        </label>

                        <button className="primary-button full-row" onClick={handleSave} disabled={saving}>
                            {saving ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </section>

                <section className="finance-panel">
                    <div className="panel-title-row">
                        <h2>Rapor</h2>
                    </div>
                    <div className="report-controls">
                        <label>
                            Yıl
                            <input type="number" value={reportYear} onChange={(event) => setReportYear(Number(event.target.value))} />
                        </label>
                        <label>
                            Ay
                            <select value={reportMonth} onChange={(event) => setReportMonth(Number(event.target.value))}>
                                {monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
                            </select>
                        </label>
                    </div>

                    <div className="monthly-bars">
                        {yearlySummary?.monthlySummaries.map(item => {
                            const max = Math.max(yearlySummary.totalIncome || 1, yearlySummary.totalExpense || 1, 1);
                            const incomeWidth = Math.max(4, ((item.totalIncome || 0) / max) * 100);
                            const expenseWidth = Math.max(4, ((item.totalExpense || 0) / max) * 100);
                            return (
                                <div className="month-row" key={item.month}>
                                    <span>{monthNames[item.month - 1].slice(0, 3)}</span>
                                    <div>
                                        <div className="bar income" style={{ width: `${incomeWidth}%` }} />
                                        <div className="bar expense" style={{ width: `${expenseWidth}%` }} />
                                    </div>
                                    <strong>{formatCurrency(item.netTotal)}</strong>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <section className="finance-panel">
                <div className="panel-title-row">
                    <h2>{monthNames[reportMonth - 1]} {reportYear} Kayıtları</h2>
                    <span>{filteredMonthEntries.length} kayıt</span>
                </div>

                {loading ? (
                    <div className="finance-empty">Yükleniyor...</div>
                ) : filteredMonthEntries.length === 0 ? (
                    <div className="finance-empty">Bu dönem için kayıt yok.</div>
                ) : (
                    <>
                        <div className="finance-table-wrap">
                            <table className="finance-table">
                                <thead>
                                    <tr>
                                        <th>Tarih</th>
                                        <th>Tür</th>
                                        <th>Kategori</th>
                                        <th>Açıklama</th>
                                        <th>Tutar</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMonthEntries.map(entry => (
                                        <tr key={entry.financeEntryId}>
                                            <td>{entry.entryDate}</td>
                                            <td>
                                                <span className="type-pill" style={{ color: getTypeColor(entry.entryType), backgroundColor: getTypeBg(entry.entryType) }}>
                                                    {getTypeLabel(entry.entryType)}
                                                </span>
                                            </td>
                                            <td>{entry.category}</td>
                                            <td>{entry.description || '-'}</td>
                                            <td className="amount-cell">{formatCurrency(entry.amount)}</td>
                                            <td><button className="danger-button" onClick={() => handleDelete(entry)}>Sil</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="finance-card-list">
                            {filteredMonthEntries.map(entry => (
                                <article className="finance-entry-card" key={entry.financeEntryId}>
                                    <div>
                                        <span className="type-pill" style={{ color: getTypeColor(entry.entryType), backgroundColor: getTypeBg(entry.entryType) }}>
                                            {getTypeLabel(entry.entryType)}
                                        </span>
                                        <strong>{formatCurrency(entry.amount)}</strong>
                                    </div>
                                    <h3>{entry.category}</h3>
                                    <p>{entry.description || 'Açıklama yok'}</p>
                                    <footer>
                                        <span>{entry.entryDate}</span>
                                        <button className="danger-button" onClick={() => handleDelete(entry)}>Sil</button>
                                    </footer>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}

function SummaryBox({ title, value, tone }: { title: string; value: string; tone: 'income' | 'expense' }) {
    return (
        <div className={`summary-box ${tone}`}>
            <span>{title}</span>
            <strong>{value}</strong>
        </div>
    );
}
