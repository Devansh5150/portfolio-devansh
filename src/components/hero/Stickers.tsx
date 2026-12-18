import { useEffect, useRef } from 'react';

/** Wide screens: left and top as fractions of the hero. Phones: left as a fraction, then pixels up from the bottom. */
const STICKERS = [
  { text: 'throw me!', color: '#ff9fd0', tilt: -9, wide: [0.04, 0.7], phone: [0.05, 218] },
  { text: 'published author', color: '#7ba4ff', tilt: 6, wide: [0.13, 0.8], phone: [0.44, 212] },
  { text: '3rd, National Patent Conclave', color: '#ffffff', tilt: -4, wide: [0.03, 0.89], phone: null },
  { text: 'startup founder', color: '#b5d413', tilt: 7, wide: [0.84, 0.69], phone: [0.4, 152] },
  { text: 'B.Tech, AI/ML', color: '#ffffff', tilt: -7, wide: [0.77, 0.79], phone: null },
  { text: 'ships at 3 am 😭', color: '#ff5a3c', tilt: 5, wide: [0.85, 0.88], phone: [0.04, 158] },
] as const;

const GRAB_SCALE = 1.08;

/** Labels you can pick up and throw. They slide, spin and bounce off the edges of the hero. */
const Stickers = () => {
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = 70; // stay clear of the navigation bar
    let raf = 0;
    let last = 0;
    let front = 1;

    const phone = area.clientWidth < 1024;
    const items = [...area.children].map((node, i) => {
      const el = node as HTMLElement;
      const spot = phone ? STICKERS[i].phone : STICKERS[i].wide;
      el.style.display = spot ? '' : 'none';
      const x = (spot?.[0] ?? 0) * area.clientWidth;
      const y = phone ? area.clientHeight - (spot?.[1] ?? 0) : (spot?.[1] ?? 0) * area.clientHeight;
      return { el, x, y, vx: 0, vy: 0, angle: STICKERS[i].tilt as number, spin: 0, held: false };
    });
    type Item = (typeof items)[number];
    const place = (s: Item) => {
      s.el.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.angle}deg) scale(${s.held ? GRAB_SCALE : 1})`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      let moving = false;
      for (const s of items) {
        if (s.held) continue;
        if (Math.hypot(s.vx, s.vy) < 6) continue;
        moving = true;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        const drag = Math.exp(-1.5 * dt);
        s.vx *= drag;
        s.vy *= drag;
        s.spin *= drag;
        const maxX = area.clientWidth - s.el.offsetWidth;
        const maxY = area.clientHeight - s.el.offsetHeight;
        if (s.x < 0 || s.x > maxX) {
          s.x = Math.min(maxX, Math.max(0, s.x));
          s.vx *= -0.8;
          s.spin = -s.spin + s.vy * 0.15;
        }
        if (s.y < top || s.y > maxY) {
          s.y = Math.min(maxY, Math.max(top, s.y));
          s.vy *= -0.8;
          s.spin = -s.spin + s.vx * 0.15;
        }
        place(s);
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };

    const cleanups = items.map((s) => {
      place(s);
      let px = 0;
      let py = 0;
      let time = 0;
      const down = (event: PointerEvent) => {
        event.preventDefault();
        s.el.setPointerCapture(event.pointerId);
        s.held = true;
        s.vx = s.vy = s.spin = 0;
        [px, py, time] = [event.clientX, event.clientY, performance.now()];
        s.el.style.zIndex = String(++front);
        place(s);
      };
      const move = (event: PointerEvent) => {
        if (!s.held) return;
        const now = performance.now();
        const dt = Math.max(0.008, (now - time) / 1000);
        const dx = event.clientX - px;
        const dy = event.clientY - py;
        s.x += dx;
        s.y += dy;
        s.vx = s.vx * 0.6 + (dx / dt) * 0.4;
        s.vy = s.vy * 0.6 + (dy / dt) * 0.4;
        [px, py, time] = [event.clientX, event.clientY, now];
        place(s);
      };
      const up = () => {
        if (!s.held) return;
        s.held = false;
        // Let go after holding still and it just drops where it is.
        if (still || performance.now() - time > 90) s.vx = s.vy = 0;
        const speed = Math.hypot(s.vx, s.vy);
        if (speed > 2600) {
          s.vx *= 2600 / speed;
          s.vy *= 2600 / speed;
        }
        s.spin = s.vx * 0.25;
        place(s);
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      };
      s.el.addEventListener('pointerdown', down);
      s.el.addEventListener('pointermove', move);
      s.el.addEventListener('lostpointercapture', up);
      return () => {
        s.el.removeEventListener('pointerdown', down);
        s.el.removeEventListener('pointermove', move);
        s.el.removeEventListener('lostpointercapture', up);
      };
    });
    return () => {
      cancelAnimationFrame(raf);
      cleanups.forEach((clean) => clean());
    };
  }, []);

  return (
    <div ref={areaRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {STICKERS.map((sticker) => (
        <div
          key={sticker.text}
          className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-none select-none whitespace-nowrap border-[3px] border-[#0a0a0a] px-3 py-1.5 text-sm font-extrabold text-[#0a0a0a] shadow-[4px_4px_0_#0a0a0a] active:cursor-grabbing sm:px-4 sm:py-2 sm:text-lg"
          style={{ background: sticker.color }}
        >
          {sticker.text}
        </div>
      ))}
    </div>
  );
};

export default Stickers;
