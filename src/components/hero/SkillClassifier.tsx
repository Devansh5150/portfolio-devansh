import { useCallback, useEffect, useRef, useState } from 'react';
import { TinyNet, type Sample } from '../../lib/tinyNet';

interface Point extends Sample {
  label?: string;
}

const SKILLS: Point[] = [
  { label: 'React', x: -0.8, y: 0.74, target: 0 },
  { label: 'Next.js', x: -0.36, y: 0.86, target: 0 },
  { label: 'Node.js', x: -0.86, y: 0.3, target: 0 },
  { label: 'React Native', x: -0.5, y: 0.5, target: 0 },
  { label: 'PostgreSQL', x: -0.8, y: -0.14, target: 0 },
  { label: 'Supabase', x: -0.36, y: 0.08, target: 0 },
  { label: 'Razorpay', x: -0.84, y: -0.62, target: 0 },
  { label: 'Vercel', x: -0.62, y: -0.86, target: 0 },
  { label: 'FastAPI', x: 0.08, y: -0.2, target: 0 },
  { label: 'RAG', x: 0.66, y: 0.84, target: 1 },
  { label: 'Embeddings', x: -0.04, y: 0.64, target: 1 },
  { label: 'LLMs', x: 0.74, y: 0.42, target: 1 },
  { label: 'OpenAI API', x: 0.16, y: 0.22, target: 1 },
  { label: 'DeepFace', x: 0.56, y: -0.02, target: 1 },
  { label: 'OpenCV', x: 0.5, y: -0.46, target: 1 },
  { label: 'Python', x: -0.14, y: -0.68, target: 1 },
];

const GRID = 48;
const EPOCHS_PER_RUN = 900;
const EPOCHS_PER_FRAME = 3;
const COLORS = { halo: '#FFFFFF', fg: '#0A0A0A', web: '#3F78F5', ml: '#FF4A2E' };
const WEB_RGB = [123, 164, 255];
const ML_RGB = [255, 112, 86];

const draw = (canvas: HTMLCanvasElement, field: HTMLCanvasElement, net: TinyNet, points: Point[]) => {
  const ctx = canvas.getContext('2d');
  const fieldCtx = field.getContext('2d');
  if (!ctx || !fieldCtx) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  // Prediction at every grid cell: colour is the class, opacity is the confidence.
  const p = new Float32Array(GRID * GRID);
  const image = fieldCtx.createImageData(GRID, GRID);
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const k = r * GRID + c;
      p[k] = net.predict(((c + 0.5) / GRID) * 2 - 1, 1 - ((r + 0.5) / GRID) * 2);
      const rgb = p[k] > 0.5 ? ML_RGB : WEB_RGB;
      image.data.set(rgb, k * 4);
      image.data[k * 4 + 3] = 30 + Math.abs(p[k] - 0.5) * 2 * 150;
    }
  }
  fieldCtx.putImageData(image, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(field, 0, 0, w, h);

  // Decision boundary: marching squares at p = 0.5.
  const at = (r: number, c: number) => p[r * GRID + c];
  const px = (c: number) => ((c + 0.5) / GRID) * w;
  const py = (r: number) => ((r + 0.5) / GRID) * h;
  ctx.beginPath();
  for (let r = 0; r < GRID - 1; r++) {
    for (let c = 0; c < GRID - 1; c++) {
      const tl = at(r, c), tr = at(r, c + 1), bl = at(r + 1, c), br = at(r + 1, c + 1);
      const cuts: [number, number][] = [];
      const cut = (a: number, b: number) => (0.5 - a) / (b - a);
      if (tl > 0.5 !== tr > 0.5) cuts.push([px(c + cut(tl, tr)), py(r)]);
      if (tr > 0.5 !== br > 0.5) cuts.push([px(c + 1), py(r + cut(tr, br))]);
      if (bl > 0.5 !== br > 0.5) cuts.push([px(c + cut(bl, br)), py(r + 1)]);
      if (tl > 0.5 !== bl > 0.5) cuts.push([px(c), py(r + cut(tl, bl))]);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        ctx.moveTo(...cuts[i]);
        ctx.lineTo(...cuts[i + 1]);
      }
    }
  }
  ctx.strokeStyle = COLORS.fg;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  const fontSize = w < 420 ? 12 : 14;
  ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  for (const point of points) {
    const x = ((point.x + 1) / 2) * w;
    const y = ((1 - point.y) / 2) * h;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = point.target ? COLORS.ml : COLORS.web;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = COLORS.fg;
    ctx.stroke();
    if (point.label) {
      const fits = x + 12 + ctx.measureText(point.label).width < w - 6;
      ctx.textAlign = fits ? 'left' : 'right';
      const tx = fits ? x + 12 : x - 12;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = COLORS.halo;
      ctx.strokeText(point.label, tx, y + 1);
      ctx.fillStyle = COLORS.fg;
      ctx.fillText(point.label, tx, y + 1);
    }
  }
};

const SkillClassifier = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>();
  const netRef = useRef<TinyNet>();
  const pointsRef = useRef<Point[]>(SKILLS);
  const stopAtRef = useRef(EPOCHS_PER_RUN);
  const frameRef = useRef(0);
  const visibleRef = useRef(true);
  const [target, setTarget] = useState<0 | 1>(1);
  const [stats, setStats] = useState({ epoch: 0, accuracy: 0 });

  const run = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    const canvas = canvasRef.current;
    const net = netRef.current;
    const field = fieldRef.current;
    if (!canvas || !net || !field) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const steps = still ? EPOCHS_PER_RUN : EPOCHS_PER_FRAME;
      for (let i = 0; i < steps && net.epoch < stopAtRef.current; i++) net.train(pointsRef.current);
      draw(canvas, field, net, pointsRef.current);
      const done = net.epoch >= stopAtRef.current;
      if (done || net.epoch % 15 === 0) {
        setStats({ epoch: net.epoch, accuracy: net.accuracy(pointsRef.current) });
      }
      if (!done && visibleRef.current) frameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }, []);

  const restart = useCallback(() => {
    netRef.current = new TinyNet();
    stopAtRef.current = EPOCHS_PER_RUN;
    run();
  }, [run]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    fieldRef.current = document.createElement('canvas');
    fieldRef.current.width = fieldRef.current.height = GRID;
    restart();

    const resize = new ResizeObserver(run);
    resize.observe(canvas);
    // Stop training while the plot is off screen.
    const visibility = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (entry.isIntersecting) run();
    });
    visibility.observe(canvas);
    document.fonts?.ready.then(run);

    return () => {
      cancelAnimationFrame(frameRef.current);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [restart, run]);

  const addPoint = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = 1 - ((event.clientY - box.top) / box.height) * 2;
    pointsRef.current = [...pointsRef.current, { x, y, target }];
    stopAtRef.current = (netRef.current?.epoch ?? 0) + EPOCHS_PER_RUN;
    run();
  };

  const reset = () => {
    pointsRef.current = SKILLS;
    restart();
  };

  return (
    <figure className="m-0">
      <canvas
        ref={canvasRef}
        onClick={addPoint}
        role="img"
        aria-label="A small neural network separating Devansh's web skills, such as React, Next.js and Node.js, from AI and ML skills, such as embeddings, RAG and DeepFace."
        className="block aspect-square w-full cursor-crosshair border-4 border-fg bg-white shadow-[8px_8px_0_#0a0a0a] sm:aspect-[5/4] lg:aspect-auto lg:h-[min(60vh,560px)]"
      />
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <fieldset className="flex items-center gap-2">
          <legend className="sr-only">Kind of point to add</legend>
          {([0, 1] as const).map((value) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 border-[3px] border-fg px-3 py-2 font-bold text-fg focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-fg has-[:checked]:bg-white"
            >
              <input
                type="radio"
                name="point-class"
                className="sr-only"
                checked={target === value}
                onChange={() => setTarget(value)}
              />
              <span className={`h-3 w-3 rounded-full border-2 border-fg ${value ? 'bg-ml' : 'bg-[#3F78F5]'}`} aria-hidden="true" />
              {value ? 'AI/ML' : 'Web'}
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={reset}
          className="py-2 text-link"
        >
          Start over
        </button>
        <p className="font-semibold tabular-nums text-fg sm:ml-auto">
          Epoch {stats.epoch}, {Math.round(stats.accuracy * 100)}% correct
        </p>
      </div>
    </figure>
  );
};

export default SkillClassifier;
