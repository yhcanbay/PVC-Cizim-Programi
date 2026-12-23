import type { DtoFinanceSummary } from '../../types';
import { formatLira } from '../../utils/money';
import { MONTHS } from './months';
import './finance.css';

const MIN_WIDTH = 4;

/** Income, expense and net amount of every month in the year. */
export function MonthlyBars({ summary }: { summary: DtoFinanceSummary }) {
    const largest = Math.max(summary.totalIncome, summary.totalExpense, 1);
    const bar = (kind: 'income' | 'expense', amount: number) => (
        <div className={`bar ${kind}`} style={{ width: `${Math.max(MIN_WIDTH, amount / largest * 100)}%` }} />
    );

    return (
        <div className="monthly-bars">
            {summary.monthlySummaries.map(({ month, totalIncome, totalExpense, netTotal }) => (
                <div className="month-row" key={month}>
                    <span>{MONTHS[month - 1].slice(0, 3)}</span>
                    <div>
                        {bar('income', totalIncome)}
                        {bar('expense', totalExpense)}
                    </div>
                    <strong>{formatLira(netTotal)}</strong>
                </div>
            ))}
        </div>
    );
}
