import type { ReactNode } from 'react';
import './ui.css';

/** Shown in place of a list that has nothing in it yet. */
export function EmptyState({ icon, children }: { icon: string; children: ReactNode }) {
    return (
        <div className="empty-state">
            <span className="empty-state-icon">{icon}</span>
            <div>{children}</div>
        </div>
    );
}
