'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Eliminate CSS smooth-scroll conflict so Lenis RAF runs at pure 60-120fps
    document.documentElement.style.scrollBehavior = 'auto';
    document.body.style.scrollBehavior = 'auto';

    const lenis = new Lenis({
      lerp: 0.085,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
      allowNestedScroll: true,
    });

    lenisRef.current = lenis;
    const win = window as unknown as { lenis?: Lenis; __lenis?: Lenis };
    win.lenis = lenis;
    win.__lenis = lenis;

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Global capture-phase click listener: smooth scroll to same-page anchors & top links
    const handleGlobalClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.('a');
      if (!anchor) return;
      if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const currentPath = window.location.pathname;
      if (url.pathname !== currentPath) return;

      if (url.hash.length > 1) {
        const targetId = decodeURIComponent(url.hash.slice(1));
        const el = document.getElementById(targetId);
        if (el) {
          // Do not stopPropagation(): React onClick handlers (e.g. closing the mobile menu) still need to run.
          e.preventDefault();

          lenis.scrollTo(el, {
            offset: -85,
            duration: 1.3,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            onComplete: () => {
              try {
                const nextUrl = `${url.pathname}${url.search}#${targetId}`;
                if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
                  window.history.pushState(null, '', nextUrl);
                }
              } catch {}
            },
          });
        }
        return;
      }

      if (url.search === window.location.search && !href.includes('#')) {
        lenis.scrollTo(0, {
          duration: 0.9,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    };

    const handleHashChange = () => {
      const hash = window.location.hash;
      if (!hash || hash.length <= 1) return;
      const targetId = decodeURIComponent(hash.slice(1));
      const el = document.getElementById(targetId);
      if (el) {
        lenis.resize();
        lenis.scrollTo(el, {
          offset: -85,
          duration: 1.1,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    };

    document.addEventListener('click', handleGlobalClick, { capture: true });
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', handleGlobalClick, { capture: true });
      window.removeEventListener('hashchange', handleHashChange);
      lenis.destroy();
      lenisRef.current = null;
      if (typeof window !== 'undefined') {
        delete win.lenis;
        delete win.__lenis;
      }
    };
  }, []);

  // Scroll to hash target (if present) or top on route change & recalculate page dimensions
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    lenis.start();
    lenis.resize();

    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    let hashTimer: number | undefined;
    let settleTimer: number | undefined;
    let userScrolled = false;

    const markUserScrolled = () => {
      userScrolled = true;
    };

    if (hash && hash.length > 1) {
      const targetId = decodeURIComponent(hash.slice(1));
      let attempts = 0;

      window.addEventListener('wheel', markUserScrolled, { passive: true, once: true });
      window.addEventListener('touchstart', markUserScrolled, { passive: true, once: true });

      const scrollToTarget = () => {
        if (userScrolled) return;
        const el = document.getElementById(targetId);
        if (el) {
          lenis.resize();
          lenis.scrollTo(el, {
            offset: -85,
            immediate: true,
            force: true,
          });
          return;
        }
        if (attempts < 20) {
          attempts += 1;
          hashTimer = window.setTimeout(scrollToTarget, 50);
        }
      };

      hashTimer = window.setTimeout(scrollToTarget, 30);
      settleTimer = window.setTimeout(() => {
        if (userScrolled) return;
        const el = document.getElementById(targetId);
        if (el) {
          lenis.resize();
          lenis.scrollTo(el, {
            offset: -85,
            immediate: true,
            force: true,
          });
        }
      }, 350);
    } else {
      lenis.scrollTo(0, { immediate: true, force: true });
    }

    const rafId = requestAnimationFrame(() => lenis.resize());
    const t1 = setTimeout(() => lenis.resize(), 150);
    const t2 = setTimeout(() => lenis.resize(), 450);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        lenis.resize();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (hashTimer !== undefined) clearTimeout(hashTimer);
      if (settleTimer !== undefined) clearTimeout(settleTimer);
      window.removeEventListener('wheel', markUserScrolled);
      window.removeEventListener('touchstart', markUserScrolled);
      clearTimeout(t1);
      clearTimeout(t2);
      resizeObserver?.disconnect();
    };
  }, [pathname]);

  return <>{children}</>;
}
