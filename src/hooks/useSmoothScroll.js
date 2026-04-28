import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmoothScroll, destroySmoothScroll } from '../lib/scroll.js';

export default function useSmoothScroll() {
  useEffect(() => {
    initSmoothScroll();
    ScrollTrigger.refresh();
    return () => {
      destroySmoothScroll();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);
}
