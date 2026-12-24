import type { DtoFinanceEntry } from '../../types';
import { formatDate } from '../../utils/dates';
import { formatLira } from '../../utils/money';
import { Button } from '../ui/Button';
import './finance.css';

interface EntryListProps {
    entries: DtoFinanceEntry[];
    onEdit: (entry: DtoFinanceEntry) => void;
    onDelete: (entry: DtoFinanceEntry) => void;
}

function TypePill({ entry: { entryType } }: { entry: DtoFinanceEntry }) {
    return entryType === 'INCOME' ? <span className="type-pill income">Gelir</span> : <span className="type-pill expense">Gider</span>;
}

/** A table on wide screens and cards on phones. */
export function EntryList({ entries, onEdit, onDelete }: EntryListProps) {
    const actions = (entry: DtoFinanceEntry) => (
        <div className="finance-actions">
            <Button variant="outline" size="sm" onClick={() => onEdit(entry)}>Düzenle</Button>
            <Button variant="danger" size="sm" onClick={() => onDelete(entry)}>Sil</Button>
        </div>
    );

    return (
        <>
            <div className="finance-table-wrap">
                <table className="finance-table">
                    <thead>
                        <tr>
                            <th>Tarih</th>
                            <th>Tür</th>
                            <th>Kategori</th>
                            <th>Açıklama</th>
                            <th className="amount-cell">Tutar</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map(entry => (
                            <tr key={entry.financeEntryId}>
                                <td>{formatDate(entry.entryDate)}</td>
                                <td><TypePill entry={entry} /></td>
                                <td>{entry.category}</td>
                                <td>{entry.description || '-'}</td>
                                <td className="amount-cell">{formatLira(entry.amount)}</td>
                                <td>{actions(entry)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="finance-card-list">
                {entries.map(entry => (
                    <article className="finance-entry-card" key={entry.financeEntryId}>
                        <div>
                            <TypePill entry={entry} />
                            <strong>{formatLira(entry.amount)}</strong>
                        </div>
                        <h3>{entry.category}</h3>
                        <p>{entry.description || 'Açıklama yok'}</p>
                        <footer>
                            <span>{formatDate(entry.entryDate)}</span>
                            {actions(entry)}
                        </footer>
                    </article>
                ))}
            </div>
        </>
    );
}
