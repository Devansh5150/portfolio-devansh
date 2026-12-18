import { useRef, useState } from 'react';
import { useCanvas } from '../../hooks/useCanvas';

const COLS = 13;
const ROWS = 9;
const SPEED = 4.2; // blocks per second
const AUTO_DELAY = 2.2;

interface Van {
  x: number;
  y: number;
  path: [number, number][];
  trail: [number, number][];
}

const randomCrossing = (): [number, number] => [
  Math.floor(Math.random() * COLS),
  Math.floor(Math.random() * ROWS),
];

/** Streets are a full grid, so the shortest drive is an L: along one street, then the other. */
const route = (van: Van, [tx, ty]: [number, number]) => {
  const path: [number, number][] = [];
  let x = Math.round(van.x);
  let y = Math.round(van.y);
  path.push([x, y]);
  while (x !== tx) path.push([(x += Math.sign(tx - x)), y]);
  while (y !== ty) path.push([x, (y += Math.sign(ty - y))]);
  return path;
};

/** Torq: break down anywhere on the map and the nearest provider drives to you. */
const DispatchDemo = () => {
  const vans = useRef<Van[]>(
    ([[1, 1], [11, 1], [6, 3], [2, 7], [10, 6], [6, 8]] as const).map(([x, y]) => ({ x, y, path: [], trail: [] })),
  );
  const job = useRef<{ at: [number, number]; van: number; arrived: number | null } | null>(null);
  const wait = useRef(AUTO_DELAY - 0.5);
  const [status, setStatus] = useState('Waiting for a breakdown');

  const breakDown = (at: [number, number]) => {
    const distances = vans.current.map((v) => Math.abs(v.x - at[0]) + Math.abs(v.y - at[1]));
    const van = distances.indexOf(Math.min(...distances));
    vans.current.forEach((v) => (v.path = []));
    vans.current[van].path = route(vans.current[van], at);
    vans.current[van].trail = [...vans.current[van].path];
    job.current = { at, van, arrived: null };
    setStatus(`Nearest provider is ${Math.round(distances[van])} blocks away`);
  };

  const ref = useCanvas(({ ctx, w, h, t, dt, pointer, click, colors, still }) => {
    const gx = w / COLS;
    const gy = h / ROWS;
    const px = (x: number) => (x + 0.5) * gx;
    const py = (y: number) => (y + 0.5) * gy;
    const crossing = (p: { x: number; y: number }): [number, number] => [
      Math.min(COLS - 1, Math.max(0, Math.floor(p.x / gx))),
      Math.min(ROWS - 1, Math.max(0, Math.floor(p.y / gy))),
    ];

    if (click) breakDown(crossing(click));
    else if (!job.current || job.current.arrived !== null) {
      wait.current += dt;
      if (wait.current > AUTO_DELAY && !still) {
        wait.current = 0;
        breakDown(randomCrossing());
      }
    }

    ctx.strokeStyle = colors.line;
    ctx.lineWidth = Math.max(3, gx * 0.12);
    ctx.beginPath();
    for (let x = 0; x < COLS; x++) { ctx.moveTo(px(x), 0); ctx.lineTo(px(x), h); }
    for (let y = 0; y < ROWS; y++) { ctx.moveTo(0, py(y)); ctx.lineTo(w, py(y)); }
    ctx.stroke();

    if (pointer) {
      const [x, y] = crossing(pointer);
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 2;
      ctx.strokeRect(px(x) - 13, py(y) - 13, 26, 26);
    }

    const current = job.current;
    if (current) {
      const van = vans.current[current.van];
      ctx.strokeStyle = colors.ml;
      ctx.lineWidth = Math.max(5, gx * 0.16);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      van.trail.forEach(([x, y], i) => (i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
      ctx.stroke();

      let step = still ? Infinity : SPEED * dt;
      while (van.path.length && step > 0) {
        const [tx, ty] = van.path[0];
        const d = Math.abs(tx - van.x) + Math.abs(ty - van.y);
        if (d <= step) {
          [van.x, van.y] = [tx, ty];
          van.path.shift();
          step -= d;
        } else {
          van.x += Math.sign(tx - van.x) * Math.min(step, Math.abs(tx - van.x));
          van.y += Math.sign(ty - van.y) * Math.min(step, Math.abs(ty - van.y));
          step = 0;
        }
      }
      if (!van.path.length && current.arrived === null) {
        current.arrived = t;
        wait.current = 0;
        setStatus('Help has arrived');
      }
      const [x, y] = current.at;
      const pulse = current.arrived === null ? (t * 1.4) % 1 : 0;
      ctx.globalAlpha = 1 - pulse;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px(x), py(y), 10 + pulse * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.ml;
      ctx.beginPath();
      ctx.arc(px(x), py(y), 10, 0, Math.PI * 2);
      ctx.fill();
    }

    const size = Math.min(22, gx * 0.55);
    vans.current.forEach((van) => {
      ctx.fillStyle = '#7ba4ff';
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 3;
      ctx.fillRect(px(van.x) - size / 2, py(van.y) - size / 2, size, size);
      ctx.strokeRect(px(van.x) - size / 2, py(van.y) - size / 2, size, size);
    });
  });

  return (
    <div className="flex h-full flex-col">
      <canvas
        ref={ref}
        role="img"
        aria-label="Simulated city map. When a driver breaks down, the nearest of six providers drives to them."
        className="min-h-0 w-full flex-1 cursor-crosshair"
      />
      <p className="flex flex-wrap justify-between gap-x-6 border-t-4 border-fg px-4 py-3 text-sm text-soft">
        <span>Click the map to break down</span>
        <span className="font-semibold text-fg">{status}</span>
      </p>
    </div>
  );
};

export default DispatchDemo;
