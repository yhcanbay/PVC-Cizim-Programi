
import React, { useState } from 'react';
import { AuthService } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await AuthService.login({ username, password });
            if (response.data.accsessToken) {
                localStorage.setItem('accessToken', response.data.accsessToken);
                localStorage.setItem('refreshToken', response.data.refreshToken);
                localStorage.setItem('username', username);
                if (response.data.userId) {
                    localStorage.setItem('user', JSON.stringify({ id: response.data.userId }));
                }
                setError('');
                navigate('/');
            }
        } catch (err) {
            setError('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
            console.error('Login error:', err);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <form onSubmit={handleLogin} style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '5px', display: 'flex', flexDirection: 'column', gap: '10px', width: '300px' }}>
                <h2>Giriş Yap</h2>
                {error && <div style={{ color: 'red' }}>{error}</div>}
                <div>
                    <label>Kullanıcı Adı:</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                </div>
                <div>
                    <label>Şifre:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                </div>
                <button type="submit" style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Giriş
                </button>
            </form>
        </div>
    );
};
