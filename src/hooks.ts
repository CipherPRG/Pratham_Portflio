import { useEffect, useState } from 'react';

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The id of the section currently crossing the middle of the screen. */
export function useCurrent(ids: string[]) {
  const [current, setCurrent] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return current;
}
