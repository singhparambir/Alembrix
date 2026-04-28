import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const PHRASES = [
  'Faster processing.',
  'Fewer manual tasks.',
  'Smarter decisions.',
];

export default function TextRotator({ className = '' }) {
  const wrapRef = useRef(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      const cols = el.querySelectorAll('.phrase-col');

      cols.forEach((col, colIndex) => {
        const words = col.querySelectorAll('.phrase-word');

        gsap.from(words, {
          yPercent: 120,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
          },
          delay: colIndex * 0.25,
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <h2 className={`phrase-row ${className}`.trim()} ref={wrapRef}>
      {PHRASES.map((phrase, i) => (
        <span
          className={`phrase-col${i === PHRASES.length - 1 ? ' phrase-accent' : ''}`}
          key={phrase}
        >
          {phrase.split(' ').map((word, wi) => (
            <span className="phrase-mask" key={wi}>
              <span className="phrase-word">{word}</span>
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}
