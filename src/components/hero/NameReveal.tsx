import { useEffect, useRef, useState } from 'react';
import ParticleText from '../ParticleText';

const LINES = ['DEVANSH', 'DATTA'];
const BLOCK_SIZES = [44, 44, 32, 32, 24, 18, 13, 9, 6, 4];
const STEP_MS = 95;
const ECHOES = [4, 3, 2, 1];

interface NameRevealProps {
  state: 'hidden' | 'resolving' | 'done';
  onDone: () => void;
}

/** The name in a selection frame. While resolving, a canvas shows it as a mosaic that sharpens from noise. */
const NameReveal = ({ state, onDone }: NameRevealProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (state !== 'resolving' || !heading || !canvas || !ctx) return;

    const box = heading.getBoundingClientRect();
    const w = (canvas.width = Math.round(box.width));
    const h = (canvas.height = Math.round(box.height));
    const style = getComputedStyle(heading);

    const text = document.createElement('canvas');
    text.width = w;
    text.height = h;
    const textCtx = text.getContext('2d')!;
    textCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    textCtx.letterSpacing = style.letterSpacing;
    textCtx.fillStyle = '#fff';
    textCtx.textBaseline = 'middle';
    heading.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
      const rect = line.getBoundingClientRect();
      textCtx.fillText(line.textContent ?? '', rect.left - box.left, rect.top - box.top + rect.height / 2);
    });

    const small = document.createElement('canvas');
    const smallCtx = small.getContext('2d')!;
    const drawStep = (step: number) => {
      const block = BLOCK_SIZES[step];
      const noise = 1 - step / (BLOCK_SIZES.length - 1);
      small.width = Math.ceil(w / block);
      small.height = Math.ceil(h / block);
      smallCtx.globalAlpha = 1 - noise * 0.6;
      smallCtx.drawImage(text, 0, 0, w / block, h / block);
      for (let y = 0; y < small.height; y++) {
        for (let x = 0; x < small.width; x++) {
          if (Math.random() > noise * 0.45) continue;
          smallCtx.globalAlpha = Math.random() * 0.8;
          smallCtx.fillStyle = Math.random() > 0.35 ? '#fff' : '#060607';
          smallCtx.fillRect(x, y, 1, 1);
        }
      }
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, small.width * block, small.height * block);
    };

    let step = 0;
    drawStep(step);
    setDrawn(true);
    const timer = window.setInterval(() => {
      step++;
      if (step < BLOCK_SIZES.length) return drawStep(step);
      window.clearInterval(timer);
      onDone();
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [state, onDone]);

  const done = state === 'done';
  return (
    <div className="relative inline-block text-fg px-[0.36em] py-[0.22em] text-[length:min(17vw,25vh)] sm:px-[0.5em] sm:text-[length:min(14.5vw,25vh)] leading-none">
      <div className={`selection absolute inset-0 ${done ? '' : 'invisible'}`} aria-hidden="true" />
      <ParticleText active={done}>
      <h1 ref={headingRef} className="relative font-black leading-[0.84] tracking-[-0.05em]">
        {LINES.map((line) => (
          <span key={line} className="block">
            <span className="relative inline-block">
              {ECHOES.map((n) => (
                <span
                  key={n}
                  aria-hidden="true"
                  className="echo absolute left-0 top-0"
                  style={{ transform: `translateX(${done ? n * -0.085 : 0}em)`, opacity: done ? 0.8 - n * 0.13 : 0 }}
                >
                  {line}
                </span>
              ))}
              <span data-line className={`glow relative ${done ? '' : 'opacity-0'}`}>{line}</span>
            </span>
          </span>
        ))}
      </h1>
      </ParticleText>
      {state === 'resolving' && (
        <div className="pointer-events-none absolute inset-x-[0.36em] inset-y-[0.22em] sm:inset-x-[0.5em]" aria-hidden="true">
          <canvas ref={canvasRef} className={`h-full w-full ${drawn ? '' : 'invisible'}`} />
        </div>
      )}
    </div>
  );
};

export default NameReveal;
