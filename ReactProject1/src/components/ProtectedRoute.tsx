import { Navigate } from 'react-router-dom';
import React from 'react';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

const isTokenExpired = (token: string) => {
    try {
        // Base64Url decode and JSON parse
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        return payload.exp * 1000 < Date.now();
    } catch (e) {
        return true; // If token is invalid or cannot be parsed, treat it as expired
    }
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const token = localStorage.getItem('accessToken');

    if (!token || isTokenExpired(token)) {
        // Token yok veya süresi dolmuşsa login'e yönlendir
        if (token && isTokenExpired(token)) {
            localStorage.removeItem('accessToken'); // Temizle
        }
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};
