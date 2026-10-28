import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../services/auth';
import { PasswordChangeForm } from './PasswordChangeForm';
export function ProtectedRoute({ children }: { children: ReactNode }) {
    const auth = useAuth();
    if (auth.status === 'loading') return <div style={{ padding: 20 }}>Oturum kontrol ediliyor…</div>;
    if (auth.status === 'anonymous') return <Navigate to="/login" replace />;
    if (auth.user?.mustChangePassword) return <PasswordChangeForm />;
    return <>{children}</>;
}
