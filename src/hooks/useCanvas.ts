import { useEffect, useRef } from 'react';

export interface Frame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds since the canvas started. */
  t: number;
  /** Seconds since the last frame. */
  dt: number;
  /** Pointer position while it is over the canvas. */
  pointer: { x: number; y: number } | null;
  /** Where the canvas was clicked since the last frame. */
  click: { x: number; y: number } | null;
  /** Scene colours at this spot on the page. */
  colors: { fg: string; ground: string; ml: string; line: string };
  still: boolean;
}

/** Runs `draw` every frame while the canvas is on screen. With reduced motion it only redraws on input. */
export function useCanvas(draw: (frame: Frame) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(canvas);
    const color = (name: string) => css.getPropertyValue(`--s-${name}`).trim();
    const colors = { fg: color('fg'), ground: color('ground'), ml: color('ml'), line: color('line') };
    let pointer: Frame['pointer'] = null;
    let click: Frame['click'] = null;
    let visible = false;
    let raf = 0;
    let last = performance.now();
    const start = last;

    const render = (now: number) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      drawRef.current({ ctx, w, h, t: Math.max(0, now - start) / 1000, dt, pointer, click, colors, still });
      click = null;
      if (visible && !still) raf = requestAnimationFrame(render);
    };
    const redraw = () => {
      if (still) render(performance.now());
    };
    const at = (event: PointerEvent | MouseEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onMove = (event: PointerEvent) => {
      pointer = at(event);
      redraw();
    };
    const onLeave = () => {
      pointer = null;
      redraw();
    };
    const onClick = (event: MouseEvent) => {
      click = at(event);
      redraw();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(render);
    });
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return ref;
}
