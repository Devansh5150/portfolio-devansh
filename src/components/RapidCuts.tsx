import { useEffect, useRef, useState } from 'react';

const CUTS = [
  { text: 'Tatvam' },
  { text: 'Torq' },
  { text: 'builder', serif: true },
  { text: 'Minto' },
  { text: 'Mood' },
  { text: 'founder', serif: true },
  { text: 'SkillSync' },
  { text: 'NED' },
  { text: 'engineer', serif: true },
];

/** The trailer's rapid cuts, driven by scrolling: each stretch of the page is one word. */
const RapidCuts = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const progress = -box.top / (box.height - window.innerHeight);
      setIndex(Math.min(CUTS.length - 1, Math.max(0, Math.floor(progress * CUTS.length))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cut = CUTS[index];
  return (
    <div ref={ref} aria-hidden="true" className="scene-dark" style={{ height: `${100 + CUTS.length * 22}svh` }}>
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        <p
          className={
            cut.serif
              ? 'serif glow text-[length:27vw]'
              : 'glow text-[length:20vw] font-black leading-none tracking-[-0.06em]'
          }
        >
          {cut.text}
        </p>
      </div>
    </div>
  );
};

export default RapidCuts;
