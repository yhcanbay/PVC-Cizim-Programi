import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    setLightForced: (forced: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    // What the user chose; a page can show the light theme without changing the choice.
    const [preferred, setPreferred] = useState<Theme>(() => localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');
    const [lightForced, setLightForced] = useState(false);
    const theme = lightForced ? 'light' : preferred;

    useEffect(() => localStorage.setItem('theme', preferred), [preferred]);
    useEffect(() => { document.body.classList.toggle('dark-mode', theme === 'dark'); }, [theme]);

    const toggleTheme = () => setPreferred(preferred === 'light' ? 'dark' : 'light');

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setLightForced }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
}

/** Shows the light theme as long as the calling page is open. */
export function useForcedLightMode() {
    const { setLightForced } = useTheme();
    useEffect(() => {
        setLightForced(true);
        return () => setLightForced(false);
    }, [setLightForced]);
}
