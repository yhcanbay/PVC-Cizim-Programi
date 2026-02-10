import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLocation } from 'react-router-dom';

export const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();

    // Do not show toggle on Drawing Page
    if (location.pathname.startsWith('/drawing')) {
        return null;
    }

    return (
        <button
            onClick={toggleTheme}
            style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                border: 'none',
                boxShadow: 'var(--shadow-md)',
                fontSize: '24px',
                cursor: 'pointer',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.2s, background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            title={theme === 'light' ? "Karanlık Moda Geç" : "Aydınlık Moda Geç"}
        >
            {theme === 'light' ? '🌙' : '☀️'}
        </button>
    );
};
