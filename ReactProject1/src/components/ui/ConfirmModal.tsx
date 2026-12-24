import { useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Modal, ModalActions } from './Modal';

interface ConfirmModalProps {
    title: string;
    confirmLabel: string;
    cancelLabel?: string;
    /** The buttons stay disabled until it has finished. */
    onConfirm: () => Promise<void> | void;
    onClose: () => void;
    /** What will happen. */
    children: ReactNode;
}

/** Asks before something that cannot be undone. */
export function ConfirmModal({ title, confirmLabel, cancelLabel = 'Vazgeç', onConfirm, onClose, children }: ConfirmModalProps) {
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        setBusy(true);
        try {
            await onConfirm();
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal title={title} onClose={onClose}>
            <p className="confirm-text">{children}</p>
            <ModalActions>
                <Button variant="neutral" onClick={onClose} disabled={busy} autoFocus>{cancelLabel}</Button>
                <Button variant="danger" onClick={confirm} disabled={busy}>{confirmLabel}</Button>
            </ModalActions>
        </Modal>
    );
}
