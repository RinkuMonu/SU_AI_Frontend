'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function ScrollToHash() {
  const pathname = usePathname();

  useEffect(() => {
    const scrollToCurrentHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const id = hash.slice(1);

      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          const lenis = (window as unknown as { __lenis?: { scrollTo: Function; resize?: Function } }).__lenis;
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.resize?.();
            lenis.scrollTo(el, { offset: -85, immediate: true, force: true });
          } else {
            el.scrollIntoView({ behavior: 'instant', block: 'start' });
          }
          return;
        }
        if (attempts < 15) {
          attempts += 1;
          setTimeout(tryScroll, 50);
        }
      };

      setTimeout(tryScroll, 50);
    };

    scrollToCurrentHash();
    window.addEventListener('hashchange', scrollToCurrentHash);
    return () => window.removeEventListener('hashchange', scrollToCurrentHash);
  }, [pathname]);

  return null;
}
