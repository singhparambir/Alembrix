import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const NETWORK_SERVICES = [
  { id: 'web',    n: 1, title: 'Website Development' },
  { id: 'mobile', n: 2, title: 'Mobile App Development' },
  { id: 'ai',     n: 3, title: 'AI Product & Automation' },
  { id: 'design', n: 4, title: 'Website & Logo Design' },
  { id: 'sec',    n: 5, title: 'CyberSafe Development' },
];

/* ── Orb geometry (everything in viewBox units) ────────────────────── */
const ORB_VIEW = 320;
const ORB_C = ORB_VIEW / 2;
const ORB_R = 145;

/* Deterministic seeded RNG so the brain layout is stable across renders */
function makeRng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Build two hemispheres + a central core to suggest brain anatomy */
function buildOrbNodes() {
  const r = makeRng(7);
  const nodes = [];
  const place = (cx, cy, count, angleSeed, ellipseScale) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + angleSeed + (r() - 0.5) * 0.5;
      const dist = 26 + r() * 50;
      nodes.push({
        x: cx + Math.cos(a) * dist * ellipseScale,
        y: cy + Math.sin(a) * dist,
      });
    }
  };
  place(135, 162, 7, 0, 0.85);   // left hemisphere
  place(185, 162, 7, 0.4, 0.85); // right hemisphere
  // Core / corpus callosum bridge
  nodes.push({ x: ORB_C, y: ORB_C });
  nodes.push({ x: ORB_C - 8, y: ORB_C + 4 });
  nodes.push({ x: ORB_C + 8, y: ORB_C - 4 });

  // Pull stragglers back inside the orb's drawable area
  const maxR = ORB_R - 16;
  return nodes.map((n) => {
    const dx = n.x - ORB_C;
    const dy = n.y - ORB_C;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      const k = maxR / d;
      return { x: ORB_C + dx * k, y: ORB_C + dy * k };
    }
    return n;
  });
}

/* Each node connects to its k nearest neighbors → organic graph */
function buildOrbEdges(nodes, k = 2) {
  const edges = [];
  const seen = new Set();
  for (let i = 0; i < nodes.length; i++) {
    const dists = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      dists.push({ j, d: Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) });
    }
    dists.sort((a, b) => a.d - b.d);
    for (let m = 0; m < k && m < dists.length; m++) {
      const j = dists[m].j;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ a: Math.min(i, j), b: Math.max(i, j) });
      }
    }
  }
  return edges;
}

const ORB_NODES = buildOrbNodes();
const ORB_EDGES = buildOrbEdges(ORB_NODES, 2);

/* Pick a few edges to send signal pulses along, with varied speeds/starts */
const ORB_SIGNALS = (() => {
  const r = makeRng(101);
  const sigs = [];
  for (let i = 0; i < 8; i++) {
    const e = ORB_EDGES[Math.floor(r() * ORB_EDGES.length)];
    if (!e) continue;
    sigs.push({
      a: ORB_NODES[e.a],
      b: ORB_NODES[e.b],
      dur: (1.4 + r() * 1.4).toFixed(2),
      begin: (r() * 2.2).toFixed(2),
    });
  }
  return sigs;
})();

export default function ServicesNetwork() {
  const sectionRef = useRef(null);
  const layoutRef = useRef(null);
  const hubRef = useRef(null);
  const orbRef = useRef(null);
  const nodeRefs = useRef([]);
  const [paths, setPaths] = useState([]);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [hovered, setHovered] = useState(-1);

  const setNodeRef = (el, i) => {
    nodeRefs.current[i] = el;
  };

  const computePaths = useCallback(() => {
    if (!layoutRef.current || !orbRef.current) return;

    const getOffset = (el) => {
      let x = 0;
      let y = 0;
      let node = el;
      while (node && node !== layoutRef.current) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent;
      }
      return { x, y };
    };

    const orbEl = orbRef.current;
    const orbOff = getOffset(orbEl);
    const orbW = orbEl.offsetWidth;
    const orbH = orbEl.offsetHeight;
    const ox = orbOff.x + orbW / 2;
    const oy = orbOff.y + orbH / 2;
    const orbRadius = Math.min(orbW, orbH) / 2;

    const next = nodeRefs.current.map((node) => {
      if (!node) return null;
      const off = getOffset(node);
      const nx = off.x + node.offsetWidth / 2;
      const ny = off.y + node.offsetHeight / 2;
      const dx = ox - nx;
      const dy = oy - ny;
      const d = Math.hypot(dx, dy) || 1;
      // Lines terminate exactly on the orb's circular edge
      const x2 = ox - (dx / d) * orbRadius;
      const y2 = oy - (dy / d) * orbRadius;
      return { x1: nx, y1: ny, x2, y2 };
    });

    setPaths(next);
    setDims({ w: layoutRef.current.offsetWidth, h: layoutRef.current.offsetHeight });
  }, []);

  useLayoutEffect(() => {
    computePaths();
    const onResize = () => computePaths();
    window.addEventListener('resize', onResize);
    const rafId = requestAnimationFrame(computePaths);
    const t = setTimeout(computePaths, 400);

    const ctx = gsap.context(() => {
      gsap.from('.svn-caption', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.svn-caption',
          start: 'top 90%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from('.svn-item', {
        opacity: 0,
        x: 40,
        filter: 'blur(6px)',
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: '.svn-layout',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
        onComplete: computePaths,
      });

      gsap.from('.svn-hub', {
        scale: 0,
        opacity: 0,
        duration: 1.0,
        ease: 'back.out(1.6)',
        delay: 0.4,
        transformOrigin: '50% 50%',
        scrollTrigger: {
          trigger: '.svn-layout',
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
      clearTimeout(t);
    };
  }, [computePaths]);

  return (
    <section className="svn" id="services-network" ref={sectionRef}>
      <div className="svn-layout" ref={layoutRef}>
        {/* LEFT — orb hub with brain inside */}
        <div className="svn-hub-col">
          <div className="svn-hub" ref={hubRef}>
            <div className="svn-hub-orb-halo" />
            <div className="svn-hub-orb" ref={orbRef}>
              <div className="svn-hub-orb-glass" />
              <div className="svn-hub-orb-scan" />
              <svg
                className="svn-hub-orb-net"
                viewBox={`0 0 ${ORB_VIEW} ${ORB_VIEW}`}
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                {/* Brain hemispheres + corpus callosum (faint backdrop) */}
                <g className="svn-hub-orb-brain">
                  <ellipse cx="135" cy="170" rx="58" ry="68" />
                  <ellipse cx="185" cy="170" rx="58" ry="68" />
                  <line x1="160" y1="105" x2="160" y2="235" />
                </g>

                {/* Counter-rotating outer ring of pinpricks */}
                <g className="svn-hub-orb-ring-stars">
                  {Array.from({ length: 18 }).map((_, i) => {
                    const a = (i / 18) * Math.PI * 2;
                    return (
                      <circle
                        key={i}
                        cx={ORB_C + Math.cos(a) * (ORB_R - 6)}
                        cy={ORB_C + Math.sin(a) * (ORB_R - 6)}
                        r={1}
                      />
                    );
                  })}
                </g>

                {/* Slow-rotating neural network */}
                <g className="svn-hub-orb-rotor">
                  <g className="svn-hub-orb-edges">
                    {ORB_EDGES.map((e, i) => {
                      const a = ORB_NODES[e.a];
                      const b = ORB_NODES[e.b];
                      const mx = (a.x + b.x) / 2;
                      const my = (a.y + b.y) / 2;
                      const cx = mx + (ORB_C - mx) * 0.18;
                      const cy = my + (ORB_C - my) * 0.18;
                      return (
                        <path
                          key={i}
                          d={`M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`}
                          className="svn-hub-orb-edge"
                        />
                      );
                    })}
                  </g>
                  <g className="svn-hub-orb-nodes">
                    {ORB_NODES.map((n, i) => {
                      const isCore = i >= ORB_NODES.length - 3;
                      return (
                        <circle
                          key={i}
                          cx={n.x}
                          cy={n.y}
                          r={isCore ? 4.2 : 2.8}
                          className={`svn-hub-orb-node${isCore ? ' svn-hub-orb-node--core' : ''} svn-hub-orb-node--d${(i % 5) + 1}`}
                        />
                      );
                    })}
                  </g>
                  <g className="svn-hub-orb-signals">
                    {ORB_SIGNALS.map((s, i) => (
                      <circle key={i} r="2.4" className="svn-hub-orb-signal">
                        <animateMotion
                          dur={`${s.dur}s`}
                          begin={`${s.begin}s`}
                          repeatCount="indefinite"
                          path={`M${s.a.x.toFixed(1)},${s.a.y.toFixed(1)} L${s.b.x.toFixed(1)},${s.b.y.toFixed(1)}`}
                        />
                      </circle>
                    ))}
                  </g>
                </g>
              </svg>
            </div>
            <span className="svn-hub-label">Services</span>
          </div>
        </div>

        {/* RIGHT — service list with pointer nodes on the LEFT of each row */}
        <ol className="svn-list">
          {NETWORK_SERVICES.map((s, i) => (
            <li
              key={s.id}
              className={`svn-item${hovered === i ? ' is-hovered' : ''}`}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(-1)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(-1)}
              tabIndex={0}
            >
              <span
                className="svn-item-node"
                ref={(el) => setNodeRef(el, i)}
              />
              <span className="svn-item-num">0{s.n}</span>
              <span className="svn-item-title">{s.title}</span>
              <span className="svn-item-sub">
                a<span className="svn-item-sub-n">{s.n}</span>
              </span>
            </li>
          ))}
        </ol>

        {/* Overlay SVG spanning the whole layout with connector lines */}
        {dims.w > 0 && (
          <svg
            className="svn-overlay"
            width={dims.w}
            height={dims.h}
            viewBox={`0 0 ${dims.w} ${dims.h}`}
            aria-hidden="true"
          >
            {paths.map((p, i) => {
              if (!p) return null;
              const isActive = hovered === i;
              return (
                <g
                  key={NETWORK_SERVICES[i].id}
                  className={`svn-path-group${isActive ? ' is-active' : ''}`}
                >
                  <line
                    x1={p.x1}
                    y1={p.y1}
                    x2={p.x2}
                    y2={p.y2}
                    className="svn-path-glow"
                  />
                  <line
                    x1={p.x1}
                    y1={p.y1}
                    x2={p.x2}
                    y2={p.y2}
                    className="svn-path"
                  />
                  {isActive && (
                    <circle r="4" className="svn-signal">
                      <animateMotion
                        dur="0.8s"
                        repeatCount="indefinite"
                        path={`M ${p.x1} ${p.y1} L ${p.x2} ${p.y2}`}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <p className="svn-caption">
        Organize every capability into one cohesive delivery layer —
        one hub, five specialisms, zero handoff friction.
      </p>
    </section>
  );
}
