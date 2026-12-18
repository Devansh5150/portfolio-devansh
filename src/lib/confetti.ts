const COLORS = ['#ffdf1f', '#7ba4ff', '#b5d413', '#ff9fd0', '#ff5a3c', '#ffffff'];

/** Throws square confetti from a point on the screen. Does nothing with reduced motion. */
export function confetti(x: number, y: number, count = 50) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none';
  document.body.appendChild(canvas);

  const bits = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
    const speed = 350 + Math.random() * 750;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 8 + Math.random() * 14,
      spin: (Math.random() - 0.5) * 14,
      angle: 0,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const b of bits) {
      b.vy += 1700 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += b.spin * dt;
      if (b.y < canvas.height + 40) alive = true;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
      ctx.strokeRect(-b.size / 2, -b.size / 2, b.size, b.size);
      ctx.restore();
    }
    if (alive) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
