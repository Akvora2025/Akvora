import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

const computeNormalizedScroll = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (maxScroll <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / maxScroll));
};

/**
 * Route-aware vertical scroll progress hook (0..1) powered by MotionValue + requestAnimationFrame
 * so scroll events never trigger React component re-renders.
 */
export const useScrollProgress = () => {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const rawProgress = useMotionValue(0);
  const springProgress = useSpring(rawProgress, {
    stiffness: 320,
    damping: 34,
    restDelta: 0.001
  });
  const rafIdRef = useRef(0);

  useEffect(() => {
    // Reset cleanly on route transitions before the next layout settles
    rawProgress.jump(computeNormalizedScroll());
    springProgress.jump(rawProgress.get());

    const syncProgress = () => {
      rafIdRef.current = 0;
      rawProgress.set(computeNormalizedScroll());
    };

    const scheduleSync = () => {
      if (rafIdRef.current) return;
      rafIdRef.current = window.requestAnimationFrame(syncProgress);
    };

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(scheduleSync);
      resizeObserver.observe(document.body);
    }

    // Double-rAF after route change captures post-mount height recalculation
    const mountFrame = window.requestAnimationFrame(scheduleSync);

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      window.cancelAnimationFrame(mountFrame);
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [pathname, rawProgress, springProgress]);

  return prefersReducedMotion ? rawProgress : springProgress;
};
