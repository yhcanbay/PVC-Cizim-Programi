import { formatCurrency, parseMoney } from '../../utils/money';

interface EditableAmountProps {
    value: number;
    label: string;
    onChange: (value: number) => void;
    className?: string;
}

/** An amount that can be edited in place on the printed quote. Invalid input restores the old value. */
export function EditableAmount({ value, label, onChange, className = '' }: EditableAmountProps) {
    const shown = formatCurrency(value);

    return (
        <span
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={label}
            inputMode="decimal"
            className={`editable-amount ${className}`.trim()}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.currentTarget.blur();
                }
            }}
            onBlur={(e) => {
                const parsed = parseMoney(e.currentTarget.innerText);
                const next = parsed === null ? shown : formatCurrency(parsed);
                e.currentTarget.textContent = next;
                if (parsed !== null && next !== shown) onChange(parsed);
            }}
        >
            {shown}
        </span>
    );
}
