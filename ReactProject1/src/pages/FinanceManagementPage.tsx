import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EntryForm } from '../components/finance/EntryForm';
import { EntryList } from '../components/finance/EntryList';
import '../components/finance/finance.css';
import { MonthlyBars } from '../components/finance/MonthlyBars';
import { MONTHS } from '../components/finance/months';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { useToast } from '../components/ui/Toast';
import { FinanceEntryService } from '../services/api';
import type { DtoFinanceEntry, DtoFinanceSummary } from '../types';
import { formatDate } from '../utils/dates';
import { formatLira } from '../utils/money';

export default function FinanceManagementPage() {
    const navigate = useNavigate();
    const toast = useToast();
    const [year, setYear] = useState(() => new Date().getFullYear());
    const [month, setMonth] = useState(() => new Date().getMonth() + 1);
    /** Null until they are loaded. */
    const [data, setData] = useState<{ entries: DtoFinanceEntry[]; summary: DtoFinanceSummary } | null>(null);
    const [failed, setFailed] = useState(false);
    const [editing, setEditing] = useState<DtoFinanceEntry | null>(null);
    const [deleting, setDeleting] = useState<DtoFinanceEntry | null>(null);
    // Changes when everything has to be loaded again.
    const [version, setVersion] = useState(0);
    const reload = () => setVersion(current => current + 1);

    useEffect(() => {
        // An answer for a year that is no longer selected is ignored.
        let current = true;
        const load = async () => {
            try {
                const [entries, summary] = await Promise.all([
                    FinanceEntryService.getAll(),
                    FinanceEntryService.getYearlySummary(year),
                ]);
                if (!current) return;
                setData({ entries: entries.data, summary: summary.data });
                setFailed(false);
            } catch {
                console.error('Error loading finance entries');
                if (current) setFailed(true);
            }
        };
        void load();
        return () => { current = false; };
    }, [year, version]);

    const deleteEntry = async ({ financeEntryId }: DtoFinanceEntry) => {
        try {
            await FinanceEntryService.delete(financeEntryId!);
            setDeleting(null);
            toast.success('Kayıt silindi.');
            reload();
        } catch {
            console.error('Error deleting finance entry');
            toast.error('Kayıt silinirken hata oluştu.');
        }
    };

    const entries = data?.entries ?? [];
    // Until another year is loaded, the page keeps showing the previous one under its own name.
    const shownYear = data?.summary.year ?? year;
    const period = `${shownYear}-${String(month).padStart(2, '0')}`;
    const periodName = `${MONTHS[month - 1]} ${shownYear}`;
    const periodEntries = entries.filter(entry => entry.entryDate.startsWith(period));
    const monthSummary = data?.summary.monthlySummaries[month - 1];
    const years = [...new Set([new Date().getFullYear(), year, ...entries.map(entry => Number(entry.entryDate.slice(0, 4)))])]
        .sort((a, b) => b - a);

    return (
        <div className="page finance-page">
            <PageHeader
                title="Gelir Gider Yönetimi"
                subtitle="Şirket gelirlerini, giderlerini ve dönem raporlarını takip edin."
                onBack={() => navigate('/')}
            >
                <Button variant="outline" onClick={reload}>Yenile</Button>
            </PageHeader>

            {failed && <div role="alert" className="notice notice-error">Gelir gider kayıtları yüklenirken hata oluştu.</div>}

            <div className="finance-fields finance-period">
                <label>
                    Ay
                    <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                        {MONTHS.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
                    </select>
                </label>
                <label>
                    Yıl
                    <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
                        {years.map(value => <option key={value}>{value}</option>)}
                    </select>
                </label>
            </div>

            <div className="finance-summary-grid">
                <SummaryBox title={`${periodName} Gelir`} amount={monthSummary?.totalIncome} tone="income" />
                <SummaryBox title={`${periodName} Gider`} amount={monthSummary?.totalExpense} tone="expense" />
                <SummaryBox title={`${periodName} Net`} amount={monthSummary?.netTotal} />
                <SummaryBox title={`${shownYear} Yılı Net`} amount={data?.summary.netTotal} />
            </div>

            <div className="finance-content-grid">
                <section className="finance-panel">
                    <h2>Yeni Kayıt</h2>
                    <EntryForm onSaved={reload} />
                </section>

                <section className="finance-panel">
                    <h2>{shownYear} Aylık Gelir ve Gider</h2>
                    {data && <MonthlyBars summary={data.summary} selected={month} onSelect={setMonth} />}
                </section>
            </div>

            <section className="finance-panel">
                <div className="finance-panel-title">
                    <h2>{periodName} Kayıtları</h2>
                    <span>{periodEntries.length} kayıt</span>
                </div>
                {!data && !failed ? (
                    <div className="finance-empty">Yükleniyor...</div>
                ) : periodEntries.length === 0 ? (
                    <div className="finance-empty">Bu dönem için kayıt yok.</div>
                ) : (
                    <EntryList entries={periodEntries} onEdit={setEditing} onDelete={setDeleting} />
                )}
            </section>

            {editing && (
                <Modal title="Kaydı Düzenle" onClose={() => setEditing(null)}>
                    <EntryForm entry={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />
                </Modal>
            )}
            {deleting && (
                <ConfirmModal title="Kayıt silinsin mi?" confirmLabel="Kaydı Sil" onConfirm={() => deleteEntry(deleting)} onClose={() => setDeleting(null)}>
                    {formatDate(deleting.entryDate)} tarihli <strong>{formatLira(deleting.amount)}</strong> tutarındaki
                    {' '}{deleting.entryType === 'INCOME' ? 'gelir' : 'gider'} kaydı ({deleting.category}) kalıcı olarak silinecek.
                </ConfirmModal>
            )}
        </div>
    );
}

/** Without a tone, the colour shows whether the amount is negative. */
function SummaryBox({ title, amount = 0, tone = amount >= 0 ? 'income' : 'expense' }: {
    title: string;
    amount?: number;
    tone?: 'income' | 'expense';
}) {
    return (
        <div className={`summary-box ${tone}`}>
            <span>{title}</span>
            <strong>{formatLira(amount)}</strong>
        </div>
    );
}
