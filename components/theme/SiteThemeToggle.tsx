'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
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
    return typeof window !== 'undefined' && localStorage.getItem('dhandagrow_site_theme') === 'dark';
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
    try {
      document.documentElement.dataset.siteTheme = mode;
      localStorage.setItem('dhandagrow_site_theme', mode);
      window.dispatchEvent(new Event('dg-site-theme-change'));
    } catch {}
    setTheme(mode);
  };

  const toggleSiteTheme = () => {
    setSiteTheme(siteDark ? 'light' : 'dark');
  };

  return { siteDark, toggleSiteTheme, setSiteTheme };
}

/**
 * Animated Sun/Moon pill slider matching the Home page Navbar toggle.
 */
export function SiteThemeToggle({ className }: { className?: string } = {}) {
  const { siteDark, toggleSiteTheme } = useSiteTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={siteDark}
      aria-label={siteDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={toggleSiteTheme}
      className={cn(
        'relative w-[56px] h-[30px] rounded-full p-0.5 flex items-center justify-between px-1.5 border-[1.5px] transition-colors duration-300 cursor-pointer shrink-0',
        siteDark
          ? 'bg-slate-800 border-purple-400/70 hover:border-purple-300 shadow-inner'
          : 'bg-slate-100 border-slate-400/85 hover:border-slate-600 shadow-xs',
        className
      )}
      title={siteDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <Sun
        className={cn(
          'w-3.5 h-3.5 transition-all duration-300 relative z-10',
          siteDark ? 'text-slate-400 scale-75 opacity-60' : 'text-amber-600 scale-100 opacity-100'
        )}
      />
      <Moon
        className={cn(
          'w-3.5 h-3.5 transition-all duration-300 relative z-10',
          siteDark ? 'text-indigo-200 scale-100 opacity-100' : 'text-slate-600 scale-80 opacity-85'
        )}
      />

      {/* Sliding Circular Knob with Animated Sun / Moon */}
      <motion.span
        animate={{ x: siteDark ? 26 : 0 }}
        transition={{ type: 'spring', stiffness: 460, damping: 28 }}
        className={cn(
          'absolute left-0.5 top-0.5 w-[23px] h-[23px] rounded-full flex items-center justify-center shadow-sm z-20',
          siteDark
            ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border border-white/30 text-white'
            : 'bg-white border-[1.5px] border-amber-400 text-amber-600'
        )}
      >
        <motion.span
          key={siteDark ? 'moon' : 'sun'}
          initial={{ rotate: -65, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="flex items-center justify-center"
        >
          {siteDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </motion.span>
      </motion.span>
    </button>
  );
}
