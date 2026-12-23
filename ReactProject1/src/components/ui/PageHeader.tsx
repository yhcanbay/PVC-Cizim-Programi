import type { ReactNode } from 'react';
import { Button } from './Button';
import './ui.css';

interface PageHeaderProps {
    title: string;
    subtitle: string;
    /** Shows a back button above the title. */
    onBack?: () => void;
    /** Buttons on the right. */
    children?: ReactNode;
}

export function PageHeader({ title, subtitle, onBack, children }: PageHeaderProps) {
    return (
        <header className="page-header">
            <div>
                {onBack && <Button variant="neutral" size="sm" onClick={onBack}>← Geri Dön</Button>}
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            <div className="page-header-actions">{children}</div>
        </header>
    );
}
