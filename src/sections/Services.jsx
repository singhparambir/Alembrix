import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BrainCanvas from '../components/BrainCanvas.jsx';

const services = [
  {
    title: 'Website Development',
    tag: 'Enterprise + Personal',
  },
  {
    title: 'Mobile App Development',
    tag: 'iOS & Android',
  },
  {
    title: 'AI Product Development & Automation',
    tag: 'Intelligence-First',
  },
  {
    title: 'Website & Logo Design',
    tag: 'Brand Identity',
  },
  {
    title: 'CyberSafe Development',
    tag: 'Cybersecurity-First Approach',
  },
];

function animatePaths(container, trigger, start = 'top 85%', end = 'bottom 60%') {
  const paths = container.querySelectorAll('.svc-connect-path');
  paths.forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger,
        start,
        end,
        scrub: 0.4,
      },
    });
  });
}

/* Reusable traveling node along a path */
function TravelingNode({ pathId, dur = 4, delay = 0, size = 4 }) {
  return (
    <g>
      {/* Glow */}
      <circle r={size + 3} fill="rgba(232,223,199,0.15)">
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${delay}s`}>
          <mpath href={`#${pathId}`} />
        </animateMotion>
      </circle>
      {/* Core */}
      <circle r={size} fill="rgba(232,223,199,0.85)">
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${delay}s`}>
          <mpath href={`#${pathId}`} />
        </animateMotion>
      </circle>
      {/* Bright center */}
      <circle r={size * 0.4} fill="rgba(255,255,255,0.6)">
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${delay}s`}>
          <mpath href={`#${pathId}`} />
        </animateMotion>
      </circle>
    </g>
  );
}

export default function Services() {
  const sectionRef = useRef(null);
  const lineInRef = useRef(null);
  const lineRightRef = useRef(null);
  const lineOutRef = useRef(null);
  const headRef = useRef(null);
  const rowsRef = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Line IN draw
      if (lineInRef.current) {
        animatePaths(lineInRef.current, lineInRef.current);
      }

      // Line RIGHT draw
      if (lineRightRef.current) {
        animatePaths(lineRightRef.current, sectionRef.current, 'top 50%', 'top 20%');
      }

      // Line OUT draw
      if (lineOutRef.current) {
        animatePaths(lineOutRef.current, lineOutRef.current);
      }

      // Service list — hidden initially, revealed on scroll
      const listEl = sectionRef.current.querySelector('.svc-list');
      if (listEl) {
        // Title slides in from right
        const titleEl = listEl.querySelector('.svc-title');
        if (titleEl) {
          gsap.fromTo(titleEl,
            { x: 60, opacity: 0 },
            {
              x: 0, opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: listEl,
                start: 'top 70%',
              },
            }
          );
        }

        // Each row slides in from right with stagger
        rowsRef.current.forEach((el, i) => {
          if (!el) return;
          gsap.fromTo(el,
            { x: 50, opacity: 0 },
            {
              x: 0, opacity: 1,
              duration: 0.6,
              delay: 0.15 + i * 0.12,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: listEl,
                start: 'top 65%',
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="services" id="services" ref={sectionRef}>

      {/* ── Line IN: center down → curve left → down into brain ── */}
      <div className="svc-line-in" ref={lineInRef}>
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none">
          {/* Glow */}
          <path
            d="M500,0 L500,250 Q500,380 270,380 L270,600"
            fill="none" stroke="rgba(232,223,199,0.04)" strokeWidth="14"
          />
          {/* Main line */}
          <path
            id="svc-path-in"
            className="svc-connect-path"
            d="M500,0 L500,250 Q500,380 270,380 L270,600"
            fill="none" stroke="rgba(232,223,199,0.3)" strokeWidth="2"
          />
          {/* Bright core */}
          <path
            className="svc-connect-path"
            d="M500,0 L500,250 Q500,380 270,380 L270,600"
            fill="none" stroke="rgba(232,223,199,0.6)" strokeWidth="0.8"
          />
          {/* End dot */}
          <circle cx="270" cy="596" r="5" fill="rgba(232,223,199,0.7)" />

          {/* Traveling nodes */}
          <TravelingNode pathId="svc-path-in" dur={3.5} delay={0} size={4} />
          <TravelingNode pathId="svc-path-in" dur={3.5} delay={1.7} size={3} />
        </svg>
      </div>

      <div className="svc-eyebrow">
        <span className="svc-index">03 — capabilities</span>
      </div>

      <div className="svc-layout" ref={headRef}>
        {/* Left — Brain animation */}
        <div className="svc-brain-col">
          <div className="svc-brain-wrap">
            <BrainCanvas />
            <span className="svc-brain-label">Neural Architecture</span>
          </div>
        </div>

        {/* Horizontal line — Brain to Services (stops before list) */}
        <div className="svc-line-right" ref={lineRightRef}>
          <svg viewBox="0 0 500 100" preserveAspectRatio="xMinYMid meet">
            {/* Glow */}
            <path d="M0,50 L440,50" fill="none" stroke="rgba(232,223,199,0.04)" strokeWidth="14" />
            {/* Main line */}
            <path
              id="svc-path-right"
              className="svc-connect-path"
              d="M0,50 L440,50"
              fill="none" stroke="rgba(232,223,199,0.3)" strokeWidth="2"
            />
            {/* Bright core */}
            <path
              className="svc-connect-path"
              d="M0,50 L440,50"
              fill="none" stroke="rgba(232,223,199,0.6)" strokeWidth="0.8"
            />
            {/* End dot — stops before reaching services */}
            <circle cx="440" cy="50" r="5" fill="rgba(232,223,199,0.7)" />

            {/* Traveling nodes */}
            <TravelingNode pathId="svc-path-right" dur={2.5} delay={0.5} size={3.5} />
            <TravelingNode pathId="svc-path-right" dur={2.5} delay={1.8} size={2.5} />
          </svg>
        </div>

        {/* Right — Service list */}
        <div className="svc-list">
          <h2 className="svc-title">Services</h2>
          <div className="svc-rows">
            {services.map((s, i) => (
              <div
                className="svc-row"
                key={s.title}
                ref={(el) => { rowsRef.current[i] = el; }}
              >
                <span className="svc-row-title">{s.title}</span>
                <span className="svc-row-tag">{s.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Line OUT: from brain down to Works ── */}
      <div className="svc-line-out" ref={lineOutRef}>
        <svg viewBox="0 0 1000 500" preserveAspectRatio="none">
          {/* Glow */}
          <path d="M270,0 L270,500" fill="none" stroke="rgba(232,223,199,0.04)" strokeWidth="14" />
          {/* Main line */}
          <path
            id="svc-path-out"
            className="svc-connect-path"
            d="M270,0 L270,500"
            fill="none" stroke="rgba(232,223,199,0.3)" strokeWidth="2"
          />
          {/* Bright core */}
          <path
            className="svc-connect-path"
            d="M270,0 L270,500"
            fill="none" stroke="rgba(232,223,199,0.6)" strokeWidth="0.8"
          />
          {/* End dot */}
          <circle cx="270" cy="496" r="5" fill="rgba(232,223,199,0.7)" />

          {/* Traveling nodes */}
          <TravelingNode pathId="svc-path-out" dur={2.5} delay={0.3} size={4} />
          <TravelingNode pathId="svc-path-out" dur={2.5} delay={1.5} size={3} />
        </svg>
      </div>
    </section>
  );
}
