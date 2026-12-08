import { useEffect, useRef } from 'react';
import { getEffectiveMotion } from '../lib/motion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
  kind: 'petal' | 'sparkle' | 'heart';
  color: string;
  phase: number;
  depth: number;
  life: number;
  maxLife: number;
  isBurst: boolean;
}

const PETAL_COLORS = ['#F7DDE5', '#F2B7C5', '#F5D0BB', '#E7DEF3', '#D98199'];
const SPARKLE_COLOR = '#F7E9B5';
const HEART_STROKE = '#9C445D';

function createPrng(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function MemoryGardenCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scrollBias = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let isFinePointer = false;
    try {
      isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    } catch {
      isFinePointer = false;
    }

    const particles: Particle[] = [];

    const seedAmbient = () => {
      particles.length = 0;
      const rand = createPrng(20261209);
      const isMobile = width < 768;
      const count = isMobile ? 16 : 34;

      for (let i = 0; i < count; i++) {
        const depth = 0.45 + rand() * 0.75;
        const kind: Particle['kind'] =
          i % 6 === 0 ? 'sparkle' : i % 11 === 0 ? 'heart' : 'petal';
        particles.push({
          x: rand() * width,
          y: rand() * height,
          vx: (rand() - 0.35) * 14 * depth,
          vy: (10 + rand() * 16) * depth,
          size: kind === 'sparkle' ? 3 + rand() * 3.5 : 6.5 + rand() * 7 * depth,
          rot: rand() * Math.PI * 2,
          vRot: (rand() - 0.5) * 0.65,
          alpha: kind === 'sparkle' ? 0.55 + rand() * 0.35 : 0.36 + rand() * 0.34,
          kind,
          color:
            kind === 'sparkle'
              ? SPARKLE_COLOR
              : PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)],
          phase: rand() * Math.PI * 2,
          depth,
          life: 0,
          maxLife: Infinity,
          isBurst: false,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedAmbient();
      if (getEffectiveMotion() === 'reduce') {
        drawFrame(0);
      }
    };

    const drawPetal = (p: Particle, alphaScale: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const tilt = 0.65 + 0.35 * Math.cos(p.phase * 1.4);
      ctx.scale(1, tilt);
      ctx.globalAlpha = p.alpha * alphaScale;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#493A3B';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      const s = p.size;
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.55, s * 0.72, s * 0.55, 0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.72, s * 0.55, -s * 0.85, -s * 0.55, 0, -s);
      ctx.fill();
      ctx.globalAlpha = p.alpha * 0.25 * alphaScale;
      ctx.stroke();
      ctx.restore();
    };

    const drawSparkle = (p: Particle, alphaScale: number) => {
      const shimmer = 0.5 + 0.5 * Math.sin(p.phase * 2.2);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * 0.3);
      ctx.globalAlpha = p.alpha * (0.45 + 0.55 * shimmer) * alphaScale;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#B89748';
      ctx.lineWidth = 0.6;
      const r = p.size * (0.85 + 0.25 * shimmer);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.5);
      ctx.quadraticCurveTo(0, 0, r * 1.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.5);
      ctx.quadraticCurveTo(0, 0, -r * 1.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawHeart = (p: Particle, alphaScale: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.phase) * 0.22);
      ctx.globalAlpha = p.alpha * alphaScale;
      ctx.strokeStyle = HEART_STROKE;
      ctx.fillStyle = '#F7DDE5';
      ctx.lineWidth = 1;
      const s = p.size * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.45, -s * 1.35, s * 0.75, 0, s * 1.45);
      ctx.bezierCurveTo(s * 1.35, s * 0.75, s, -s * 0.45, 0, s * 0.35);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      scrollBias *= Math.pow(0.9, dt * 60);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        let alphaScale = 1;

        if (dt > 0) {
          p.phase += dt * 1.4;
          if (p.isBurst) {
            p.life += dt;
            if (p.life >= p.maxLife) {
              particles.splice(i, 1);
              continue;
            }
            const progress = p.life / p.maxLife;
            alphaScale = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;
            p.vy += 28 * dt;
            p.vx *= 1 - 0.45 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vRot * dt;
          } else {
            const swayX = Math.sin(p.phase) * 10 * p.depth;
            p.x += (p.vx + swayX) * dt;
            p.y += (p.vy - scrollBias * 18 * p.depth) * dt;
            p.rot += p.vRot * dt;

            if (isFinePointer && pointerX > -999) {
              const dx = p.x - pointerX;
              const dy = p.y - pointerY;
              const distSq = dx * dx + dy * dy;
              const radius = 84;
              if (distSq < radius * radius && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const push = ((radius - dist) / radius) * 58 * dt;
                p.x += (dx / dist) * push;
                p.y += (dy / dist) * push;
              }
            }

            if (p.y > height + 24) {
              p.y = -24;
              p.x = (p.x + width * 0.17) % width;
            } else if (p.y < -28) {
              p.y = height + 20;
            }
            if (p.x > width + 24) p.x = -20;
            if (p.x < -24) p.x = width + 20;
          }
        }

        if (p.kind === 'petal') drawPetal(p, alphaScale);
        else if (p.kind === 'sparkle') drawSparkle(p, alphaScale);
        else drawHeart(p, alphaScale);
      }
    };

    let lastTime = performance.now();
    const loop = (now: number) => {
      if (getEffectiveMotion() === 'reduce' || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    };

    const startOrSettle = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (getEffectiveMotion() === 'reduce') {
        drawFrame(0);
      } else if (!document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const onBurst = (ev: Event) => {
      if (getEffectiveMotion() === 'reduce') return;
      const custom = ev as CustomEvent<{
        xRatio: number;
        yRatio: number;
        variant: 'petals' | 'hearts' | 'wish' | 'epilogue';
      }>;
      const { xRatio, yRatio, variant } = custom.detail;
      const cx = xRatio * width;
      const cy = yRatio * height;
      const burstCount = variant === 'epilogue' ? 22 : variant === 'wish' ? 18 : 14;
      const rand = createPrng(Math.round(cx * 31 + cy * 17) + particles.length);

      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + (rand() - 0.5) * 0.4;
        const speed = 48 + rand() * 88;
        let kind: Particle['kind'] = 'petal';
        if (variant === 'hearts' && i % 2 === 0) kind = 'heart';
        else if (variant === 'wish' && i % 2 === 0) kind = 'sparkle';
        else if (i % 4 === 0) kind = 'sparkle';

        particles.push({
          x: cx + (rand() - 0.5) * 16,
          y: cy + (rand() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 44,
          size: kind === 'sparkle' ? 3.5 + rand() * 3 : 7 + rand() * 5,
          rot: rand() * Math.PI * 2,
          vRot: (rand() - 0.5) * 2.5,
          alpha: 0.78,
          kind,
          color:
            kind === 'sparkle'
              ? SPARKLE_COLOR
              : PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)],
          phase: rand() * Math.PI * 2,
          depth: 1,
          life: 0,
          maxLife: 1.45 + rand() * 0.7,
          isBurst: true,
        });
      }
    };

    const onScrollEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ velocity?: number }>;
      const vel = custom.detail?.velocity ?? 0;
      scrollBias = Math.max(-4, Math.min(4, vel * 0.15));
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startOrSettle();
      }
    };

    resize();
    startOrSettle();

    window.addEventListener('resize', resize);
    window.addEventListener('garden:motionchange', startOrSettle);
    window.addEventListener('garden:burst', onBurst);
    window.addEventListener('garden:scroll', onScrollEvent);
    document.addEventListener('visibilitychange', onVisibility);
    if (isFinePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('garden:motionchange', startOrSettle);
      window.removeEventListener('garden:burst', onBurst);
      window.removeEventListener('garden:scroll', onScrollEvent);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="garden-canvas"
      aria-hidden="true"
      data-garden-canvas
    />
  );
}
