import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import '../components/auth.css';
import { AuthStore, useAuth } from '../services/auth';

export function LoginPage() {
    const auth = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const login = async (event: FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await AuthStore.login(username, password);
        } catch (e) {
            setError(axios.isAxiosError(e) && e.response?.status === 429
                ? 'Çok fazla giriş denemesi. Lütfen 15 dakika sonra tekrar deneyin.'
                : 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
        } finally {
            setBusy(false);
        }
    };

    if (auth.status === 'loading') return <div className="page-message">Oturum kontrol ediliyor…</div>;
    if (auth.status === 'authenticated') return <Navigate to="/" replace />;

    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={login}>
                <h2>Giriş Yap</h2>
                {error && <div role="alert" className="auth-error">{error}</div>}
                <label htmlFor="login-username">Kullanıcı Adı:</label>
                <input
                    id="login-username" type="text" autoComplete="username" required maxLength={64}
                    value={username} onChange={(e) => setUsername(e.target.value)}
                />
                <label htmlFor="login-password">Şifre:</label>
                <input
                    id="login-password" type="password" autoComplete="current-password" required maxLength={64}
                    value={password} onChange={(e) => setPassword(e.target.value)}
                />
                <button type="submit" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş'}</button>
            </form>
        </div>
    );
}
