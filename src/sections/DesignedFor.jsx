import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import OrbitalCanvas from '../components/OrbitalCanvas.jsx';

const audiences = [
  { label: 'BFSI', pos: 'top-left' },
  { label: 'Operations', pos: 'top-right' },
  { label: 'Compliance', pos: 'bottom-left' },
  { label: 'Decision Teams', pos: 'bottom-right' },
];

const TITLE = 'Designed For';

export default function DesignedFor() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const lineRef = useRef(null);
  const tagsRef = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (lineRef.current) {
        const paths = lineRef.current.querySelectorAll('.df-connect-path');
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(path, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: lineRef.current,
              start: 'top 85%',
              end: 'bottom 60%',
              scrub: 0.4,
            },
          });
        });
        const dot = lineRef.current.querySelector('.df-connect-dot');
        if (dot) {
          gsap.from(dot, {
            scale: 0,
            opacity: 0,
            duration: 0.6,
            ease: 'back.out(2)',
            scrollTrigger: {
              trigger: lineRef.current,
              start: 'bottom 65%',
            },
          });
        }
      }

      if (titleRef.current) {
        const letters = titleRef.current.querySelectorAll('.df-letter');
        gsap.from(letters, {
          yPercent: 110,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.04,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
          },
        });
      }

      tagsRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          delay: 0.15 + i * 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 45%',
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="designed-for" id="designed-for" ref={sectionRef}>
      <div className="df-connector" ref={lineRef}>
        <svg
          className="df-connect-svg"
          viewBox="0 0 100 500"
          preserveAspectRatio="xMidYMin meet"
        >
          <path
            d="M50,0 L50,500"
            fill="none"
            stroke="rgba(232,223,199,0.04)"
            strokeWidth="14"
          />
          <path
            className="df-connect-path"
            d="M50,0 L50,500"
            fill="none"
            stroke="rgba(232,223,199,0.35)"
            strokeWidth="2"
          />
          <path
            className="df-connect-path"
            d="M50,0 L50,500"
            fill="none"
            stroke="rgba(232,223,199,0.7)"
            strokeWidth="0.8"
          />
          <circle
            className="df-connect-dot"
            cx="50"
            cy="496"
            r="5"
            fill="rgba(232,223,199,0.85)"
          />
        </svg>
      </div>

      <h2 className="df-title" ref={titleRef} aria-label={TITLE}>
        {TITLE.split('').map((c, i) => (
          <span
            key={i}
            className="df-letter"
            aria-hidden="true"
            style={{ '--i': i }}
          >
            {c === ' ' ? ' ' : c}
          </span>
        ))}
      </h2>

      <div className="df-orbital-wrap">
        <OrbitalCanvas />

        {audiences.map((a, i) => (
          <span
            className={`df-tag df-tag--${a.pos}`}
            key={a.label}
            ref={(el) => { tagsRef.current[i] = el; }}
          >
            <span className="df-tag-dot" />
            {a.label}
          </span>
        ))}
      </div>
    </section>
  );
}
