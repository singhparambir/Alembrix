import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function useScrollCounter(target, { trigger, start = 'top 80%' } = {}) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const counter = { v: 0 };
    const tween = gsap.to(counter, {
      v: target,
      duration: 2.2,
      ease: 'power3.out',
      paused: true,
      onUpdate: () => setValue(counter.v),
    });

    const st = ScrollTrigger.create({
      trigger: trigger || el,
      start,
      once: true,
      onEnter: () => tween.play(),
    });

    return () => {
      tween.kill();
      st.kill();
    };
  }, [target, trigger, start]);

  return [ref, value];
}
