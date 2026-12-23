import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import './ui.css';

interface Toast {
    id: number;
    kind: 'success' | 'error';
    text: string;
}

type ShowToast = Record<Toast['kind'], (text: string) => void>;

const ToastContext = createContext<ShowToast | null>(null);
const SUCCESS_DURATION = 5000;

/** Shows messages above every page. They survive navigation; errors stay until they are closed. */
export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextId = useRef(0);

    const close = useCallback((id: number) => setToasts(list => list.filter(toast => toast.id !== id)), []);
    const show = useMemo<ShowToast>(() => {
        const add = (kind: Toast['kind'], text: string) => {
            const id = nextId.current++;
            // A repeated message replaces the earlier one instead of piling up.
            setToasts(list => [...list.filter(toast => toast.text !== text), { id, kind, text }]);
            if (kind === 'success') setTimeout(() => close(id), SUCCESS_DURATION);
        };
        return { success: text => add('success', text), error: text => add('error', text) };
    }, [close]);

    return (
        <ToastContext.Provider value={show}>
            {children}
            <div className="toast-list">
                {toasts.map(({ id, kind, text }) => (
                    <div key={id} className={`toast toast-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
                        <span>{text}</span>
                        <button type="button" className="toast-close" aria-label="Bildirimi kapat" onClick={() => close(id)}>×</button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ShowToast {
    const show = useContext(ToastContext);
    if (!show) throw new Error('useToast must be used within a ToastProvider');
    return show;
}
