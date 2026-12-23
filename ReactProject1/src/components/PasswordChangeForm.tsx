import { useState, type FormEvent } from 'react';
import { AuthStore } from '../services/auth';
import './auth.css';

export function PasswordChangeForm() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (newPassword !== confirmation || newPassword.length < 12 || new TextEncoder().encode(newPassword).length > 72) {
            setError('Yeni parolalar aynı olmalı; 12–64 karakter ve en fazla 72 UTF-8 bayt içermeli.');
            return;
        }
        setBusy(true);
        try {
            await AuthStore.changePassword(currentPassword, newPassword);
        } catch {
            setError('Parola değiştirilemedi. Mevcut parolanızı ve yeni parola koşullarını kontrol edin.');
        } finally {
            setBusy(false);
        }
    };

    const logout = async () => {
        try {
            await AuthStore.logout();
        } catch {
            setError('Sunucuda çıkış doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.');
        }
    };

    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={submit}>
                <h2>Parolanızı değiştirin</h2>
                <p>Hesabınızı kullanmadan önce yeni bir parola belirleyin. Değişiklikten sonra tekrar giriş yapmanız gerekir.</p>
                {error && <div role="alert" className="auth-error">{error}</div>}
                <label htmlFor="current-password">Mevcut parola</label>
                <input
                    id="current-password" type="password" autoComplete="current-password" required maxLength={64}
                    value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <label htmlFor="new-password">Yeni parola</label>
                <input
                    id="new-password" type="password" autoComplete="new-password" required minLength={12} maxLength={64}
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                />
                <label htmlFor="confirm-password">Yeni parola tekrar</label>
                <input
                    id="confirm-password" type="password" autoComplete="new-password" required minLength={12} maxLength={64}
                    value={confirmation} onChange={(e) => setConfirmation(e.target.value)}
                />
                <button type="submit" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Parolayı değiştir'}</button>
                <button type="button" onClick={logout}>Çıkış yap</button>
            </form>
        </div>
    );
}
