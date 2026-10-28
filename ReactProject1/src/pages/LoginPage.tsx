import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthStore, useAuth } from '../services/auth';
import axios from 'axios';
export function LoginPage() {
    const auth = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function login(event: FormEvent) {
        event.preventDefault(); setBusy(true); setError('');
        try { await AuthStore.login(username, password); }
        catch (e) { setError(axios.isAxiosError(e) && e.response?.status === 429 ? 'Çok fazla giriş denemesi. Lütfen 15 dakika sonra tekrar deneyin.' : 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.'); }
        finally { setBusy(false); }
    }
    if (auth.status === 'loading') return <div style={{ padding: 20 }}>Oturum kontrol ediliyor…</div>;
    if (auth.status === 'authenticated') return <Navigate to="/" replace />;
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <form onSubmit={login} style={{ padding: 20, border: '1px solid #ccc', borderRadius: 5, display: 'flex', flexDirection: 'column', gap: 10, width: 300 }}>
            <h2>Giriş Yap</h2>
            {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
            <label htmlFor="login-username">Kullanıcı Adı:</label>
            <input id="login-username" autoComplete="username" type="text" maxLength={64} value={username} onChange={e => setUsername(e.target.value)} required style={{ width: '100%', padding: 8 }} />
            <label htmlFor="login-password">Şifre:</label>
            <input id="login-password" autoComplete="current-password" type="password" maxLength={64} value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: 8 }} />
            <button type="submit" disabled={busy} style={{ padding: 10, backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>{busy ? 'Giriş yapılıyor…' : 'Giriş'}</button>
        </form>
    </div>;
}
