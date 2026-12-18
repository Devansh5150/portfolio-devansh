import { useRef, useState } from 'react';
import { useCanvas } from '../../hooks/useCanvas';

/** Each emotion's place on two axes: unpleasant to pleasant, and calm to intense. */
const EMOTIONS = [
  { name: 'happy', v: 0.75, a: 0.35 },
  { name: 'surprise', v: 0.3, a: 0.95 },
  { name: 'fear', v: -0.3, a: 0.95 },
  { name: 'angry', v: -0.8, a: 0.65 },
  { name: 'disgust', v: -0.8, a: 0 },
  { name: 'sad', v: -0.6, a: -0.75 },
  { name: 'neutral', v: 0.1, a: -0.3 },
];

const classify = (v: number, a: number) => {
  const scores = EMOTIONS.map((e) => Math.exp(-((v - e.v) ** 2 + (a - e.a) ** 2) * 7));
  const sum = scores.reduce((total, s) => total + s, 0);
  return scores.map((s) => s / sum);
};

/** Mood player: a pixel face that pulls an expression, and a small classifier reading it live. */
const MoodDemo = () => {
  const mood = useRef({ v: 0.6, a: 0.3 });
  const [scores, setScores] = useState(() => classify(0.6, 0.3));
  const sinceUpdate = useRef(0);

  const ref = useCanvas(({ ctx, w, h, t, dt, pointer, colors, still }) => {
    const goal = pointer
      ? { v: (pointer.x / w) * 2 - 1, a: 1 - (pointer.y / h) * 2 }
      : still
        ? mood.current
        : { v: Math.cos(t * 0.7) * 0.8, a: Math.sin(t * 0.95) * 0.85 };
    const ease = still ? 1 : 1 - Math.exp(-9 * dt);
    mood.current = {
      v: mood.current.v + (goal.v - mood.current.v) * ease,
      a: mood.current.a + (goal.a - mood.current.a) * ease,
    };
    const { v, a } = mood.current;
    sinceUpdate.current += dt;
    if (sinceUpdate.current > 0.08 || still) {
      sinceUpdate.current = 0;
      setScores(classify(v, a));
    }

    // The face is sampled on a coarse grid, like a frame after OpenCV shrinks it.
    const cells = 34;
    const size = Math.min(w, h) / cells;
    const ox = (w - size * cells) / 2 + v * size * 1.5;
    const oy = (h - size * cells) / 2 - a * size;
    const eyeOpen = 0.055 + Math.max(0, a) * 0.085 + Math.min(0, a) * 0.025;
    const blink = !still && t % 3.7 < 0.13 ? 0.15 : 1;
    const browLift = 0.06 + Math.max(0, a) * 0.07 * (v > -0.5 ? 1 : 0);
    const browTilt = v < -0.5 && a > 0.2 ? 0.55 : v < 0 ? -0.4 : -0.05;
    const mouthOpen = 0.012 + Math.max(0, a - 0.2) * 0.14;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const x = (c + 0.5) / cells - 0.5;
        const y = (r + 0.5) / cells - 0.5;
        const inHead = (x / 0.4) ** 2 + (y / 0.48) ** 2;
        if (inHead > 1) continue;
        const side = Math.abs(x) - 0.16;
        const eye = (side / 0.075) ** 2 + ((y + 0.08) / (eyeOpen * blink)) ** 2 < 1;
        const brow = Math.abs(side) < 0.1 && Math.abs(y + 0.15 + eyeOpen + browLift - 0.04 + side * browTilt) < 0.018;
        const bend = 0.23 + v * 0.07 - (x / 0.2) ** 2 * v * 0.13;
        const mouth = Math.abs(x) < 0.2 - Math.max(0, a) * 0.07 && Math.abs(y - bend) < 0.018 + mouthOpen * (1 - (x / 0.2) ** 2);
        if (eye || mouth) ctx.fillStyle = colors.fg;
        else if (brow) ctx.fillStyle = colors.ml;
        else ctx.fillStyle = '#ffcf0d';
        ctx.globalAlpha = eye || mouth || brow ? 1 : 1 - inHead * 0.35 - ((r * 7 + c * 13) % 5) * 0.025;
        ctx.fillRect(ox + c * size, oy + r * size, size - 1, size - 1);
      }
    }
    ctx.globalAlpha = 1;
  });

  const top = scores.indexOf(Math.max(...scores));
  return (
    <div className="flex h-full flex-col">
      <div className="grid min-h-0 flex-1 grid-cols-[3fr_2fr]">
        <canvas
          ref={ref}
          role="img"
          aria-label="A pixel face whose expression follows the cursor while a classifier scores seven emotions."
          className="h-full min-h-0 w-full cursor-crosshair"
        />
        <ul className="flex flex-col justify-center gap-2.5 pr-4 sm:pr-6" aria-hidden="true">
          {EMOTIONS.map((emotion, i) => (
            <li key={emotion.name} className={`text-sm ${i === top ? 'font-bold text-fg' : 'text-soft'}`}>
              {emotion.name}
              <span className="mt-1 block h-4 border-2 border-fg">
                <span
                  className={`block h-full origin-left ${i === top ? 'bg-ml' : 'bg-fg'}`}
                  style={{ transform: `scaleX(${scores[i]})` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="flex flex-wrap justify-between gap-x-6 border-t-4 border-fg px-4 py-3 text-sm text-soft">
        <span>Move over the face to change its mood</span>
        <span className="font-semibold text-fg">Reads as {EMOTIONS[top].name}</span>
      </p>
    </div>
  );
};

export default MoodDemo;
