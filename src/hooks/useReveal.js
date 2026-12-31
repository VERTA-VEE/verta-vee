import { useEffect } from 'react';

// Fades sections in as they scroll into view. Without JavaScript, or when the visitor prefers
// reduced motion, nothing is hidden: everything simply shows.
export function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    root.classList.add('reveal-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => { io.disconnect(); root.classList.remove('reveal-on'); };
  }, [rootRef]);
}
