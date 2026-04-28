import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;

export default function OrbitalCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const start = performance.now();

    let w = 0, h = 0;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Particle ring around core
    const RING_COUNT = 1200;
    const ringParticles = [];
    for (let i = 0; i < RING_COUNT; i++) {
      const angle = Math.random() * TAU;
      const dist = 60 + Math.random() * 80;
      ringParticles.push({
        angle,
        dist,
        speed: 0.08 + Math.random() * 0.15,
        r: 0.4 + Math.random() * 1.2,
        alpha: 0.15 + Math.random() * 0.5,
        phase: Math.random() * TAU,
      });
    }

    // Corner positions
    const corners = [
      { fx: 0.08, fy: 0.15 },
      { fx: 0.92, fy: 0.15 },
      { fx: 0.08, fy: 0.88 },
      { fx: 0.92, fy: 0.88 },
    ];

    // Signal particles traveling between center and corners (both directions)
    const signals = [];
    let lastSignalSpawn = 0;

    const render = (now) => {
      if (!running) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 500;

      // ── Connection lines from center to corners (bright, direct) ──
      for (const c of corners) {
        const lx = c.fx * w;
        const ly = c.fy * h;
        const startX = cx + (lx > cx ? 30 : -30) * scale;
        const startY = cy;

        // Faint wide halo
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = 'rgba(130, 200, 255, 0.08)';
        ctx.lineWidth = 6 * scale;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Main line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = 'rgba(160, 210, 255, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Bright core
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = 'rgba(220, 240, 255, 0.22)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // ── Spawn traveling signals (both directions) ──
      if (t - lastSignalSpawn > 0.45) {
        lastSignalSpawn = t;
        for (let i = 0; i < corners.length; i++) {
          // outbound: center -> corner
          signals.push({ corner: i, dir: 1, t: 0, speed: 0.45 + Math.random() * 0.3 });
          // inbound: corner -> center (stagger offset)
          signals.push({ corner: i, dir: -1, t: 0, speed: 0.45 + Math.random() * 0.3 });
        }
      }

      // ── Update + draw signals ──
      for (let i = signals.length - 1; i >= 0; i--) {
        const s = signals[i];
        s.t += 0.016 * s.speed;
        if (s.t >= 1) { signals.splice(i, 1); continue; }

        const c = corners[s.corner];
        const lx = c.fx * w;
        const ly = c.fy * h;
        const startX = cx + (lx > cx ? 30 : -30) * scale;
        const startY = cy;

        const prog = s.dir === 1 ? s.t : (1 - s.t);
        const px = startX + (lx - startX) * prog;
        const py = startY + (ly - startY) * prog;

        // Brightness peaks mid-flight
        const intensity = Math.sin(s.t * Math.PI);

        // Soft halo
        ctx.beginPath();
        ctx.arc(px, py, 7 * scale, 0, TAU);
        ctx.fillStyle = `rgba(130, 200, 255, ${0.18 * intensity})`;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(px, py, 2.5 * scale, 0, TAU);
        ctx.fillStyle = `rgba(230, 245, 255, ${0.95 * intensity})`;
        ctx.fill();

        // Hot center
        ctx.beginPath();
        ctx.arc(px, py, 1 * scale, 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
        ctx.fill();
      }

      // ── Outer glow (vibrant cyan/violet) ──
      const outerR = 150 * scale;
      const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR);
      outerGrad.addColorStop(0, 'rgba(120, 180, 255, 0.28)');
      outerGrad.addColorStop(0.35, 'rgba(150, 100, 240, 0.12)');
      outerGrad.addColorStop(0.7, 'rgba(120, 80, 220, 0.04)');
      outerGrad.addColorStop(1, 'rgba(120, 80, 220, 0)');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, TAU);
      ctx.fill();

      // ── Particle ring ──
      for (const p of ringParticles) {
        p.angle += p.speed * 0.008;
        const wobble = Math.sin(t * 0.5 + p.phase) * 8;
        const d = (p.dist + wobble) * scale;
        const px = cx + Math.cos(p.angle) * d;
        const py = cy + Math.sin(p.angle) * d * 0.55;
        const pulse = 0.6 + Math.sin(t * 0.8 + p.phase) * 0.4;
        ctx.beginPath();
        ctx.arc(px, py, p.r * scale * 0.7, 0, TAU);
        ctx.fillStyle = `rgba(200, 194, 180, ${p.alpha * pulse * 0.45})`;
        ctx.fill();
      }

      // ── Core sphere gradient (vibrant) ──
      const coreR = 38 * scale;
      const coreGrad = ctx.createRadialGradient(
        cx - coreR * 0.25, cy - coreR * 0.3, coreR * 0.08,
        cx, cy, coreR
      );
      coreGrad.addColorStop(0, 'rgba(220, 240, 255, 1)');
      coreGrad.addColorStop(0.22, 'rgba(130, 195, 255, 0.95)');
      coreGrad.addColorStop(0.55, 'rgba(110, 90, 240, 0.7)');
      coreGrad.addColorStop(0.85, 'rgba(90, 40, 180, 0.35)');
      coreGrad.addColorStop(1, 'rgba(60, 20, 140, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, TAU);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      // ── Bright inner highlight ──
      const hlR = 10 * scale;
      const hlGrad = ctx.createRadialGradient(
        cx - coreR * 0.35, cy - coreR * 0.4, 0,
        cx - coreR * 0.35, cy - coreR * 0.4, hlR,
      );
      hlGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      hlGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.beginPath();
      ctx.arc(cx - coreR * 0.35, cy - coreR * 0.4, hlR, 0, TAU);
      ctx.fillStyle = hlGrad;
      ctx.fill();

      // ── Arc swoosh (cyan) ──
      const arcR = 54 * scale;
      const arcStart = t * 0.4;
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, arcStart, arcStart + 1.4);
      ctx.strokeStyle = 'rgba(130, 200, 255, 0.55)';
      ctx.lineWidth = 3.5 * scale;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineCap = 'butt';

      // ── Orbiting moon ──
      const moonAngle = t * 0.3 + 0.5;
      const moonDist = 52 * scale;
      const moonX = cx + Math.cos(moonAngle) * moonDist;
      const moonY = cy + Math.sin(moonAngle) * moonDist * 0.55;
      const moonR = 5 * scale;
      const moonGrad = ctx.createRadialGradient(
        moonX - moonR * 0.3, moonY - moonR * 0.3, 0,
        moonX, moonY, moonR
      );
      moonGrad.addColorStop(0, 'rgba(200, 194, 180, 0.8)');
      moonGrad.addColorStop(1, 'rgba(140, 134, 120, 0.3)');
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, TAU);
      ctx.fillStyle = moonGrad;
      ctx.fill();

      // ── Corner dots (pulsing terminal nodes) ──
      for (let ci = 0; ci < corners.length; ci++) {
        const c = corners[ci];
        const lx = c.fx * w;
        const ly = c.fy * h;
        const pulse = 0.7 + Math.sin(t * 1.2 + ci * 1.4) * 0.3;

        ctx.beginPath();
        ctx.arc(lx, ly, 9 * scale, 0, TAU);
        ctx.fillStyle = `rgba(130, 200, 255, ${0.15 * pulse})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(lx, ly, 4 * scale, 0, TAU);
        ctx.fillStyle = `rgba(220, 240, 255, ${0.9 * pulse})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(lx, ly, 1.8 * scale, 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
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

  return <canvas className="orbital-cv" ref={canvasRef} aria-hidden="true" />;
}
