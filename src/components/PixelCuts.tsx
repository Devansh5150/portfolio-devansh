import { useEffect, useRef } from 'react';

const noise = (x: number, y: number, seed: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Breaks the edge between two scenes into pixels that reshuffle as the page scrolls. */
const PixelCuts = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scenes = [...document.querySelectorAll<HTMLElement>('main [class*="scene-"]')];
    let raf = 0;

    const draw = () => {
      raf = 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      const size = w < 640 ? 16 : 28;
      const rows = 3;
      const seed = still ? 1 : Math.floor(window.scrollY / 36);
      for (let i = 1; i < scenes.length; i++) {
        const edge = Math.round(scenes[i].getBoundingClientRect().top);
        if (edge < -rows * size || edge > h + rows * size) continue;
        const above = getComputedStyle(scenes[i - 1]).backgroundColor;
        const below = getComputedStyle(scenes[i]).backgroundColor;
        if (above === below) continue;
        for (let x = 0; x * size < w; x++) {
          // Each column keeps its own reach, so the edge looks torn rather than evenly speckled.
          const reach = 0.35 + noise(x, i, 3) * 0.65;
          for (let r = 0; r < rows; r++) {
            const chance = reach * (1 - r / rows) * 0.8;
            ctx.fillStyle = below;
            if (noise(x, r, seed + i) < chance) ctx.fillRect(x * size, edge - (r + 1) * size, size, size + 1);
            ctx.fillStyle = above;
            if (noise(x, r + 50, seed + i) < chance) ctx.fillRect(x * size, edge + r * size - 1, size, size + 1);
          }
        }
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" />;
};

export default PixelCuts;
