import { useEffect, useRef, useState } from 'react';
import { confetti } from '../lib/confetti';

const SECTION_LINES: Record<string, string> = {
  home: 'hi! go on, poke his name.',
  projects: 'these are toys. the real ones had deadlines.',
  skills: 'that net has one job. be nice to it.',
  experience: 'yes, he did a government portal. yes, it has forms.',
  about: 'he actually owns other shirts.',
  services: 'psst. click the big words.',
  leadership: 'president of a club. not of a country. yet.',
  research: 'he wrote about the soul of AI. I have notes.',
  hackathons: 'third in the country. I was not consulted.',
  contact: 'you made it! email him before I do.',
};

const JOKES = [
  'he likes building things that probably shouldn’t work 😭',
  'idea or implementation? idea. implementation follows 😭',
  'my whole body is 14 rectangles.',
  'I would explain recursion, but first I would explain recursion.',
  'it works on his machine. I live on his machine.',
  'I asked for a GPU. I got a border and a shadow.',
  '99 little bugs in the code. fix one. 117 little bugs.',
];

const SHOW_AFTER_MS = 5200;
const LINE_MS = 4500;

/** A small robot in the corner: it watches the cursor, comments on each section and tells jokes when clicked. */
const Robot = ({ section, chaos }: { section: string; chaos: boolean }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const joke = useRef(0);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [line, setLine] = useState<{ text: string; asked: boolean } | null>(null);
  const [hops, setHops] = useState(0);

  // Wait for the opening to finish before walking on.
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    // On phones the bubble would cover the page, so there it only speaks when tapped.
    if (!ready || window.innerWidth < 768) return;
    const text = SECTION_LINES[section];
    if (text) setLine({ text, asked: false });
  }, [ready, section]);

  useEffect(() => {
    if (chaos) setLine({ text: 'you had ONE instruction.', asked: true });
  }, [chaos]);

  useEffect(() => {
    if (!line) return;
    const timer = window.setTimeout(() => setLine(null), LINE_MS);
    return () => window.clearTimeout(timer);
  }, [line]);

  useEffect(() => {
    const look = (event: PointerEvent) => {
      const box = buttonRef.current?.getBoundingClientRect();
      if (!box || !eyesRef.current) return;
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      eyesRef.current.setAttribute('transform', `translate(${((dx / d) * 1.6).toFixed(2)} ${((dy / d) * 1.2).toFixed(2)})`);
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, []);

  if (!ready || hidden) return null;

  const tellJoke = () => {
    setLine({ text: JOKES[joke.current++ % JOKES.length], asked: true });
    setHops((n) => n + 1);
    const box = buttonRef.current?.getBoundingClientRect();
    if (box) confetti(box.left + box.width / 2, box.top + 10, 22);
  };

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[45] flex items-end gap-3 text-[#0a0a0a] sm:bottom-5 sm:right-6">
      <div aria-live={line?.asked ? 'polite' : 'off'}>
        {line && (
          <div className="pop-in pointer-events-auto mb-9 max-w-[15rem] border-[3px] border-[#0a0a0a] bg-white px-4 py-3 font-bold leading-snug shadow-[4px_4px_0_#0a0a0a]">
            {line.text}
            <button type="button" onClick={() => setHidden(true)} className="mt-1 block text-sm font-medium underline underline-offset-2">
              Hide robot
            </button>
          </div>
        )}
      </div>
      <button
        ref={buttonRef}
        type="button"
        onClick={tellJoke}
        aria-label="Ask the robot for a joke"
        className="pointer-events-auto w-14 shrink-0 sm:w-[4.5rem]"
      >
        <svg key={hops} viewBox="0 0 32 36" className={`block w-full ${hops ? 'hop' : 'pop-in'}`} aria-hidden="true">
          <g stroke="#0a0a0a" strokeWidth="2">
            <rect x="15" y="3" width="2" height="5" fill="#0a0a0a" stroke="none" />
            <rect x="13" y="1" width="6" height="4" fill="#ff5a3c" />
            <rect x="4" y="8" width="24" height="15" fill="#7ba4ff" />
            <rect x="8" y="12" width="6" height="6" fill="#fff" />
            <rect x="18" y="12" width="6" height="6" fill="#fff" />
            <rect x="8" y="23" width="16" height="8" fill="#ffdf1f" />
            <rect x="9" y="31" width="5" height="4" fill="#0a0a0a" />
            <rect x="18" y="31" width="5" height="4" fill="#0a0a0a" />
            <rect x="3" y="24" width="5" height="5" fill="#ff9fd0" />
            <rect x="24" y="24" width="5" height="5" fill="#ff9fd0" />
          </g>
          <g ref={eyesRef} fill="#0a0a0a">
            <rect x="9.5" y="13.5" width="3" height="3" />
            <rect x="19.5" y="13.5" width="3" height="3" />
          </g>
          <rect x="13" y="20" width="6" height="1.5" fill="#0a0a0a" />
        </svg>
      </button>
    </div>
  );
};

export default Robot;
