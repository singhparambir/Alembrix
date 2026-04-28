import { useEffect, useRef } from 'react';
import neuralSteps, { WORLD_W, WORLD_H } from '../data/neuralSteps.js';

const TAU = Math.PI * 2;

/* ─── helpers ─── */
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function bezier(p0, c1, c2, p1, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
    y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
  };
}

/* ─── paths ─── */
function buildPaths(nodes) {
  const paths = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i], b = nodes[i + 1];
    const dx = b.wx - a.wx, dy = b.wy - a.wy;
    const off = Math.min(Math.abs(dx), Math.abs(dy)) * 0.55;
    paths.push({
      from: { x: a.wx, y: a.wy },
      cp1: { x: a.wx + dx * 0.35, y: a.wy + (dy > 0 ? -off : off) },
      cp2: { x: b.wx - dx * 0.25, y: b.wy + (dy > 0 ? off * 0.4 : -off * 0.4) },
      to: { x: b.wx, y: b.wy },
    });
  }
  return paths;
}

/* ─── dendrites ─── */
function buildDendrites(nodes) {
  const branches = [];
  const rng = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
  const r = rng(42);
  for (const node of nodes) {
    const count = 4 + Math.floor(r() * 5);
    for (let b = 0; b < count; b++) {
      const angle = r() * TAU;
      const len = 100 + r() * 350;
      branches.push({
        from: { x: node.wx, y: node.wy },
        to: { x: node.wx + Math.cos(angle) * len, y: node.wy + Math.sin(angle) * len },
        cp: { x: node.wx + Math.cos(angle + (r() - 0.5)) * len * 0.5, y: node.wy + Math.sin(angle + (r() - 0.5)) * len * 0.5 },
        alpha: 0.012 + r() * 0.028,
      });
    }
  }
  return branches;
}

/* ─── particles (3 depth layers) ─── */
function createParticles() {
  const layers = [
    { count: 100, depth: 0.3, rng: [0.3, 0.8], arng: [0.02, 0.06] },
    { count: 80, depth: 0.7, rng: [0.5, 1.4], arng: [0.04, 0.14] },
    { count: 50, depth: 1.3, rng: [0.8, 2.2], arng: [0.03, 0.08] },
  ];
  const all = [];
  for (const l of layers) {
    for (let i = 0; i < l.count; i++) {
      all.push({
        x: Math.random() * WORLD_W, y: Math.random() * WORLD_H,
        r: l.rng[0] + Math.random() * (l.rng[1] - l.rng[0]),
        alpha: l.arng[0] + Math.random() * (l.arng[1] - l.arng[0]),
        depth: l.depth,
        vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * TAU,
      });
    }
  }
  return all;
}

/* ─── timeline: focus→travel→focus→travel→… ─── */
// 4 nodes → 4 focus phases + 3 travel phases = 7 phases
// Focus gets more scroll weight so the user lingers there
const FOCUS_WEIGHT = 3.5;
const FIRST_FOCUS_WEIGHT = 8; // Extra long for "How It Works" hero + Strategy Call
const TRAVEL_WEIGHT = 0.8;
const NODE_COUNT = neuralSteps.length;

function buildTimeline() {
  const phases = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const isEndpoint = neuralSteps[i].isEndpoint;
    // First node gets extra weight for hero title, endpoint gets short focus
    const fw = isEndpoint ? 0.6 : (i === 0 ? FIRST_FOCUS_WEIGHT : FOCUS_WEIGHT);
    phases.push({ type: 'focus', nodeIdx: i, weight: fw });
    if (i < NODE_COUNT - 1) {
      phases.push({ type: 'travel', fromIdx: i, toIdx: i + 1, weight: TRAVEL_WEIGHT });
    }
  }
  const totalWeight = phases.reduce((s, p) => s + p.weight, 0);
  let cursor = 0;
  for (const p of phases) {
    p.start = cursor / totalWeight;
    cursor += p.weight;
    p.end = cursor / totalWeight;
  }
  return phases;
}

const PHASES = buildTimeline();

export function getPhaseInfo(progress) {
  let phase = PHASES[0];
  for (const p of PHASES) {
    if (progress >= p.start && progress <= p.end + 0.001) phase = p;
  }
  const local = clamp((progress - phase.start) / (phase.end - phase.start), 0, 1);
  return { phase, local };
}

function getCameraFromPhase(progress, nodes, paths, vw, vh) {
  const { phase, local } = getPhaseInfo(progress);

  const isFirstNode = phase.type === 'focus' && phase.nodeIdx === 0;
  const ZOOM_START = isFirstNode ? 1.5 : 0.5;
  const ZOOM_DEEP = isFirstNode ? 7 : 1.5;
  const ZOOM_TRAVEL = 1.05;

  let focusX, focusY, zoom, depthBlur;

  if (phase.type === 'focus') {
    const node = nodes[phase.nodeIdx];
    focusX = node.wx;
    focusY = node.wy;

    // Endpoint node — camera settles with node near viewport bottom
    if (node.isEndpoint) {
      const t = smoothstep(0, 0.5, local);
      zoom = lerp(ZOOM_TRAVEL, 1.2, t);
      depthBlur = lerp(0, 0.2, t);
      // Shift camera focus above the node so the node appears at the bottom of screen
      focusY = node.wy - 280 / Math.max(zoom, 0.5);
    }
    // Regular nodes — continuous submerge
    else if (local < 0.12) {
      const t = smoothstep(0, 0.12, local);
      zoom = lerp(ZOOM_TRAVEL, ZOOM_START, t);
      depthBlur = lerp(0, 0.3, t);
    } else if (local < 0.85) {
      const t = smoothstep(0.12, 0.85, local);
      zoom = lerp(ZOOM_START, ZOOM_DEEP, t);
      depthBlur = lerp(0.3, 0.7, t);
    } else {
      const t = smoothstep(0.85, 1.0, local);
      zoom = lerp(ZOOM_DEEP, ZOOM_TRAVEL, t);
      depthBlur = lerp(0.7, 0, t);
    }
  } else {
    // Travel phase
    const path = paths[phase.fromIdx];
    const t = easeInOutCubic(local);
    const pt = bezier(path.from, path.cp1, path.cp2, path.to, t);
    focusX = pt.x;
    focusY = pt.y;
    // Zoom dips slightly in the middle of travel
    const mid = Math.sin(local * Math.PI);
    zoom = ZOOM_TRAVEL - mid * 0.08;
    depthBlur = mid * 0.15;
  }

  return {
    tx: vw / 2 - focusX * zoom,
    ty: vh / 2 - focusY * zoom,
    zoom,
    focusX,
    focusY,
    depthBlur,
  };
}

/* ─── export camera getter for HowItWorks.jsx ─── */
export { getCameraFromPhase };

/* ─── component ─── */
export default function NeuralCanvas({ progress = 0 }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(progress);
  const dataRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => { progressRef.current = progress; }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const start = performance.now();

    const nodes = neuralSteps;
    const paths = buildPaths(nodes);
    const dendrites = buildDendrites(nodes);
    const particles = createParticles();
    dataRef.current = { nodes, paths, dendrites, particles };

    let vw = 0, vh = 0;

    const resize = () => {
      vw = canvas.clientWidth;
      vh = canvas.clientHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /* ── draw functions ── */

    const drawNode = (nx, ny, active, glow, isFocused, t) => {
      if (isFocused) return;

      const breathe = Math.sin(t * 1.2 + nx * 0.003) * 1.5;
      const baseR = active ? 10 : 4;
      const r = baseR + breathe * (active ? 0.4 : 0.1);

      // Simple solid core
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, TAU);
      const coreAlpha = active ? clamp(0.8 * glow + 0.15, 0, 1) : 0.12;
      ctx.fillStyle = active
        ? `rgba(232, 223, 199, ${coreAlpha})`
        : 'rgba(180, 174, 158, 0.12)';
      ctx.fill();

      // Small bright center for active nodes
      if (active && glow > 0.3) {
        ctx.beginPath();
        ctx.arc(nx, ny, r * 0.3, 0, TAU);
        ctx.fillStyle = `rgba(255, 252, 245, ${glow * 0.6})`;
        ctx.fill();
      }
    };

    const drawPath = (path, drawProg) => {
      const steps = 100;
      const drawn = Math.floor(steps * drawProg);

      // Ghost
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const pt = bezier(path.from, path.cp1, path.cp2, path.to, s / steps);
        s === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(244, 239, 228, 0.03)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (drawn < 1) return;

      // Active
      ctx.beginPath();
      for (let s = 0; s <= drawn; s++) {
        const pt = bezier(path.from, path.cp1, path.cp2, path.to, s / steps);
        s === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(232, 223, 199, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(232, 223, 199, 0.06)';
      ctx.lineWidth = 14;
      ctx.stroke();

      // Small signal dot (no glow)
      if (drawProg > 0.01 && drawProg < 0.99) {
        const head = bezier(path.from, path.cp1, path.cp2, path.to, drawProg);
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3, 0, TAU);
        ctx.fillStyle = 'rgba(232, 223, 199, 0.7)';
        ctx.fill();
      }
    };

    const drawDendrites = (list) => {
      for (const d of list) {
        ctx.beginPath();
        ctx.moveTo(d.from.x, d.from.y);
        ctx.quadraticCurveTo(d.cp.x, d.cp.y, d.to.x, d.to.y);
        ctx.strokeStyle = `rgba(180, 174, 158, ${d.alpha})`;
        ctx.lineWidth = 0.5;
        ctx.setLineDash([3, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(d.to.x, d.to.y, 1.5, 0, TAU);
        ctx.fillStyle = `rgba(180, 174, 158, ${d.alpha * 1.5})`;
        ctx.fill();
      }
    };

    const drawParticles = (list, cam, t) => {
      for (const p of list) {
        p.x += p.vx + Math.sin(t * 0.25 + p.phase) * 0.06;
        p.y += p.vy + Math.cos(t * 0.2 + p.phase) * 0.06;
        if (p.x < -50) p.x = WORLD_W + 50;
        if (p.x > WORLD_W + 50) p.x = -50;
        if (p.y < -50) p.y = WORLD_H + 50;
        if (p.y > WORLD_H + 50) p.y = -50;
        const px = p.x + (p.x - cam.focusX) * (p.depth - 1) * 0.2;
        const py = p.y + (p.y - cam.focusY) * (p.depth - 1) * 0.2;
        const pulse = 0.6 + Math.sin(t * 0.7 + p.phase) * 0.4;
        ctx.beginPath();
        ctx.arc(px, py, p.r * (0.5 + p.depth * 0.5), 0, TAU);
        ctx.fillStyle = `rgba(200, 194, 180, ${p.alpha * pulse})`;
        ctx.fill();
      }
    };

    /* ── connection draw progress — which paths are drawn based on global progress ── */
    function getPathDrawProgress(prog, pathIdx) {
      // A path is fully drawn once its travel phase is done
      // Travel phase for pathIdx is PHASES[pathIdx * 2 + 1]
      const travelPhase = PHASES[pathIdx * 2 + 1];
      if (!travelPhase) return prog > 0.5 ? 1 : 0;
      if (prog >= travelPhase.end) return 1;
      if (prog <= travelPhase.start) return 0;
      const local = (prog - travelPhase.start) / (travelPhase.end - travelPhase.start);
      return easeInOutCubic(local);
    }

    /* ── render loop ── */
    const render = (now) => {
      if (!running) return;
      if (!vw) { rafRef.current = requestAnimationFrame(render); return; }

      const t = (now - start) / 1000;
      const prog = progressRef.current;
      const { nodes: nd, paths: pa, dendrites: den, particles: pts } = dataRef.current;

      ctx.clearRect(0, 0, vw, vh);

      const cam = getCameraFromPhase(prog, nd, pa, vw, vh);
      const { phase: currentPhase } = getPhaseInfo(prog);

      ctx.save();
      ctx.translate(cam.tx, cam.ty);
      ctx.scale(cam.zoom, cam.zoom);

      // Particles
      drawParticles(pts, cam, t);

      // Dendrites
      drawDendrites(den);

      // Cross-connections
      ctx.globalAlpha = 0.018;
      for (let i = 0; i < nd.length; i++) {
        for (let j = i + 2; j < nd.length; j++) {
          ctx.beginPath();
          ctx.moveTo(nd[i].wx, nd[i].wy);
          ctx.lineTo(nd[j].wx, nd[j].wy);
          ctx.strokeStyle = 'rgba(180, 174, 158, 1)';
          ctx.lineWidth = 0.5;
          ctx.setLineDash([5, 10]);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Paths
      for (let i = 0; i < pa.length; i++) {
        drawPath(pa[i], getPathDrawProgress(prog, i));
      }

      // Nodes
      const { local: phaseLocal } = getPhaseInfo(prog);
      for (let i = 0; i < nd.length; i++) {
        const focusPhase = PHASES[i * 2];
        const active = prog >= focusPhase.start;
        const isFocused = currentPhase.type === 'focus' && currentPhase.nodeIdx === i;
        let glow = 0;
        if (i === 0 && prog < focusPhase.end) {
          glow = 1;
        } else if (active) {
          glow = clamp((prog - focusPhase.start) / (focusPhase.end - focusPhase.start) * 2, 0, 1);
        }
        if (isFocused) glow = 1;
        drawNode(nd[i].wx, nd[i].wy, active, glow, isFocused, t);
      }

      ctx.restore();

      // ── screen-space effects ──

      // Vignette
      const vig = ctx.createRadialGradient(vw / 2, vh / 2, vw * 0.2, vw / 2, vh / 2, vw * 0.72);
      vig.addColorStop(0, 'rgba(8, 9, 11, 0)');
      vig.addColorStop(1, `rgba(8, 9, 11, ${0.6 + cam.depthBlur * 0.3})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);

      // Depth-of-field darkening during focus (edges go darker, center stays clear)
      if (cam.depthBlur > 0.05) {
        const dof = ctx.createRadialGradient(vw / 2, vh / 2, vw * 0.12, vw / 2, vh / 2, vw * 0.5);
        dof.addColorStop(0, 'rgba(8, 9, 11, 0)');
        dof.addColorStop(0.5, `rgba(8, 9, 11, ${cam.depthBlur * 0.25})`);
        dof.addColorStop(1, `rgba(8, 9, 11, ${cam.depthBlur * 0.55})`);
        ctx.fillStyle = dof;
        ctx.fillRect(0, 0, vw, vh);
      }

      rafRef.current = requestAnimationFrame(render);
    };

    resize();
    rafRef.current = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas className="neural-cv" ref={canvasRef} aria-hidden="true" />;
}
