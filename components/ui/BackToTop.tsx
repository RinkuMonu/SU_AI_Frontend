'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';

const SCROLL_THRESHOLD = 280;
const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface LenisLike {
  scrollTo: (
    target: number | string | HTMLElement,
    options?: {
      duration?: number;
      easing?: (t: number) => number;
    }
  ) => void;
}

/**
 * Floating brand-styled Back-to-Top button with live scroll progress ring.
 * Matches DhandaGrow's signature gradient button theme and coordinates with
 * Lenis smooth scroll on public pages as well as scrollable dashboard <main>.
 */
export function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const activeContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafPending = false;

    const getDashboardMain = () =>
      document.querySelector<HTMLElement>('main.overflow-y-auto');

    const updateMetrics = () => {
      rafPending = false;
      const windowScrollY =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      if (windowScrollY > 0) {
        activeContainerRef.current = null;
        const maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
        setProgress(Math.min(1, Math.max(0, windowScrollY / maxScroll)));
        setVisible(windowScrollY > SCROLL_THRESHOLD);
        return;
      }

      const mainEl = getDashboardMain();
      if (mainEl && mainEl.scrollTop > 0) {
        activeContainerRef.current = mainEl;
        const maxScroll = Math.max(
          mainEl.scrollHeight - mainEl.clientHeight,
          1
        );
        setProgress(Math.min(1, Math.max(0, mainEl.scrollTop / maxScroll)));
        setVisible(mainEl.scrollTop > SCROLL_THRESHOLD);
        return;
      }

      activeContainerRef.current = null;
      setProgress(0);
      setVisible(false);
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateMetrics);
      }
    };

    updateMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [pathname]);

  const handleScrollToTop = () => {
    if (typeof window === 'undefined') return;

    const container = activeContainerRef.current;
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const win = window as unknown as { __lenis?: LenisLike; lenis?: LenisLike };
    const lenis = win.__lenis || win.lenis;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(0, {
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div
      style={{
        marginBottom: 'env(safe-area-inset-bottom)',
        marginRight: 'env(safe-area-inset-right)',
      }}
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 z-40 print:hidden transition-all duration-300 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
      }`}
    >
      <button
        type="button"
        suppressHydrationWarning
        onClick={handleScrollToTop}
        aria-label="Back to top"
        title="Back to top"
        className="group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 lg:w-[54px] lg:h-[54px] rounded-full bg-gradient-to-r from-[#FF7E38] via-[#FF2E93] to-[#C438FF] text-white border border-white/25 shadow-[0_6px_22px_rgba(255,46,147,0.38)] sm:shadow-[0_8px_26px_rgba(255,46,147,0.42)] md:hover:shadow-[0_10px_32px_rgba(255,46,147,0.6)] md:hover:brightness-110 md:hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E93] focus-visible:ring-offset-2"
      >
        {/* Scroll progress ring */}
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        >
          <circle
            cx="24"
            cy="24"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="2.25"
          />
          <circle
            cx="24"
            cy="24"
            r={RING_RADIUS}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>

        <ArrowUp className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 lg:w-[22px] lg:h-[22px] text-white drop-shadow-xs md:group-hover:-translate-y-0.5 transition-transform duration-300" />
      </button>
    </div>
  );
}
