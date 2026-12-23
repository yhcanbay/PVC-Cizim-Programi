import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './ThemeToggle.css';

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const { pathname } = useLocation();

    // The drawing page is always light.
    if (pathname.startsWith('/drawing')) return null;

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Karanlık Moda Geç' : 'Aydınlık Moda Geç'}
        >
            {theme === 'light' ? '🌙' : '☀️'}
        </button>
    );
}
