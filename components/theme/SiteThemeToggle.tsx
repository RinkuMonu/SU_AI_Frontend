'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';

const themeSubscribe = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('dg-site-theme-change', cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('dg-site-theme-change', cb);
    window.removeEventListener('storage', cb);
  };
};

const getSiteDarkSnapshot = () => {
  try {
    if (typeof window === 'undefined') return false;
    const siteTheme = localStorage.getItem('dhandagrow_site_theme');
    if (siteTheme === 'dark' || siteTheme === 'light') return siteTheme === 'dark';
    return localStorage.getItem('dhandagrow_theme') === 'dark';
  } catch {
    return false;
  }
};

/**
 * Shared hook synchronizing the Home Navbar theme slider (`dhandagrow_site_theme`)
 * with ThemeProvider (`dhandagrow_theme`) and `html[data-site-theme]`.
 */
export function useSiteTheme() {
  const { setTheme } = useTheme();
  const siteDark = useSyncExternalStore(
    themeSubscribe,
    getSiteDarkSnapshot,
    () => false
  );

  useEffect(() => {
    document.documentElement.dataset.siteTheme = siteDark ? 'dark' : 'light';
  }, [siteDark]);

  const setSiteTheme = (mode: 'dark' | 'light') => {
    setTheme(mode);
  };

  const toggleSiteTheme = () => {
    setSiteTheme(siteDark ? 'light' : 'dark');
  };

  return { siteDark, toggleSiteTheme, setSiteTheme };
}

/**
 * GPU-accelerated Sun/Moon pill slider matching the Home page Navbar toggle.
 */
export function SiteThemeToggle({ className }: { className?: string } = {}) {
  const { siteDark, setSiteTheme } = useSiteTheme();
  const [visualDark, setVisualDark] = useState(siteDark);

  useEffect(() => {
    setVisualDark(siteDark);
  }, [siteDark]);

  const handleToggle = () => {
    const nextMode = visualDark ? 'light' : 'dark';
    // Slide the knob immediately on the GPU before heavy full-page CSS/React theme work
    setVisualDark(nextMode === 'dark');
    requestAnimationFrame(() => {
      setSiteTheme(nextMode);
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={visualDark}
      aria-label={visualDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={handleToggle}
      className={cn(
        'relative w-[56px] h-[30px] rounded-full p-0.5 flex items-center justify-between px-1.5 border-[1.5px] transition-colors duration-200 cursor-pointer shrink-0',
        visualDark
          ? 'bg-slate-800 border-purple-400/70 hover:border-purple-300 shadow-inner'
          : 'bg-slate-100 border-slate-400/85 hover:border-slate-600 shadow-xs',
        className
      )}
      title={visualDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <Sun
        className={cn(
          'w-3.5 h-3.5 transition-opacity duration-200 relative z-10',
          visualDark ? '!text-slate-400 opacity-60' : '!text-amber-600 opacity-100'
        )}
      />
      <Moon
        className={cn(
          'w-3.5 h-3.5 transition-opacity duration-200 relative z-10',
          visualDark ? '!text-indigo-200 opacity-100' : '!text-slate-700 opacity-90'
        )}
      />

      {/* Sliding Circular Knob with pure CSS GPU transform */}
      <span
        className={cn(
          'absolute left-0.5 top-0.5 w-[23px] h-[23px] rounded-full flex items-center justify-center shadow-sm z-20 will-change-transform transition-transform duration-200 ease-out',
          visualDark
            ? 'translate-x-[26px] bg-gradient-to-br from-indigo-500 to-purple-600 border border-white/30 !text-white'
            : 'translate-x-0 bg-white border-[1.5px] border-amber-400 !text-amber-600'
        )}
      >
        {visualDark ? <Moon className="w-3.5 h-3.5 !text-white" /> : <Sun className="w-3.5 h-3.5 !text-amber-600" />}
      </span>
    </button>
  );
}
