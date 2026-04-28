import { useEffect, useRef, useState } from 'react';

export default function useCounter(target, { duration = 1800, threshold = 0.4 } = {}) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const isDecimal = String(target).includes('.');
    let frame;

    const animate = (startTime) => {
      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        const v = target * eased;
        setValue(isDecimal ? Number(v.toFixed(1)) : Math.round(v));
        if (t < 1) frame = requestAnimationFrame(tick);
        else setValue(isDecimal ? Number(target.toFixed(1)) : target);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animate(performance.now());
          io.unobserve(entry.target);
        }
      },
      { threshold },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, duration, threshold]);

  return [ref, value];
}
