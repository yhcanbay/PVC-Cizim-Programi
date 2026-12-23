import type { DtoFinanceEntry } from '../../types';
import { formatLira } from '../../utils/money';
import { Button } from '../ui/Button';
import './finance.css';

interface EntryListProps {
    entries: DtoFinanceEntry[];
    onDelete: (entry: DtoFinanceEntry) => void;
}

function TypePill({ entry: { entryType } }: { entry: DtoFinanceEntry }) {
    return entryType === 'INCOME' ? <span className="type-pill income">Gelir</span> : <span className="type-pill expense">Gider</span>;
}

/** A table on wide screens and cards on phones. */
export function EntryList({ entries, onDelete }: EntryListProps) {
    const deleteButton = (entry: DtoFinanceEntry) => <Button variant="danger" onClick={() => onDelete(entry)}>Sil</Button>;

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
                            <th>Tutar</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map(entry => (
                            <tr key={entry.financeEntryId}>
                                <td>{entry.entryDate}</td>
                                <td><TypePill entry={entry} /></td>
                                <td>{entry.category}</td>
                                <td>{entry.description || '-'}</td>
                                <td className="amount-cell">{formatLira(entry.amount)}</td>
                                <td>{deleteButton(entry)}</td>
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
                            <span>{entry.entryDate}</span>
                            {deleteButton(entry)}
                        </footer>
                    </article>
                ))}
            </div>
        </>
    );
}
