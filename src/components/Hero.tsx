import { useCallback, useEffect, useState } from 'react';
import NameReveal from './hero/NameReveal';
import Stickers from './hero/Stickers';
import { RESUME_URL } from '../data/links';

const OPENING = ['you might think he is just another student', 'but it goes way deeper than that'];
const LINE_MS = 1350;
const ROLES = ['builder', 'founder', 'author', 'web developer and AI/ML engineer'];
const ROLE_MS = 420;
const SEEN_KEY = 'intro-seen';

const shouldPlay = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
};

/** Opens like the trailer: two lines, the name resolving from a mosaic, then quick role cuts. */
const Hero = () => {
  const [play] = useState(shouldPlay);
  // 0 and 1 show the opening lines, 2 resolves the name, 3 is the finished page.
  const [stage, setStage] = useState(play ? 0 : 3);
  const [role, setRole] = useState(play ? 0 : ROLES.length - 1);
  const finish = useCallback(() => setStage(3), []);

  useEffect(() => {
    if (stage > 1) return;
    const timer = window.setTimeout(() => setStage(stage + 1), LINE_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === 3) {
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        // Storage can be blocked; the intro just plays again next time.
      }
      return;
    }
    // Any sign of intent skips the intro.
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    events.forEach((name) => window.addEventListener(name, finish, { passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, finish));
  }, [stage, finish]);

  useEffect(() => {
    if (stage < 3 || role >= ROLES.length - 1) return;
    const timer = window.setTimeout(() => setRole(role + 1), ROLE_MS);
    return () => window.clearTimeout(timer);
  }, [stage, role]);

  return (
    <div className={`${stage < 3 ? 'scene-dark' : 'scene-yellow'} relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pb-64 pt-28 lg:pb-32 text-center`}>
      {stage < 2 && (
        <p key={stage} aria-hidden="true" className="absolute inset-x-5 top-1/2 -translate-y-1/2 text-xl text-fg sm:text-2xl">
          {OPENING[stage].split(' ').map((word, i) => (
            <span key={i} className="cut-in inline-block whitespace-pre" style={{ animationDelay: `${i * 95}ms` }}>
              {word}{' '}
            </span>
          ))}
        </p>
      )}

      {stage === 3 && <Stickers />}

      <NameReveal state={stage < 2 ? 'hidden' : stage === 2 ? 'resolving' : 'done'} onDone={finish} />

      <div className={stage < 3 ? 'invisible' : ''}>
        <p className="serif mt-8 text-4xl text-fg sm:text-6xl">
          <span className="sr-only">{ROLES[ROLES.length - 1]}</span>
          <span aria-hidden="true">{ROLES[role]}</span>
        </p>
        <p className="mx-auto mt-6 max-w-[54ch] text-lg font-medium leading-relaxed text-fg">
          I build web products and the AI inside them. Founder of{' '}
          <a href="https://tatvambot.vercel.app" target="_blank" rel="noopener noreferrer" className="text-link">
            Tatvam
          </a>
          , tech lead at SkillSync,
          now building NED, a personal AI operating system.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#projects" className="btn btn-primary">See my projects</a>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            Open resume
          </a>
        </div>
      </div>
    </div>
  );
};

export default Hero;
