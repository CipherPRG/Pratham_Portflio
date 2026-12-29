import { useEffect, useRef, useState } from 'react';

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has been on screen. */
export function useSeen<T extends Element>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Runs 0 to 1 over `ms` whenever `run` changes to a new non-zero value. */
export function useProgress(run: number | string, ms: number) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (prefersStill()) {
      setP(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const v = Math.min(1, Math.max(0, (t - t0) / ms));
      setP(v);
      if (v < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, ms]);
  return p;
}
