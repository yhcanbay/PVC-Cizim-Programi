import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../services/auth';
import { PasswordChangeForm } from './PasswordChangeForm';

/** Opens the pages inside it only for users who are logged in and have chosen their own password. */
export function ProtectedRoute() {
    const auth = useAuth();
    if (auth.status === 'loading') return <div className="page-message">Oturum kontrol ediliyor…</div>;
    if (auth.status === 'anonymous') return <Navigate to="/login" replace />;
    if (auth.user?.mustChangePassword) return <PasswordChangeForm />;
    return <Outlet />;
}
