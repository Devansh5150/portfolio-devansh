import { useEffect, useRef, type ReactNode } from 'react';

const MARGIN = 140;
const SWEEP_EVERY = 5.5;
const SWEEP_TIME = 1.9;

interface Particle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Wraps large text (children marked data-line) so it shatters into pixels around the cursor and
 * springs back. Until someone touches it, a pass sweeps through now and then to show what it does.
 */
const ParticleText = ({ children, active = true }: { children: ReactNode; active?: boolean }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!active || !wrap || !canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let particles: Particle[] = [];
    let cell = 4;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let touched = false;
    let pointer: { x: number; y: number } | null = null;
    let last = performance.now();
    let sweepClock = SWEEP_EVERY - 1.2;
    const css = getComputedStyle(wrap);
    const ml = css.getPropertyValue('--s-ml');

    const build = () => {
      const box = wrap.getBoundingClientRect();
      w = canvas.width = Math.round(box.width + MARGIN * 2);
      h = canvas.height = Math.round(box.height + MARGIN * 2);
      cell = box.width < 500 ? 3 : 5;
      const text = document.createElement('canvas');
      text.width = w;
      text.height = h;
      const textCtx = text.getContext('2d', { willReadFrequently: true })!;
      textCtx.fillStyle = '#fff';
      textCtx.textBaseline = 'alphabetic';
      wrap.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
        const style = getComputedStyle(line);
        const rect = line.getBoundingClientRect();
        textCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        textCtx.letterSpacing = style.letterSpacing;
        const m = textCtx.measureText(line.textContent ?? '');
        const baseline = rect.top + (rect.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        textCtx.fillText(line.textContent ?? '', rect.left - box.left + MARGIN, baseline - box.top + MARGIN);
      });
      const data = textCtx.getImageData(0, 0, w, h).data;
      particles = [];
      for (let y = cell >> 1; y < h; y += cell) {
        for (let x = cell >> 1; x < w; x += cell) {
          if (data[(y * w + x) * 4 + 3] > 127) {
            particles.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0 });
          }
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      let force = pointer;
      if (!touched) {
        sweepClock = (sweepClock + dt) % (SWEEP_EVERY + SWEEP_TIME);
        if (sweepClock > SWEEP_EVERY) {
          const p = (sweepClock - SWEEP_EVERY) / SWEEP_TIME;
          force = { x: MARGIN + p * (w - MARGIN * 2), y: h / 2 + Math.sin(p * 9) * h * 0.14 };
        }
      }
      const radius = Math.max(60, Math.min(150, w * 0.1));
      const color = getComputedStyle(wrap).color;
      let moving = false;
      ctx.clearRect(0, 0, w, h);
      const hot: Particle[] = [];
      ctx.fillStyle = color;
      for (const p of particles) {
        if (force) {
          const dx = p.x - force.x;
          const dy = p.y - force.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < radius) {
            const push = (1 - d / radius) * 5200 * dt;
            p.vx += (dx / d) * push + (Math.random() - 0.5) * push * 0.7;
            p.vy += (dy / d) * push + (Math.random() - 0.5) * push * 0.7;
          }
        }
        p.vx = (p.vx + (p.homeX - p.x) * 46 * dt) * Math.exp(-5.5 * dt);
        p.vy = (p.vy + (p.homeY - p.y) * 46 * dt) * Math.exp(-5.5 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const away = Math.abs(p.x - p.homeX) + Math.abs(p.y - p.homeY);
        if (away > 0.8 || Math.abs(p.vx) + Math.abs(p.vy) > 4) moving = true;
        if (away > 26) hot.push(p);
        else ctx.fillRect(Math.round(p.x - cell / 2), Math.round(p.y - cell / 2), cell, cell);
      }
      ctx.fillStyle = ml;
      for (const p of hot) ctx.fillRect(Math.round(p.x - cell / 2), Math.round(p.y - cell / 2), cell - 1, cell - 1);

      // At rest the real text shows; the pixels only stand in while something is moving.
      if (moving) wrap.dataset.live = '';
      else {
        delete wrap.dataset.live;
        ctx.clearRect(0, 0, w, h);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      pointer = x > 0 && y > 0 && x < w && y < h ? { x, y } : null;
      if (pointer) touched = true;
    };
    const onEnd = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') pointer = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    const resize = new ResizeObserver(build);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      last = performance.now();
      if (visible) raf = requestAnimationFrame(frame);
    });
    let stopped = false;
    document.fonts.ready.then(() => {
      if (stopped) return;
      build();
      resize.observe(wrap);
      visibility.observe(wrap);
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      delete wrap.dataset.live;
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [active]);

  return (
    <div ref={wrapRef} className="particle-text relative">
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute max-w-none"
        style={{ left: -MARGIN, top: -MARGIN }}
      />
    </div>
  );
};

export default ParticleText;
