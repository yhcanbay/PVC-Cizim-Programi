import { Component, type ReactNode } from 'react';
import { Button } from './ui/Button';

/** Shown instead of an empty screen when a page cannot be loaded, for example after an update, or fails to draw. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div role="alert" className="page">
                <p>Sayfa açılamadı. Bağlantınızı kontrol edip yeniden yükleyin.</p>
                <Button onClick={() => window.location.reload()}>Yeniden Yükle</Button>
            </div>
        );
    }
}
