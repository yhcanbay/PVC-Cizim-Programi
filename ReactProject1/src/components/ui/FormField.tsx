import type { ReactNode } from 'react';
import './ui.css';

/** A label with its input, select or textarea. */
export function FormField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="field">
            <span className="field-label">{label}</span>
            {children}
        </label>
    );
}
