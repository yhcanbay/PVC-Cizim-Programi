import { useState, type FormEvent } from 'react';
import { AuthStore } from '../services/auth';

export function PasswordChangeForm() {
    const [currentPassword, setCurrent] = useState('');
    const [newPassword, setNew] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (newPassword !== confirmation || newPassword.length < 12 || new TextEncoder().encode(newPassword).length > 72) {
            setError('Yeni parolalar aynı olmalı; 12–64 karakter ve en fazla 72 UTF-8 bayt içermeli.'); return;
        }
        setBusy(true);
        try { await AuthStore.changePassword(currentPassword, newPassword); }
        catch { setError('Parola değiştirilemedi. Mevcut parolanızı ve yeni parola koşullarını kontrol edin.'); }
        finally { setBusy(false); }
    }
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <form onSubmit={submit} style={{ padding: 20, border: '1px solid var(--border-color)', borderRadius: 5, display: 'flex', flexDirection: 'column', gap: 10, width: 340, maxWidth: '90vw' }}>
            <h2>Parolanızı değiştirin</h2>
            <p>Hesabınızı kullanmadan önce yeni bir parola belirleyin. Değişiklikten sonra tekrar giriş yapmanız gerekir.</p>
            {error && <p role="alert">{error}</p>}
            <label htmlFor="current-password">Mevcut parola</label>
            <input id="current-password" type="password" autoComplete="current-password" required maxLength={64} value={currentPassword} onChange={e => setCurrent(e.target.value)} />
            <label htmlFor="new-password">Yeni parola</label>
            <input id="new-password" type="password" autoComplete="new-password" required minLength={12} maxLength={64} value={newPassword} onChange={e => setNew(e.target.value)} />
            <label htmlFor="confirm-password">Yeni parola tekrar</label>
            <input id="confirm-password" type="password" autoComplete="new-password" required minLength={12} maxLength={64} value={confirmation} onChange={e => setConfirmation(e.target.value)} />
            <button disabled={busy} type="submit">{busy ? 'Kaydediliyor…' : 'Parolayı değiştir'}</button>
            <button type="button" onClick={() => { void AuthStore.logout().catch(() => setError('Sunucuda çıkış doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.')); }}>Çıkış yap</button>
        </form>
    </div>;
}
