import { CSSProperties } from 'react';
import { formatCurrency, parseMoney } from '../utils/money';

interface EditableAmountProps {
    value: number;
    label: string;
    onChange: (value: number) => void;
    style?: CSSProperties;
}

/** An amount that can be edited in place on the printed quote. Invalid input restores the old value. */
export function EditableAmount({ value, label, onChange, style }: EditableAmountProps) {
    const shown = formatCurrency(value);

    return (
        <span
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={label}
            inputMode="decimal"
            className="editable-input"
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
            style={{
                display: 'inline-block',
                padding: '2px',
                textAlign: 'right',
                border: '1px solid transparent',
                background: 'transparent',
                fontSize: 'inherit',
                fontFamily: 'inherit',
                lineHeight: 1.2,
                outline: 'none',
                ...style,
            }}
        >
            {shown}
        </span>
    );
}
