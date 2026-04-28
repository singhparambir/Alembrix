import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 2600;
const TAU = Math.PI * 2;

function createParticles(count) {
  const particles = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * TAU;
    const baseRadius = 0.12 + Math.pow(Math.random(), 0.65) * 0.92;
    particles[i] = {
      angle,
      baseRadius,
      radius: baseRadius,
      speed: 0.0004 + Math.random() * 0.0018,
      wobble: 0.012 + Math.random() * 0.05,
      phase: Math.random() * TAU,
      size: 0.35 + Math.random() * 1.35,
      alpha: 0.25 + Math.random() * 0.75,
      hueShift: Math.random() * 0.12,
    };
  }
  return particles;
}

export default function ParticleIris({ intensity = 1 }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, target: 0, current: 0 });
  const intensityRef = useRef(intensity);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    const particles = createParticles(PARTICLE_COUNT);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let scale = 1;
    let raf = 0;
    let running = true;
    const start = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height / 2;
      scale = Math.min(width, height) * 0.48;
    };

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = (event.clientX - rect.left - cx) / scale;
      pointerRef.current.y = (event.clientY - rect.top - cy) / scale;
      pointerRef.current.target = 1;
    };

    const onPointerLeave = () => {
      pointerRef.current.target = 0;
    };

    const render = (now) => {
      if (!running) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;
      pointer.current += (pointer.target - pointer.current) * 0.06;

      const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.05);
      centerGlow.addColorStop(0, 'rgba(8, 9, 11, 1)');
      centerGlow.addColorStop(0.25, 'rgba(8, 9, 11, 0.92)');
      centerGlow.addColorStop(0.55, 'rgba(20, 23, 27, 0.35)');
      centerGlow.addColorStop(1, 'rgba(8, 9, 11, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      const iMul = intensityRef.current;
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const p = particles[i];
        p.angle += p.speed * iMul;

        const pulse = Math.sin(t * 0.7 + p.phase) * p.wobble;
        const breath = Math.sin(t * 0.25 + p.baseRadius * 3.2) * 0.03;
        const r = (p.baseRadius + pulse + breath) * scale;

        const dirX = Math.cos(p.angle);
        const dirY = Math.sin(p.angle);
        const pointerPush = pointer.current * 0.14;
        const px = cx + dirX * r + pointer.x * pointerPush * scale;
        const py = cy + dirY * r + pointer.y * pointerPush * scale;

        const edgeFade = 1 - Math.min(1, Math.max(0, (p.baseRadius - 0.85) / 0.25));
        const inner = Math.min(1, Math.max(0, (p.baseRadius - 0.14) / 0.12));
        const a = p.alpha * edgeFade * inner;

        const tone = 220 + Math.floor(p.hueShift * 35);
        ctx.fillStyle = `rgba(${tone}, ${tone - 4}, ${tone - 18}, ${a})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, TAU);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';

      const pupil = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.32);
      pupil.addColorStop(0, 'rgba(0,0,0,0.98)');
      pupil.addColorStop(0.75, 'rgba(0,0,0,0.7)');
      pupil.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pupil;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.34, 0, TAU);
      ctx.fill();

      raf = requestAnimationFrame(render);
    };

    resize();
    raf = requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas className="iris-canvas" ref={canvasRef} aria-hidden="true" />;
}
