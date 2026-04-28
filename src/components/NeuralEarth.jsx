import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const R = 85;
const LATS = [-62, -38, -14, 14, 38, 62];
const LONS = [15, 45, 75, 105, 135, 165];

const NODES = [
  { x: -50, y: -44 }, { x: -18, y: -60 }, { x: 22, y: -54 }, { x: 55, y: -40 },
  { x: -62, y: -8 }, { x: -28, y: -12 }, { x: 10, y: -18 }, { x: 44, y: -10 }, { x: 68, y: -2 },
  { x: -55, y: 22 }, { x: -22, y: 30 }, { x: 18, y: 26 }, { x: 50, y: 20 },
  { x: -35, y: 54 }, { x: 5, y: 60 }, { x: 40, y: 50 },
];

const LINKS = [
  [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [1, 6], [2, 6], [2, 7], [3, 7], [3, 8],
  [4, 5], [5, 6], [6, 7], [7, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 11], [7, 11], [7, 12], [8, 12],
  [9, 10], [10, 11], [11, 12], [9, 13], [10, 13], [10, 14], [11, 14], [11, 15], [12, 15],
  [13, 14], [14, 15],
];

export default function NeuralEarth() {
  const rootRef = useRef(null);
  const rotorRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(rotorRef.current, {
        rotation: 1080,
        svgOrigin: '0 0',
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.4,
        },
      });
    }, rootRef);

    // Visibility: plain scroll listener. Earth is visible only between the
    // moment HowItWorks enters the viewport and the moment Works enters it,
    // so it stays hidden in Hero, Outcomes, Works, and the Footer.
    const hiw = document.getElementById('how-it-works');
    const works = document.getElementById('works');
    const root = rootRef.current;
    let ticking = false;

    const check = () => {
      ticking = false;
      if (!hiw || !root) return;
      const h = window.innerHeight;
      const hiwTop = hiw.getBoundingClientRect().top;
      // Earlier hide: works has to still be well below the centerline to keep showing
      const worksTop = works
        ? works.getBoundingClientRect().top
        : Infinity;

      const pastHiw = hiwTop < h * 0.85;
      const worksApproaching = worksTop < h * 0.55;

      if (pastHiw && !worksApproaching) root.classList.add('is-visible');
      else root.classList.remove('is-visible');
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(check);
        ticking = true;
      }
    };

    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', check);

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', check);
    };
  }, []);

  return (
    <div className="neural-earth" ref={rootRef} aria-hidden="true">
      <svg
        className="neural-earth-svg"
        viewBox="-100 -100 200 200"
        preserveAspectRatio="xMidYMid meet"
      >
        <g className="neural-earth-rotor" ref={rotorRef}>
          <circle cx="0" cy="0" r={R} className="neural-earth-outline" />

          {LATS.map((lat, i) => {
            const rad = (lat * Math.PI) / 180;
            const y = R * Math.sin(rad);
            const rx = R * Math.cos(rad);
            return (
              <ellipse
                key={`lat-${i}`}
                cx="0"
                cy={y}
                rx={rx}
                ry={Math.max(rx * 0.14, 0.8)}
                className="neural-earth-wire"
              />
            );
          })}

          {LONS.map((lon, i) => {
            const rad = (lon * Math.PI) / 180;
            const rx = Math.abs(R * Math.cos(rad));
            if (rx < 2) {
              return (
                <line
                  key={`lon-${i}`}
                  x1="0"
                  y1={-R}
                  x2="0"
                  y2={R}
                  className="neural-earth-wire"
                />
              );
            }
            return (
              <ellipse
                key={`lon-${i}`}
                cx="0"
                cy="0"
                rx={rx}
                ry={R}
                className="neural-earth-wire"
              />
            );
          })}

          {LINKS.map(([a, b], i) => (
            <line
              key={`link-${i}`}
              x1={NODES[a].x}
              y1={NODES[a].y}
              x2={NODES[b].x}
              y2={NODES[b].y}
              className="neural-earth-link"
            />
          ))}

          {NODES.map((n, i) => (
            <circle
              key={`node-${i}`}
              cx={n.x}
              cy={n.y}
              r="2.3"
              className="neural-earth-node"
              style={{ animationDelay: `${((i * 0.14) % 2).toFixed(2)}s` }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
