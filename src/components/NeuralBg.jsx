import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const NODE_COUNT = 30;
const EDGE_COUNT = 45;

function createNetwork(w, h) {
  const nodes = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * TAU,
      alpha: 0.06 + Math.random() * 0.14,
    });
  }

  const edges = [];
  for (let e = 0; e < EDGE_COUNT; e++) {
    const a = Math.floor(Math.random() * NODE_COUNT);
    let b = Math.floor(Math.random() * NODE_COUNT);
    if (b === a) b = (b + 1) % NODE_COUNT;
    edges.push({ a, b, alpha: 0.015 + Math.random() * 0.03 });
  }

  return { nodes, edges };
}

export default function NeuralBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, net = null;
    const start = performance.now();

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      net = createNetwork(w, h);
    };

    const render = (now) => {
      if (!running || !net) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      // Move nodes
      for (const n of net.nodes) {
        n.x += n.vx + Math.sin(t * 0.2 + n.phase) * 0.05;
        n.y += n.vy + Math.cos(t * 0.15 + n.phase) * 0.05;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
      }

      // Draw edges
      for (const e of net.edges) {
        const a = net.nodes[e.a], b = net.nodes[e.b];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        if (dist > w * 0.4) continue;
        const fade = 1 - dist / (w * 0.4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(200, 194, 180, ${e.alpha * fade})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Draw nodes
      for (const n of net.nodes) {
        const pulse = 0.6 + Math.sin(t * 0.8 + n.phase) * 0.4;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, TAU);
        ctx.fillStyle = `rgba(200, 194, 180, ${n.alpha * pulse})`;
        ctx.fill();
      }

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

  return <canvas className="neural-bg-cv" ref={canvasRef} aria-hidden="true" />;
}
