import type { DtoFinanceSummary } from '../../types';
import { formatLira } from '../../utils/money';
import { MONTHS } from './months';
import './finance.css';

interface MonthlyBarsProps {
    summary: DtoFinanceSummary;
    selected: number;
    onSelect: (month: number) => void;
}

/** Income and expense of every month in the year; choosing a month shows its entries. */
export function MonthlyBars({ summary: { monthlySummaries }, selected, onSelect }: MonthlyBarsProps) {
    const largest = Math.max(...monthlySummaries.flatMap(({ totalIncome, totalExpense }) => [totalIncome, totalExpense]));
    const bar = (kind: 'income' | 'expense', amount: number) => (
        <span className="month-lane">
            {amount > 0 && <span className={`month-bar ${kind}`} style={{ width: `${amount / largest * 100}%` }} />}
        </span>
    );

    return (
        <div className="month-chart">
            <div className="month-chart-head">
                <span className="month-keys">
                    <span className="month-key income">Gelir</span>
                    <span className="month-key expense">Gider</span>
                </span>
                <span>Net</span>
            </div>
            {monthlySummaries.map(({ month, totalIncome, totalExpense, netTotal }) => {
                const name = MONTHS[month - 1];
                const income = formatLira(totalIncome);
                const expense = formatLira(totalExpense);
                const net = formatLira(netTotal);
                const empty = totalIncome === 0 && totalExpense === 0;
                return (
                    <button
                        key={month}
                        type="button"
                        className="month-row"
                        aria-label={empty ? `${name}: kayıt yok` : `${name}: gelir ${income}, gider ${expense}, net ${net}`}
                        aria-pressed={month === selected}
                        onClick={() => onSelect(month)}
                    >
                        <span>{name}</span>
                        <span className="month-lanes">
                            {bar('income', totalIncome)}
                            {bar('expense', totalExpense)}
                            {!empty && (
                                <span className="month-tip">
                                    <span className="month-key income"><strong>{income}</strong> Gelir</span>
                                    <span className="month-key expense"><strong>{expense}</strong> Gider</span>
                                </span>
                            )}
                        </span>
                        <span className="month-net">{empty ? '–' : net}</span>
                    </button>
                );
            })}
        </div>
    );
}
