import { useEffect, useId, type ReactNode } from 'react';
import './ui.css';

interface ModalProps {
    title: string;
    /** Called when Escape is pressed. */
    onClose: () => void;
    className?: string;
    children: ReactNode;
}

export function Modal({ title, onClose, className = '', children }: ModalProps) {
    const titleId = useId();

    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [onClose]);

    return (
        <div className={`modal ${className}`.trim()}>
            <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby={titleId}>
                <h2 id={titleId}>{title}</h2>
                {children}
            </div>
        </div>
    );
}

export function ModalActions({ children }: { children: ReactNode }) {
    return <div className="modal-actions">{children}</div>;
}
