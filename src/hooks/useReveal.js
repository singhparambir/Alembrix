import { useEffect } from 'react';

export default function useReveal(selector = '.reveal', threshold = 0.15) {
  useEffect(() => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            setTimeout(() => entry.target.classList.add('done'), 1200);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -60px 0px' },
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector, threshold]);
}
