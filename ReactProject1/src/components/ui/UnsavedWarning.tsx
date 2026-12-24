import { useEffect, type ReactNode } from 'react';
import { useBlocker } from 'react-router-dom';
import { ConfirmModal } from './ConfirmModal';

interface UnsavedWarningProps {
    /** Asked at the moment the page is left, so it can already know about a save that has just finished. */
    isUnsaved: () => boolean;
    /** What would be lost. */
    children: ReactNode;
}

/** Asks before a page with unsaved changes is left, also with the browser's back button or by closing the tab. */
export function UnsavedWarning({ isUnsaved, children }: UnsavedWarningProps) {
    const blocker = useBlocker(isUnsaved);

    useEffect(() => {
        // Browsers show their own text here.
        const askBeforeClosing = (event: BeforeUnloadEvent) => { if (isUnsaved()) event.preventDefault(); };
        window.addEventListener('beforeunload', askBeforeClosing);
        return () => window.removeEventListener('beforeunload', askBeforeClosing);
    }, [isUnsaved]);

    if (blocker.state !== 'blocked') return null;
    return (
        <ConfirmModal
            title="Kaydedilmemiş değişiklikler var"
            confirmLabel="Kaydetmeden Çık"
            cancelLabel="Sayfada Kal"
            onConfirm={() => blocker.proceed()}
            onClose={() => blocker.reset()}
        >
            {children}
        </ConfirmModal>
    );
}
