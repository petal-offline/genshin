import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
  isStar: boolean;
}

export const StarParticlesCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 960;
    const H = 540;
    canvas.width = W;
    canvas.height = H;

    const particles: Particle[] = Array.from({ length: 56 }, (_, i) => ({
      x: (i * 113.3) % W,
      y: (i * 67.7) % H,
      r: 0.8 + (i % 4) * 0.45,
      vx: -0.04 + ((i % 7) - 3) * 0.025,
      vy: -0.11 - (i % 5) * 0.04,
      alpha: 0.28 + (i % 5) * 0.14,
      phase: i * 0.9,
      speed: 0.014 + (i % 4) * 0.006,
      isStar: i % 5 === 0,
    }));

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = H + 12;
          p.x = (p.x + 173) % W;
        }
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;

        const twinkle = 0.55 + 0.45 * Math.sin(tick * p.speed + p.phase);
        const a = p.alpha * twinkle;

        if (p.isStar) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.fillStyle = `rgba(255, 248, 224, ${a.toFixed(3)})`;
          ctx.beginPath();
          const s = p.r * 3.1;
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(244, 238, 218, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
};
