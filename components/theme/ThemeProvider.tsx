'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 1. Read existing theme from localStorage, defaulting cleanly to light mode
    try {
      if (localStorage.getItem('dhandagrow_default_light_v1') !== '1') {
        localStorage.setItem('dhandagrow_theme', 'light');
        localStorage.setItem('dhandagrow_site_theme', 'light');
        localStorage.setItem('dhandagrow_default_light_v1', '1');
      }
      const siteTheme = localStorage.getItem('dhandagrow_site_theme') as Theme | null;
      const savedTheme = localStorage.getItem('dhandagrow_theme') as Theme | null;
      const resolved =
        siteTheme === 'light' || siteTheme === 'dark'
          ? siteTheme
          : savedTheme === 'light' || savedTheme === 'dark'
            ? savedTheme
            : 'light';
      setThemeState(resolved);
      applyThemeClass(resolved);
    } catch {
      applyThemeClass('light');
    }
    setMounted(true);
  }, []);

  const applyThemeClass = (newTheme: Theme) => {
    const root = document.documentElement;
    root.dataset.siteTheme = newTheme;
    if (newTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyThemeClass(newTheme);
    try {
      localStorage.setItem('dhandagrow_theme', newTheme);
      localStorage.setItem('dhandagrow_site_theme', newTheme);
      document.documentElement.dataset.siteTheme = newTheme;
      window.dispatchEvent(new Event('dg-site-theme-change'));
    } catch {}
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
