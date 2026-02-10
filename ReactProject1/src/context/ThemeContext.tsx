import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    forceLightMode: () => void;
    restoreTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Initialize theme from localStorage or system preference, default to 'light'
    const [theme, setTheme] = useState<Theme>(() => {
        const savedTheme = localStorage.getItem('theme');
        return (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light';
    });

    // Track if we are in a forced mode (e.g. DrawingPage)
    // We store the "user preferred" theme separately so we can restore it
    const [userPreferredTheme, setUserPreferredTheme] = useState<Theme>(theme);

    useEffect(() => {
        // Sync with localStorage
        localStorage.setItem('theme', userPreferredTheme);
    }, [userPreferredTheme]);

    useEffect(() => {
        // Apply theme class to body
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, [theme]);

    const toggleTheme = () => {
        const newTheme = userPreferredTheme === 'light' ? 'dark' : 'light';
        setUserPreferredTheme(newTheme);
        setTheme(newTheme);
    };

    const forceLightMode = () => {
        // Remember the user's choice, but set actual theme to light
        // (If we were already in light mode, this is a no-op visually, but important logic)
        setTheme('light');
    };

    const restoreTheme = () => {
        // Restore to what the user actually wants
        setTheme(userPreferredTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, forceLightMode, restoreTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
