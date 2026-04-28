import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;

/* ── Realistic brain side-view silhouette using cubic bezier points ── */
function brainOutlinePoints() {
  // Hand-crafted brain silhouette — side view (lateral)
  // Coordinate space: roughly 400×400, centered around (200, 200)
  return [
    // Brain stem (bottom)
    { x: 230, y: 350 },
    { x: 220, y: 340 },
    { x: 210, y: 320 },
    // Cerebellum (back-bottom)
    { x: 195, y: 310 },
    { x: 160, y: 315 },
    { x: 130, y: 305 },
    { x: 110, y: 290 },
    // Occipital lobe (back)
    { x: 80, y: 270 },
    { x: 65, y: 240 },
    { x: 60, y: 210 },
    { x: 65, y: 180 },
    // Parietal lobe (top-back)
    { x: 75, y: 155 },
    { x: 90, y: 130 },
    { x: 110, y: 110 },
    { x: 135, y: 95 },
    // Top of brain
    { x: 160, y: 85 },
    { x: 190, y: 78 },
    { x: 220, y: 76 },
    { x: 250, y: 80 },
    // Frontal lobe (top-front)
    { x: 275, y: 88 },
    { x: 300, y: 100 },
    { x: 318, y: 118 },
    { x: 330, y: 140 },
    // Frontal lobe (front)
    { x: 338, y: 165 },
    { x: 340, y: 190 },
    { x: 335, y: 215 },
    // Temporal lobe (front-bottom)
    { x: 325, y: 240 },
    { x: 310, y: 260 },
    { x: 290, y: 278 },
    { x: 270, y: 290 },
    // Under temporal, toward stem
    { x: 255, y: 305 },
    { x: 245, y: 325 },
    { x: 238, y: 345 },
  ];
}

/* ── Internal brain folds (sulci) for realism ── */
function brainFolds() {
  return [
    // Central sulcus (Rolandic fissure) — major dividing line
    [{ x: 200, y: 82 }, { x: 195, y: 110 }, { x: 185, y: 150 }, { x: 190, y: 190 }, { x: 200, y: 220 }],
    // Lateral sulcus (Sylvian fissure)
    [{ x: 170, y: 210 }, { x: 210, y: 200 }, { x: 250, y: 195 }, { x: 290, y: 200 }, { x: 315, y: 220 }],
    // Superior frontal sulcus
    [{ x: 240, y: 95 }, { x: 270, y: 115 }, { x: 300, y: 140 }, { x: 320, y: 170 }],
    // Precentral sulcus
    [{ x: 225, y: 90 }, { x: 220, y: 120 }, { x: 218, y: 155 }, { x: 225, y: 185 }],
    // Postcentral sulcus
    [{ x: 170, y: 92 }, { x: 162, y: 120 }, { x: 155, y: 155 }, { x: 160, y: 185 }],
    // Parieto-occipital sulcus
    [{ x: 120, y: 110 }, { x: 105, y: 145 }, { x: 95, y: 180 }, { x: 90, y: 210 }],
    // Inferior frontal fold
    [{ x: 260, y: 170 }, { x: 290, y: 175 }, { x: 315, y: 190 }, { x: 330, y: 210 }],
    // Temporal fold
    [{ x: 150, y: 260 }, { x: 190, y: 268 }, { x: 230, y: 270 }, { x: 265, y: 275 }],
    // Small cerebellar folds
    [{ x: 120, y: 295 }, { x: 145, y: 300 }, { x: 170, y: 298 }],
    [{ x: 110, y: 285 }, { x: 135, y: 292 }, { x: 160, y: 290 }],
  ];
}

/* ── Check if point is inside brain shape (ray casting) ── */
function isInsideBrain(x, y, outline) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const xi = outline[i].x, yi = outline[i].y;
    const xj = outline[j].x, yj = outline[j].y;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/* ── Build nodes scattered inside the brain shape ── */
function buildBrainNodes(outline, seed) {
  const nodes = [];
  const rng = (s) => { let v = s; return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; };
  const r = rng(seed);

  let attempts = 0;
  while (nodes.length < 55 && attempts < 800) {
    attempts++;
    const x = 50 + r() * 300;
    const y = 70 + r() * 290;
    if (!isInsideBrain(x, y, outline)) continue;

    // Ensure minimum distance from existing nodes
    let tooClose = false;
    for (const n of nodes) {
      const dd = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (dd < 600) { tooClose = true; break; }
    }
    if (tooClose) continue;

    const sizeRoll = r();
    let radius;
    if (sizeRoll > 0.88) radius = 6 + r() * 4;
    else if (sizeRoll > 0.4) radius = 3 + r() * 3;
    else radius = 1.5 + r() * 2;

    nodes.push({
      x, y,
      r: radius,
      phase: r() * TAU,
      baseAlpha: 0.8 + r() * 0.2,
    });
  }

  return nodes;
}

/* ── Build edges connecting nearby nodes ── */
function buildEdges(nodes, seed) {
  const edges = [];
  const rng = (s) => { let v = s; return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; };
  const r = rng(seed);
  const added = new Set();

  for (let i = 0; i < nodes.length; i++) {
    const dists = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const dx = nodes[j].x - nodes[i].x;
      const dy = nodes[j].y - nodes[i].y;
      dists.push({ j, d: Math.sqrt(dx * dx + dy * dy) });
    }
    dists.sort((a, b) => a.d - b.d);
    const count = 2 + Math.floor(r() * 2);
    for (let k = 0; k < count && k < dists.length; k++) {
      if (dists[k].d > 100) continue;
      const key = Math.min(i, dists[k].j) + '-' + Math.max(i, dists[k].j);
      if (added.has(key)) continue;
      added.add(key);
      edges.push({ a: i, b: dists[k].j });
    }
  }
  return edges;
}

/* ── Draw a smooth curve through points ── */
function drawSmoothCurve(ctx, points, closed = false) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
    return;
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? (closed ? points.length - 1 : 0) : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : (closed ? (i + 2) % points.length : i + 1)];

    const tension = 0.3;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
  }

  if (closed) ctx.closePath();
}

/* ── Colour palette ── */
const BONE = { r: 244, g: 239, b: 228 };
const GOLD = { r: 232, g: 223, b: 199 };

function rgba(c, a) { return `rgba(${c.r},${c.g},${c.b},${a})`; }

export default function BrainCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const start = performance.now();

    const outline = brainOutlinePoints();
    const folds = brainFolds();
    const nodes = buildBrainNodes(outline, 77);
    const edges = buildEdges(nodes, 123);

    let w = 0, h = 0;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Signal pulses
    const pulses = [];
    let lastPulse = 0;

    const render = (now) => {
      if (!running) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const scale = Math.min(w, h) / 440;
      const ox = (w - 400 * scale) / 2;
      const oy = (h - 420 * scale) / 2;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      // Gentle node drift
      for (const n of nodes) {
        n.x += Math.sin(t * 0.2 + n.phase) * 0.015;
        n.y += Math.cos(t * 0.15 + n.phase) * 0.015;
      }

      /* ── Brain outline (smooth closed path) ── */
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Outer glow
      drawSmoothCurve(ctx, outline, true);
      ctx.strokeStyle = rgba(GOLD, 0.08);
      ctx.lineWidth = 8;
      ctx.stroke();

      // Main outline
      drawSmoothCurve(ctx, outline, true);
      ctx.strokeStyle = rgba(GOLD, 0.35);
      ctx.lineWidth = 2;
      ctx.stroke();

      /* ── Internal folds (sulci) — gives the wrinkled brain look ── */
      for (let fi = 0; fi < folds.length; fi++) {
        const fold = folds[fi];
        const foldAlpha = 0.12 + Math.sin(t * 0.3 + fi * 1.2) * 0.04;
        drawSmoothCurve(ctx, fold, false);
        ctx.strokeStyle = rgba(GOLD, foldAlpha);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      /* ── Edges (neural connections) ── */
      ctx.lineCap = 'round';
      for (const e of edges) {
        const a = nodes[e.a], b = nodes[e.b];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = rgba(GOLD, 0.2);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      /* ── Spawn pulses ── */
      if (t - lastPulse > 0.25) {
        lastPulse = t;
        const ei = Math.floor(Math.random() * edges.length);
        pulses.push({ edge: ei, t: 0, speed: 0.4 + Math.random() * 0.5 });
      }

      /* ── Draw pulses (travelling signals) ── */
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += 0.016 * p.speed;
        if (p.t > 1) { pulses.splice(i, 1); continue; }
        const e = edges[p.edge];
        const a = nodes[e.a], b = nodes[e.b];
        const px = a.x + (b.x - a.x) * p.t;
        const py = a.y + (b.y - a.y) * p.t;
        const intensity = 1 - Math.abs(p.t - 0.5) * 2;

        // Bright pulse glow
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, TAU);
        ctx.fillStyle = rgba(GOLD, 0.12 * intensity);
        ctx.fill();

        // Pulse core
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, TAU);
        ctx.fillStyle = rgba(BONE, 0.7 * intensity);
        ctx.fill();
      }

      /* ── Draw nodes ── */
      for (const n of nodes) {
        const pulse = 0.85 + Math.sin(t * 0.5 + n.phase) * 0.15;

        // Outer glow
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 2, 0, TAU);
        ctx.fillStyle = rgba(GOLD, 0.08 * pulse);
        ctx.fill();

        // Main node
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, TAU);
        ctx.fillStyle = rgba(BONE, n.baseAlpha * pulse * 0.9);
        ctx.fill();

        // Highlight for larger nodes
        if (n.r > 4) {
          ctx.beginPath();
          ctx.arc(n.x - n.r * 0.2, n.y - n.r * 0.2, n.r * 0.35, 0, TAU);
          ctx.fillStyle = rgba({ r: 255, g: 255, b: 255 }, 0.2 * pulse);
          ctx.fill();
        }
      }

      ctx.restore();
      requestAnimationFrame(render);
    };

    resize();
    requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      running = false;
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas className="brain-cv" ref={canvasRef} aria-hidden="true" />;
}
