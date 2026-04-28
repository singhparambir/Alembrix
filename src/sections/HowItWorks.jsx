import { useLayoutEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import neuralSteps from '../data/neuralSteps.js';
import AiToolEmblem from '../components/AiToolEmblem.jsx';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   OLD HOW IT WORKS — zoom / pin / neural-canvas version
   Commented out per request. Kept here for easy restore.
   ============================================================
import { useLayoutEffect, useRef, useState, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import NeuralCanvas, { getCameraFromPhase, getPhaseInfo } from '../components/NeuralCanvas.jsx';
import neuralSteps from '../data/neuralSteps.js';

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export default function HowItWorks() {
  const pinRef = useRef(null);
  const stickyRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [dims, setDims] = useState({ w: 1200, h: 800 });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => setProgress(self.progress),
      });
    }, pinRef);

    const onResize = () => {
      if (stickyRef.current) {
        setDims({ w: stickyRef.current.clientWidth, h: stickyRef.current.clientHeight });
      }
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => { ctx.revert(); window.removeEventListener('resize', onResize); };
  }, []);

  const paths = useMemo(() => {
    const result = [];
    for (let i = 0; i < neuralSteps.length - 1; i++) {
      const a = neuralSteps[i], b = neuralSteps[i + 1];
      const dx = b.wx - a.wx, dy = b.wy - a.wy;
      const off = Math.min(Math.abs(dx), Math.abs(dy)) * 0.55;
      result.push({
        from: { x: a.wx, y: a.wy },
        cp1: { x: a.wx + dx * 0.35, y: a.wy + (dy > 0 ? -off : off) },
        cp2: { x: b.wx - dx * 0.25, y: b.wy + (dy > 0 ? off * 0.4 : -off * 0.4) },
        to: { x: b.wx, y: b.wy },
      });
    }
    return result;
  }, []);

  const { phase: currentPhase, local: phaseLocal } = useMemo(
    () => getPhaseInfo(progress),
    [progress],
  );

  return (
    <section className="hiw" id="how-it-works" ref={pinRef}>
      <div className="hiw-sticky" ref={stickyRef}>
        <div className="hiw-canvas-wrap">
          <NeuralCanvas progress={progress} />
        </div>
        <div className="hiw-eyebrow">
          <span className="hiw-index">02 — process</span>
          <span className="hiw-kicker">How it works</span>
        </div>
        {(() => {
          const isFirstFocus = currentPhase.type === 'focus' && currentPhase.nodeIdx === 0;
          const heroLocal = isFirstFocus ? phaseLocal : 1;
          const heroVisible = heroLocal < 0.5;
          const heroScale = 1 + heroLocal * 30;
          const heroFade = heroLocal < 0.35 ? 1 : heroLocal < 0.5 ? 1 - (heroLocal - 0.35) / 0.15 : 0;
          return (
            <div
              className="hiw-hero-title"
              style={{
                opacity: heroFade,
                transform: `translate(-50%, -50%) scale(${heroScale})`,
                pointerEvents: heroVisible ? 'auto' : 'none',
              }}
            >
              How It Works
            </div>
          );
        })()}
        {neuralSteps.map((step, i) => {
          if (step.isEndpoint) return null;
          const isFocused = currentPhase.type === 'focus' && currentPhase.nodeIdx === i;
          let cardOpacity = 0;
          let cardY = 200;
          let cardScale = 0.15;
          const canShow = i === 0 ? phaseLocal > 0.55 : true;
          const pl = i === 0 && isFocused ? (phaseLocal - 0.55) / 0.45 : phaseLocal;
          if (isFocused && canShow) {
            if (pl < 0.08) {
              const t = smoothstep(0, 0.08, pl);
              cardOpacity = t;
              cardY = 200 * (1 - t);
              cardScale = 0.15 + 0.15 * t;
            } else if (pl < 0.35) {
              const t = smoothstep(0.08, 0.35, pl);
              cardOpacity = 1;
              cardY = 0;
              cardScale = 0.3 + t * 0.7;
            } else if (pl < 0.55) {
              const t = smoothstep(0.35, 0.55, pl);
              cardOpacity = 1 - t;
              cardY = -60 * t;
              cardScale = 1.0 + t * 0.6;
            }
          }
          return (
            <div className="hiw-step-layer" key={step.id}>
              <div
                className="hiw-reveal"
                style={{
                  opacity: cardOpacity,
                  transform: `translate(-50%, -50%) translateY(${cardY}px) scale(${cardScale})`,
                  pointerEvents: cardOpacity > 0.3 ? 'auto' : 'none',
                }}
              >
                <span className="hiw-reveal-label">{step.label}</span>
                <h3 className="hiw-reveal-title">{step.title}</h3>
                <div className="hiw-reveal-rule" />
                <p className="hiw-reveal-desc">{step.desc}</p>
              </div>
            </div>
          );
        })}
        <div className="hiw-dots">
          {neuralSteps.map((step, i) => {
            if (step.isEndpoint) return null;
            const isFocused = currentPhase.type === 'focus' && currentPhase.nodeIdx === i;
            const isPast = currentPhase.type === 'focus'
              ? currentPhase.nodeIdx > i
              : (currentPhase.fromIdx !== undefined && currentPhase.fromIdx >= i);
            return (
              <span
                className={`hiw-dot${isFocused ? ' is-focused' : ''}${isPast ? ' is-past' : ''}`}
                key={step.id}
              />
            );
          })}
        </div>
        <div className="hiw-progress">
          <span className="hiw-prog-label">Signal</span>
          <div className="hiw-prog-bar">
            <span className="hiw-prog-fill" style={{ transform: `scaleX(${progress})` }} />
          </div>
          <span className="hiw-prog-pct">{Math.round(progress * 100)}%</span>
        </div>
      </div>
    </section>
  );
}
   ============================================================ */

/* ============================================================
   NEW HOW IT WORKS — cards fall downward; neural flow lines
   link each card to the next, signalling the flow of work.
   Same content as before (pulled from neuralSteps data).
   ============================================================ */
export default function HowItWorks() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const flowRef = useRef(null);
  const cardRefs = useRef([]);
  const [paths, setPaths] = useState([]);

  const steps = neuralSteps.filter((s) => !s.isEndpoint);

  const setCardRef = (el, i) => {
    cardRefs.current[i] = el;
  };

  const updatePaths = useCallback(() => {
    if (!flowRef.current) return;
    const next = [];
    for (let i = 0; i < cardRefs.current.length - 1; i++) {
      const a = cardRefs.current[i];
      const b = cardRefs.current[i + 1];
      if (!a || !b) continue;
      // offsetLeft/offsetTop ignore GSAP transforms — always reflects the
      // card's resting layout position, which is what we want for the path.
      let ax = 0, ay = 0, node = a;
      while (node && node !== flowRef.current) {
        ax += node.offsetLeft;
        ay += node.offsetTop;
        node = node.offsetParent;
      }
      let bx = 0, by = 0; node = b;
      while (node && node !== flowRef.current) {
        bx += node.offsetLeft;
        by += node.offsetTop;
        node = node.offsetParent;
      }
      const x1 = ax + a.offsetWidth / 2;
      const y1 = ay + a.offsetHeight;
      const x2 = bx + b.offsetWidth / 2;
      const y2 = by;
      const dy = y2 - y1;
      next.push(
        `M ${x1} ${y1} C ${x1} ${y1 + dy * 0.55}, ${x2} ${y2 - dy * 0.55}, ${x2} ${y2}`,
      );
    }
    setPaths(next);
  }, []);

  useLayoutEffect(() => {
    updatePaths();
    window.addEventListener('resize', updatePaths);

    const ctx = gsap.context(() => {
      const header = headerRef.current;
      const titleRow = header?.querySelector('.hiw-v2-title-row');
      const eyebrow = header?.querySelector('.hiw-v2-index');
      const sub = header?.querySelector('.hiw-v2-sub');
      const terminal = header?.querySelector('.hiw-v2-terminal');
      const frame = header?.querySelector('.hiw-v2-term-frame');
      const bar = header?.querySelector('.hiw-v2-term-bar');
      const dots = header?.querySelectorAll('.hiw-v2-term-dot');
      const chevron = header?.querySelector('.hiw-v2-term-chevron');
      const cursor = header?.querySelector('.hiw-v2-term-cursor');
      const letters = header?.querySelectorAll('.hiw-v2-letter');

      // Pre-hide: terminal sub-parts (dash-offset for strokes, zero for pops)
      [frame, bar, chevron].forEach((el) => {
        if (!el) return;
        const len = el.getTotalLength ? el.getTotalLength() : 300;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });
      if (dots) gsap.set(dots, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      if (cursor) gsap.set(cursor, { opacity: 0 });
      if (letters) gsap.set(letters, { yPercent: 110, opacity: 0 });

      // Master timeline — header only (cards have their own scroll triggers)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 90%',
          once: true,
        },
      });

      if (eyebrow) {
        tl.from(eyebrow, { y: 20, opacity: 0, duration: 0.3, ease: 'power2.out' });
      }

      // Title row flies in from left; terminal spins during the flight
      if (titleRow) {
        tl.from(
          titleRow,
          {
            x: () => -(window.innerWidth + titleRow.offsetWidth),
            duration: 0.9,
            ease: 'power3.out',
          },
          '<',
        );
      }
      if (terminal) {
        tl.from(
          terminal,
          {
            rotation: -360,
            scale: 0.4,
            transformOrigin: '50% 50%',
            duration: 0.9,
            ease: 'power3.out',
          },
          '<',
        );
      }

      // Terminal unfolds — compressed into ~0.6s total
      if (frame) {
        tl.to(frame, { strokeDashoffset: 0, duration: 0.28, ease: 'power2.inOut' }, '-=0.15');
      }
      if (bar) {
        tl.to(bar, { strokeDashoffset: 0, duration: 0.14, ease: 'power2.out' }, '-=0.12');
      }
      if (dots && dots.length) {
        tl.to(
          dots,
          {
            scale: 1,
            opacity: 1,
            duration: 0.2,
            stagger: 0.035,
            ease: 'back.out(2.5)',
          },
          '-=0.1',
        );
      }
      if (chevron) {
        tl.to(chevron, { strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' }, '-=0.08');
      }
      if (cursor) {
        tl.to(cursor, { opacity: 1, duration: 0.1 }, '-=0.05');
      }

      if (letters && letters.length) {
        tl.to(
          letters,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.28,
            stagger: 0.022,
            ease: 'power3.out',
          },
          '-=0.25',
        );
      }

      if (sub) {
        tl.from(sub, { y: 20, opacity: 0, duration: 0.35, ease: 'power2.out' }, '-=0.2');
      }

      // Cards: smooth blur-fade drop on scroll down, reverse on scroll up.
      // toggleActions: 'play none none reverse' — the same tween runs
      // forward on enter and backward on leaveBack, so nothing ever snaps.
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(
          el,
          {
            y: -100,
            opacity: 0,
            rotate: i % 2 === 0 ? -2 : 2,
            filter: 'blur(8px)',
          },
          {
            y: 0,
            opacity: 1,
            rotate: 0,
            filter: 'blur(0px)',
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => {
      ctx.revert();
      window.removeEventListener('resize', updatePaths);
    };
  }, [updatePaths]);

  return (
    <section className="hiw-v2" id="how-it-works" ref={sectionRef}>
      <AiToolEmblem className="hiw-v2-emblem" />
      <div className="hiw-v2-header" ref={headerRef}>
        <span className="hiw-v2-index">02 — process</span>
        <div className="hiw-v2-title-row">
          <svg
            className="hiw-v2-terminal"
            viewBox="0 0 80 60"
            fill="none"
            aria-hidden="true"
          >
            <rect
              className="hiw-v2-term-frame"
              x="2"
              y="2"
              width="76"
              height="56"
              rx="7"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <line
              className="hiw-v2-term-bar"
              x1="2"
              y1="14"
              x2="78"
              y2="14"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle className="hiw-v2-term-dot" cx="9" cy="8" r="1.8" fill="currentColor" />
            <circle className="hiw-v2-term-dot" cx="17" cy="8" r="1.8" fill="currentColor" />
            <circle className="hiw-v2-term-dot" cx="25" cy="8" r="1.8" fill="currentColor" />
            <polyline
              className="hiw-v2-term-chevron"
              points="12,26 22,36 12,46"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              className="hiw-v2-term-cursor hiw-v2-cursor"
              x="28"
              y="44"
              width="16"
              height="3"
              fill="currentColor"
            />
          </svg>
          <h2 className="hiw-v2-title" aria-label="How It Works">
            {Array.from('How It Works').map((c, i) => (
              <span key={i} className="hiw-v2-letter" aria-hidden="true">
                {c === ' ' ? ' ' : c}
              </span>
            ))}
          </h2>
        </div>
        <p className="hiw-v2-sub">
          A four-stage flow — strategy to production — with intelligence linking every step.
        </p>
      </div>

      <div className="hiw-v2-flow" ref={flowRef}>
        <svg className="hiw-v2-svg" aria-hidden="true">
          {paths.map((d, i) => (
            <g key={i}>
              <path d={d} className="hiw-v2-path-base" />
              <path d={d} className="hiw-v2-path-flow" />
            </g>
          ))}
        </svg>

        <div className="hiw-v2-col hiw-v2-col-left">
          {steps.map((step, i) =>
            i % 2 === 0 ? (
              <article
                key={step.id}
                ref={(el) => setCardRef(el, i)}
                className="hiw-v2-card"
              >
                <div className="hiw-v2-card-top">
                  <div className="hiw-v2-card-dots" aria-hidden="true">
                    {Array.from({ length: 24 }).map((_, j) => (
                      <span
                        key={j}
                        style={{ animationDelay: `${((j * 0.11) % 1.8).toFixed(2)}s` }}
                      />
                    ))}
                  </div>
                  <span className="hiw-v2-card-badge">{step.label}</span>
                </div>
                <h3 className="hiw-v2-card-title">{step.title}</h3>
                <div className="hiw-v2-card-rule" />
                <p className="hiw-v2-card-desc">{step.desc}</p>
              </article>
            ) : null,
          )}
        </div>

        <div className="hiw-v2-col hiw-v2-col-right">
          {steps.map((step, i) =>
            i % 2 === 1 ? (
              <article
                key={step.id}
                ref={(el) => setCardRef(el, i)}
                className="hiw-v2-card"
              >
                <div className="hiw-v2-card-top">
                  <div className="hiw-v2-card-dots" aria-hidden="true">
                    {Array.from({ length: 24 }).map((_, j) => (
                      <span
                        key={j}
                        style={{ animationDelay: `${((j * 0.11) % 1.8).toFixed(2)}s` }}
                      />
                    ))}
                  </div>
                  <span className="hiw-v2-card-badge">{step.label}</span>
                </div>
                <h3 className="hiw-v2-card-title">{step.title}</h3>
                <div className="hiw-v2-card-rule" />
                <p className="hiw-v2-card-desc">{step.desc}</p>
              </article>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}
